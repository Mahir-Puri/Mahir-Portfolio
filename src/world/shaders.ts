// Disparity, out of 255, that marks sky painted in behind the foreground.
export const HIDDEN = 10

export const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec2 a_uvA;
layout(location=1) in vec4 a_colorA; // rgb, disparity
layout(location=2) in vec2 a_uvB;
layout(location=3) in vec4 a_colorB;
layout(location=4) in vec4 a_random;

uniform vec4 u_boxA, u_boxB;     // photo width, height and centre, 10 units from the eye
uniform vec3 u_eyeA, u_eyeB;     // where the camera has flown to inside each photo
uniform vec3 u_kindA, u_kindB;   // particle size, water row, stars
uniform float u_mix, u_time, u_gather, u_pixels, u_aspect;
uniform vec2 u_look;
uniform vec4 u_quiet;            // calm area behind the words: centre and half size
uniform float u_calm;
uniform vec3 u_skyTop, u_skyLow;
uniform sampler2D u_ripple;
out vec3 v_color;

const float FOCAL = 2.5;

// Undo the camera of the original photo: every particle slides out along its own
// line of sight, so the picture is exact from the front and solid from anywhere else.
vec4 place(vec2 uv, float disparity, vec4 box, vec3 eye, vec3 kind) {
  vec2 flat_ = (uv - .5) * vec2(1., -1.) * box.xy + box.zw;
  if (kind.z > .5) {
    float depth = mod(4. + a_random.x * 46. + eye.z, 46.) + 1.2;
    float glow = .008 + .034 * pow(a_random.y, 7.);
    glow *= .8 + .35 * sin(u_time * 2. + a_random.z * 40.);
    return vec4(flat_ / 10. * depth * 1.25, -depth, glow * (.6 + depth * .1));
  }
  float depth = 2. / max(disparity, .033);
  if (uv.y > kind.y) {
    float swell = sin(uv.x * 30. + u_time * 1.1 + uv.y * 90.) + sin(uv.x * 71. - u_time * 1.7 + uv.y * 160.);
    flat_.y += swell * .016 * smoothstep(kind.y, 1., uv.y) * 3.;
  }
  // Hidden sky only matters once the view has moved enough to uncover it.
  float size = abs(disparity * 255. - ${HIDDEN}.) < .5 ? 1.9 * smoothstep(.6, 3., abs(eye.z) + length(u_look) * 40.) : 1.;
  return vec4(vec3(flat_ / 10. * depth, -depth) - eye, kind.x * size * depth / 10.);
}

vec3 drift(vec3 p) {
  float t = u_time * .35;
  return vec3(
    sin(p.y * .9 + t) + .5 * sin(p.z * 1.9 - t * 1.6 + p.y * 2.3),
    sin(p.z * .8 - t * 1.2 + p.x * .7) + .5 * sin(p.x * 2.1 + t),
    sin(p.x * .7 + t * .8) + .5 * sin(p.y * 2.2 - t * 1.3));
}

void main() {
  vec4 a = place(a_uvA, a_colorA.a, u_boxA, u_eyeA, u_kindA);
  vec4 b = place(a_uvB, a_colorB.a, u_boxB, u_eyeB, u_kindB);

  float t = smoothstep(0., 1., clamp((u_mix - a_random.y * .38) / .62, 0., 1.));
  vec4 p = mix(a, b, t);
  float loose = sin(t * 3.14159);

  // Between two photos the particles swing around the middle of the room.
  float turn = loose * (1.1 + a_random.z * .9);
  vec3 q = p.xyz + vec3(0., 0., 9.);
  q.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * q.xz;
  p.xyz = q - vec3(0., 0., 9.);
  p.xyz += drift(p.xyz * .8 + a_random.xyz * .6) * loose * (.5 + a_random.w * 1.3);
  p.w = mix(p.w, min(p.w, .03), loose * .7);

  // First arrival: a cloud of dust settles into the portrait.
  float home = smoothstep(0., 1., clamp((u_gather - a_random.w * .45) / .55, 0., 1.));
  vec3 dust = (a_random.xyz - .5) * vec3(22. * max(u_aspect, .8), 16., 14.) - vec3(0., 0., 9.);
  dust += drift(dust * .5);
  p.xyz = mix(dust, p.xyz, home);
  p.w *= mix(.35, 1., home);

  p.z += 10.;
  p.xz = mat2(cos(u_look.x), -sin(u_look.x), sin(u_look.x), cos(u_look.x)) * p.xz;
  p.yz = mat2(cos(u_look.y), -sin(u_look.y), sin(u_look.y), cos(u_look.y)) * p.yz;
  p.z -= 10.;

  float away = -p.z;
  if (away < .35) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; return; }

  vec2 screen = p.xy * FOCAL / away / vec2(u_aspect, 1.);
  vec3 wave = texture(u_ripple, screen * vec2(.5, -.5) + .5).xyz;
  float give = .8 + a_random.x * .4;
  p.xy += wave.xy * give * away * .1;
  p.z += wave.z * give * 1.7;
  away = max(-p.z, .35);
  screen = p.xy * FOCAL / away / vec2(u_aspect, 1.);

  gl_Position = vec4(screen, (away - .3) / 100., 1.);
  gl_PointSize = clamp(p.w * FOCAL * .5 * u_pixels / away, 0., u_pixels * .035) * smoothstep(.35, 1.6, away);

  vec3 color = mix(a_colorA.rgb, a_colorB.rgb, t) * (1. + wave.z * .55);
  vec2 edge = abs(screen - u_quiet.xy) / u_quiet.zw;
  float quiet = u_calm * (1. - smoothstep(.55, 1.5, length(edge)));
  v_color = mix(color, mix(u_skyLow, u_skyTop, clamp(screen.y * .5 + .5, 0., 1.)), quiet);
}`

export const fragment = `#version 300 es
precision mediump float;
in vec3 v_color;
out vec4 color;
void main() {
  vec2 d = gl_PointCoord - .5;
  if (dot(d, d) > .27) discard;
  color = vec4(v_color, 1.);
}`
