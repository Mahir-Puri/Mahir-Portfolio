import { education } from '../data/content'

export default function RecruiterSnapshot() {
  return (
    <>
      <p className="text-white/80 max-w-xl">
        Royal Bank of Canada (RBC) invited me back after my security co-op. I’m now on the payments team,
        where I built a dashboard that cut the time to investigate a failed payment from 30 minutes to 9.
      </p>
      <p className="text-white/60 max-w-xl text-sm">
        {education.school} · GPA {education.gpa} · Expected graduation December 2028
      </p>
    </>
  )
}
