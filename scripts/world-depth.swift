// Rebuild the depth maps behind the particle world. macOS 14 or later only.
//   swift scripts/world-depth.swift && sh scripts/world-depth-pack.sh
// Vision cuts out each subject. The rest comes from the perspective of the photo:
// a ground plane falls away towards its horizon, a tunnel towards its vanishing point.
//
// Every output is one grey image with two stacked panels:
//   top     disparity, NEAR / distance (white is near, black is far)
//   bottom  subject, how much a particle belongs to the subject of the photo
import Vision; import CoreImage; import Foundation

let near = 2.0, longSide = 512
let photos = "public/life/photos/", output = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "/tmp/world-depth/"
try! FileManager.default.createDirectory(atPath: output, withIntermediateDirectories: true)

struct Shot {
  let w: Int, h: Int, rgb: [UInt8], mask: [Double], relief: [Double]
  func color(_ x: Int, _ y: Int) -> (r: Double, g: Double, b: Double) {
    let i = (y * w + x) * 4
    return (Double(rgb[i]) / 255, Double(rgb[i + 1]) / 255, Double(rgb[i + 2]) / 255)
  }
}

func draw(_ image: CGImage, _ w: Int, _ h: Int) -> [UInt8] {
  var data = [UInt8](repeating: 0, count: w * h * 4)
  let ctx = CGContext(data: &data, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
    space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
  ctx.interpolationQuality = .high
  ctx.draw(image, in: CGRect(x: 0, y: 0, width: w, height: h))
  return data
}

// Inflate a flat cut-out into a rounded form from its distance to the edge.
func inflate(_ mask: [Double], _ w: Int, _ h: Int) -> [Double] {
  var d = mask.map { $0 > 0.5 ? 1e6 : 0.0 }
  let s = 1.41421
  for y in 0..<h { for x in 0..<w where d[y * w + x] > 0 {
    var m = d[y * w + x]
    if x > 0 { m = min(m, d[y * w + x - 1] + 1) }
    if y > 0 { m = min(m, d[(y - 1) * w + x] + 1)
      if x > 0 { m = min(m, d[(y - 1) * w + x - 1] + s) }
      if x < w - 1 { m = min(m, d[(y - 1) * w + x + 1] + s) } }
    d[y * w + x] = m
  } }
  for y in stride(from: h - 1, through: 0, by: -1) { for x in stride(from: w - 1, through: 0, by: -1) where d[y * w + x] > 0 {
    var m = d[y * w + x]
    if x < w - 1 { m = min(m, d[y * w + x + 1] + 1) }
    if y < h - 1 { m = min(m, d[(y + 1) * w + x] + 1)
      if x > 0 { m = min(m, d[(y + 1) * w + x - 1] + s) }
      if x < w - 1 { m = min(m, d[(y + 1) * w + x + 1] + s) } }
    d[y * w + x] = m
  } }
  let radius = Double(min(w, h)) * 0.24
  var out = d.map { v -> Double in let t = min(v / radius, 1); return (1 - (1 - t) * (1 - t)).squareRoot() }
  for _ in 0..<3 { // soften the ridges the distance field leaves
    var next = out
    for y in 4..<(h - 4) { for x in 4..<(w - 4) where mask[y * w + x] > 0.5 {
      var sum = 0.0, n = 0.0
      for k in -4...4 { for j in [(x + k, y), (x, y + k)] where mask[j.1 * w + j.0] > 0.5 { sum += out[j.1 * w + j.0]; n += 1 } }
      next[y * w + x] = sum / n
    } }
    out = next
  }
  return out
}

func load(_ name: String, _ width: Int) -> Shot {
  let source = CGImageSourceCreateWithURL(URL(fileURLWithPath: "\(photos)\(name)-\(width).webp") as CFURL, nil)!
  let image = CGImageSourceCreateImageAtIndex(source, 0, nil)!
  let scale = Double(longSide) / Double(max(image.width, image.height))
  let w = Int(Double(image.width) * scale), h = Int(Double(image.height) * scale)
  let handler = VNImageRequestHandler(cgImage: image), request = VNGenerateForegroundInstanceMaskRequest()
  try? handler.perform([request])
  var mask = [Double](repeating: 0, count: w * h)
  if let found = request.results?.first, let buffer = try? found.generateScaledMaskForImage(forInstances: found.allInstances, from: handler) {
    let ci = CIImage(cvPixelBuffer: buffer)
    let options: [CIContextOption: Any] = [.workingColorSpace: NSNull(), .outputColorSpace: NSNull()]
    let pixels = draw(CIContext(options: options).createCGImage(ci, from: ci.extent)!, w, h)
    for i in 0..<(w * h) { mask[i] = Double(pixels[i * 4]) / 255 }
  }
  return Shot(w: w, h: h, rgb: draw(image, w, h), mask: mask, relief: inflate(mask, w, h))
}

typealias Rule = (_ u: Double, _ v: Double, _ c: (r: Double, g: Double, b: Double), _ mask: Double, _ relief: Double) -> (d: Double, keep: Double)

// A ground plane that touches `distance` at row `at` and vanishes at `horizon`.
func ground(_ v: Double, _ horizon: Double, _ at: Double, _ distance: Double) -> Double {
  distance * (at - horizon) / max(v - horizon, 0.0005)
}
func light(_ c: (r: Double, g: Double, b: Double)) -> Double { c.r * 0.3 + c.g * 0.59 + c.b * 0.11 }
func portrait(_ depth: Double) -> Rule { { _, _, _, m, r in m > 0.5 ? (10.6 - r * depth, 1) : (20, 0) } }
let far = 60.0

let rules: [(String, Int, Rule)] = [
  ("mahir", 800, portrait(2.6)), ("delhi", 800, portrait(2.4)), ("joy", 860, portrait(3)),
  ("uvic-hoodie", 800, portrait(2.4)), ("laptop", 800, portrait(2.2)), ("mirror", 640, portrait(1.2)),
  ("delhi-arch", 800, { u, v, c, m, _ in
    if m > 0.5 { return (10, 1) }
    if v > 0.785 { return (ground(v, 0.735, 0.785, 10), 1) }
    if u > 0.44 && u < 0.62 && v > 0.64 { return (light(c) < 0.62 ? 30 : far, 1) }
    if v > 0.6 && light(c) < 0.4 { return (13, 1) }
    return (v > 0.68 ? 34 : far, 1)
  }),
  ("delhi-train", 800, { u, v, c, _, _ in
    let du = u - 0.6, dv = v - 0.6
    if pow((u - 0.5) / 0.24, 2) + pow((v - 0.63) / 0.215, 2) < 1 && v < 0.6 && c.r > c.g + 0.08 && u > 0.29 { return (far, 1) }
    if dv < -0.12 && c.b > c.g + 0.1 && light(c) > 0.36 { return (far, 1) }
    let side = du > 0 ? du / 1.85 : -du / 3.3
    if dv > 0 {
      let onPlatform = u > 0.585 - (v - 0.64) * 1.3
      return (min(1 / max(side, dv / (onPlatform ? 0.88 : 1.2), 0.022), 45), 1)
    }
    return (min(1 / max((side * side + dv * dv / 5.8).squareRoot(), 0.022), 45), 1)
  }),
  ("delhi-tower", 720, { u, v, c, m, r in
    if m > 0.5 { return (11 - r * 1.2 - v, 1) }
    return light(c) > 0.09 && v > 0.45 ? (8, 0.9) : (24, 0)
  }),
  ("night", 640, { _, _, _, _, _ in (10, 1) }),
  ("victoria", 800, { u, v, c, _, _ in
    let l = light(c), saturation = max(c.r, c.g, c.b) - min(c.r, c.g, c.b)
    if u > 0.66 && u < 0.86 && v > 0.6 && v < 0.95 && l < 0.3 { return (6, 1) }
    if u > 0.06 && u < 0.15 && v > 0.79 && v < 0.89 && l < 0.3 { return (8.2, 1) }
    if v > 0.8 { return (ground(v, 0.745, 0.8, 20), 1) }
    if v < 0.66 && l > 0.6 && saturation < 0.28 { return (far, 1) }
    if v < 0.56 || (u > 0.93 || u < 0.02) { return (5 + 2.5 * abs(u - 0.5) + v * 2, 1) }
    return (20 + (v < 0.7 ? 3 : 0), 1)
  }),
  ("waterfront", 800, { u, v, c, _, _ in
    if u > 0.62 && v < 0.7 && light(c) < 0.2 { return (8, 1) }
    if v > 0.643 { return (ground(v, 0.612, 1, 2.3), 1) }
    if v > 0.61 && light(c) < 0.45 { return (40, 1) }
    return (far, 1)
  }),
  ("toronto", 1280, { u, v, c, _, _ in
    if v > 0.77 { return (ground(v, 0.728, 0.77, 14), 1) }
    let block = (sin((u * 46).rounded(.down) * 12.9898) * 43758.5453).truncatingRemainder(dividingBy: 1)
    let dark = c.r < 0.42 && v > 0.48 && u > 0.04
    return dark || v > 0.758 ? (14.5 + block * 2, 1) : (far, 1)
  }),
  ("plane", 800, { u, v, c, _, _ in
    if v > 0.588 { return (ground(v, 0.545, 0.588, 14), 1) }
    if u > 0.64 && u < 0.71 && v > 0.435 && v < 0.46 && light(c) < 0.4 { return (8, 1) }
    return (c.r < 0.4 && v > 0.42) || v > 0.575 ? (15, 1) : (far, 1)
  }),
  ("fog", 640, { _, v, _, m, r in m > 0.5 ? (7 + (1 - v) * 12 - r, 1) : (30, 0.12) }),
  ("snow", 640, { u, v, c, m, _ in
    if m > 0.5 { return (8, 1) }
    if c.b - c.r > 0.13 && v < 0.46 { return (far, 0.9) }
    return v > 0.38 ? (max(ground(v, 0.34, 0.42, 8.2), 2), 1) : (40, 0.9)
  }),
]

for (name, width, rule) in rules {
  let shot = load(name, width), w = shot.w, h = shot.h
  var grey = [UInt8](repeating: 0, count: w * h * 2)
  for y in 0..<h { for x in 0..<w {
    let i = y * w + x
    let r = rule((Double(x) + 0.5) / Double(w), (Double(y) + 0.5) / Double(h), shot.color(x, y), shot.mask[i], shot.relief[i])
    grey[i] = UInt8(max(0, min(255, near / max(r.d, near) * 255)).rounded())
    grey[w * h + i] = UInt8((r.keep * 255).rounded())
  } }
  let file = "P5\n\(w) \(h * 2)\n255\n".data(using: .ascii)! + Data(grey)
  try! file.write(to: URL(fileURLWithPath: "\(output)\(name).pgm"))
  print(name, w, h)
}
