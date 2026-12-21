export const experienceDetails = {
  'rbc-real-time-payments-cloud': {
    title: 'Real-Time Payments Cloud',
    intro: 'I returned to RBC to help the payments team validate transfers, investigate failures, and release changes.',
    metrics: [
      ['30 to 9 minutes', 'Failed-payment investigation time'],
      ['80% fewer', 'Failing scenarios across 25+ payment tests'],
      ['5 hours to 1 hour', 'Reporting time'],
      ['50 to 20 minutes', 'Release time across four OpenShift environments'],
    ],
    sections: [
      ['The team', 'I joined the Real-Time Payments Cloud team in Commercial Core Banking & Payments Technology. My work focused on how the team validated payment messages and tracked transfers.'],
      ['What I worked on', 'I built Java and Spring Boot APIs to validate ISO 20022 messages and track transfer status. I used React, TypeScript, and AWS S3 monitoring to build a dashboard for investigating failed transfers and preparing reports.'],
      ['Testing and releases', 'I tested the validation changes across more than 25 scenarios. I also automated builds, tests, and deployments with Docker and OpenShift to make releases across four environments more repeatable.'],
      ['What I learned', 'Working in payments showed me how much reliability depends on the details. Clear transaction states are useful for the software and for the person who has to figure out what went wrong.'],
    ],
    related: { slug: 'rbc-global-security-cyber-tech', label: 'Global Security co-op' },
  },
  'rbc-global-security-cyber-tech': {
    title: 'Global Security',
    intro: 'I helped bring findings from four security tools into one dataset so analysts could investigate and report on risk.',
    metrics: [
      ['$1.5M CAD', 'Reduction in pentesting vendor costs this work helped achieve'],
      ['500+ applications', 'Security data combined from four tools'],
      ['96+ hours per month', 'Saved on manual reporting'],
      ['69% faster', 'Vulnerability remediation, supported by automated reporting'],
    ],
    sections: [
      ['The team', 'In Global Security, Cyber Technology, I worked on the data and services security teams used to see which applications needed attention and which fixes were overdue.'],
      ['What I worked on', 'I built a PySpark pipeline on Databricks and Delta Lake to combine data across four tools. I designed the data model an AI assistant used to look up findings. It helped analysts across 10+ teams prepare risk summaries in under five minutes, down from five to seven hours.'],
      ['Reporting and delivery', 'I wrote Python reporting jobs with automated checks and built FastAPI and GraphQL services for dashboards used by 45+ security teams. I used Terraform, Docker, and GitHub Actions to make builds, tests, and releases repeatable across four environments.'],
      ['What I learned', 'This was my first co-op. Seeing how analysts used the reports taught me to start with the person doing the work and ask what would make their day easier.'],
    ],
    related: { slug: 'rbc-real-time-payments-cloud', label: 'Real-Time Payments Cloud co-op' },
  },
} as const
