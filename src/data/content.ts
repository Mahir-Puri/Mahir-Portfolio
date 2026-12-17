// Centralized, typed content for the portfolio.
// Update copy here: components read from this file, nothing is duplicated.

export type ProjectStatus = 'Completed' | 'Ongoing' | 'Incoming'

export interface ProjectDetailSections {
  problem?: string
  why?: string
  architecture?: string
  decision?: string
  reliability?: string
  testing?: string
  outcome?: string
  learned?: string
}

export interface Project {
  slug: string
  title: string
  oneLiner: string
  status: ProjectStatus
  year: string
  category: string
  tech: string[]
  github: string | null
  demo?: string
  recruiterPriority?: boolean
  detail: ProjectDetailSections
}

export const featuredProjects: Project[] = [
  {
    slug: 'bidforge-ad-bidding-simulator',
    title: 'BidForge: Real-Time Ad Bidding Simulator',
    oneLiner:
      "Can two ads spend the same last dollar? I built an auction to find out.",
    status: 'Completed',
    year: '2026',
    category: 'Featured',
    tech: ['C++17', 'Go', 'Python'],
    github: 'https://github.com/Mahir-Puri/BidForge',
    recruiterPriority: true,
    detail: {
      problem:
        "Imagine two bids come in at once. Each one fits the remaining budget on its own. Together they cost too much.",
      architecture:
        "I wrote the bidding server in C++ and used a Go exchange simulator to drive a workload of 1,000 auctions.",
      decision:
        'A category index narrows the candidate list before the bidder checks the banner size and bid floor. The bidder ranks eligible campaigns by bid and breaks ties by campaign ID.',
      reliability:
        "Matching runs outside the lock. Inside it, the bidder checks the request history and available budget before reserving funds. A win commits the reservation, and a loss releases it. Retries reuse the recorded decision. One lock keeps that accounting consistent but serializes reservations.",
      testing:
        'In both matching modes, I sent 64 bid requests through 16 concurrent workers in a budget-pressure test. I benchmarked matching separately after checking that the scan and the index returned the same ordered candidates.',
      outcome:
        "The budget-pressure test reported no accounting violations. The index took 97% less matching time in the 100-category case. The gap was smaller with a single category because the index still gathered nearly the entire campaign list.",
      learned: 'Checking that the budget held under concurrent requests and timing the category index answered different questions. I needed both checks to understand what had improved.',
    },
  },
  {
    slug: 'slowsearch',
    title: 'SlowSearch: Backup Requests for Slow Search Replicas',
    oneLiner: 'I built a search service to see when it pays to ask a second server for the same result.',
    status: 'Completed',
    year: '2026',
    category: 'Featured',
    tech: ['C++17', 'Go'],
    github: 'https://github.com/Mahir-Puri/SlowSearch',
    recruiterPriority: true,
    detail: {
      problem: 'Sending every request to two replicas can reduce the wait for a slow one, but it also makes each replica do more work. I wanted to see when a backup was worth sending.',
      architecture:
        'Two C++ servers each hold the same search index in memory. A Go gateway asks the first server for results. If the first request fails or is still pending after 5 milliseconds, it asks the second server too. The first successful response wins.',
      decision:
        'Sending every search to both servers doubled the traffic. In a separate tuning trace, I tried several delays and chose the lowest median p99 that stayed within a 10% extra-request budget.',
      testing:
        'On my laptop, the slow replica added 100 ms to 5% of request IDs. For each policy and workload, I measured 25,000 searches across five trials at an offered load of 400 requests per second, using a corpus of 10,000 generated documents.',
      outcome:
        'With a slow primary and a healthy backup, the 5 ms delay took p99 from about 105 ms to 6.9 ms and cost five extra upstream requests per hundred searches. An immediate backup reached 3.0 ms, at twice the upstream traffic.',
      learned:
        'When both servers slowed down on the same searches, the backup did extra work without getting anyone an answer sooner. Even when the backup won, canceling the request in Go didn’t stop the work already running in C++.',
    },
  },
  {
    slug: 'strands-multi-agent-security-auditing',
    title: 'Strands: Multi-Agent Security Auditing Pipeline',
    oneLiner:
      "I gave three AI reviewers a codebase with 11 hidden security bugs.",
    status: 'Completed',
    year: '2026',
    category: 'Featured',
    tech: ['Python', 'FastAPI', 'Anthropic API'],
    github: 'https://github.com/Mahir-Puri/strands',
    detail: {
      problem:
        "Sometimes one finding only makes sense once you’ve seen another piece of the code. I wanted reviewers to be able to follow those clues.",
      why: "I wanted to measure how many real bugs the reviewers found and how often they raised a false alarm.",
      architecture:
        "Each reviewer looks for a different kind of bug. A supervisor reads the findings and decides what the next reviewer should check.",
      decision:
        'Each agent only gets the tools its job needs. A misbehaving agent can do less damage, and its output is easier to reason about.',
      testing:
        'I used precision, recall, and F1 to score the reviewers against 11 vulnerabilities planted across three repositories. The 50 automated tests replay recorded model responses so I can compare runs.',
      learned:
        "Recording the model responses let me run the same test twice. That made it much easier to tell whether a change actually helped.",
    },
  },
  {
    slug: 'rtpn-payments-network',
    title: 'RTPN: Real-Time Payments Network Simulator',
    oneLiner:
      "A payment can arrive twice. The money should move once.",
    status: 'Completed',
    year: '2026',
    category: 'Featured',
    tech: ['Java', 'Spring Boot', 'Kafka', 'PostgreSQL', 'Docker'],
    github: 'https://github.com/Mahir-Puri/rtpn-payment-rail',
    recruiterPriority: true,
    detail: {
      problem:
        "A bank might retry a transfer while the first request is still going through. Both messages refer to the same money.",
      why: "I wanted to see what it takes for two banks to agree on a balance when each is processing other payments at the same time.",
      architecture:
        "Kafka carries messages between the simulated banks. A Spring Boot service records both sides of each transfer in PostgreSQL. A read-only assistant lets me ask what happened to a payment.",
      decision:
        "I give each payment its own key. If a bank sends it again, the service can recognize the transfer and avoid charging the account twice.",
      reliability:
        "When a message keeps failing, it goes into a separate queue. That gives me a place to investigate it.",
      testing:
        "I wrote a Python simulator that sends transfers from several banks at once, then checks the balances.",
      outcome: "The accounts balanced at the end of every test run.",
      learned:
        "The tricky part was deciding what a bank could safely try again after something failed.",
    },
  },
  {
    slug: 'adversary-llm-security-harness',
    title: 'Adversary: LLM Security Testing Harness',
    oneLiner:
      "I wrote 19 security checks for apps that use language models.",
    status: 'Completed',
    year: '2026',
    category: 'Featured',
    tech: ['Python', 'GitHub Actions', 'LLM-as-judge'],
    github: 'https://github.com/Mahir-Puri/adversary',
    detail: {
      problem:
        "A chatbot can reveal private information or use a tool in an unexpected way. It’s easy to miss one of those cases when testing by hand.",
      why: "I wanted to rerun the same checks whenever the app changed.",
      architecture:
        "The checks cover six kinds of security issue. A second language model reads the responses and scores them.",
      decision:
        "The model doing the scoring also reads untrusted text. I had to account for that when designing the judge.",
      reliability:
        "I compared the scores with human judgments to see where the model was too strict or too lenient.",
      testing:
        "The checks run in GitHub Actions. A high-severity finding blocks the merge.",
      outcome:
        "It caught every issue I deliberately introduced in this test set.",
      learned:
        "Writing a test was often easier than deciding what should count as a failure.",
    },
  },
]

export interface ProjectRow {
  title: string
  items: Project[]
}

export const additionalProjectRows: ProjectRow[] = [
  {
    title: 'Backend & Data',
    items: [
      {
        slug: 'cartproof',
        title: 'CartProof: Promotion Rule Testing',
        oneLiner:
          "Same hoodie, same beanie. Why does one receipt come out $20 higher?",
        status: 'Completed',
        year: '2026',
        category: 'Backend & Data',
        tech: ['Ruby', 'Ruby on Rails', 'SQLite', 'Shopify GraphQL API'],
        github: 'https://github.com/Mahir-Puri/CartProof',
        detail: {
          problem:
            "A store can get two different totals depending on whether it checks the minimum spend before or after a discount.",
          why:
            "I wanted someone testing a sale to see exactly which items would ring up at the wrong price.",
          architecture:
            "The Ruby pricing code runs both sets of rules and prints two itemized receipts. Rails saves the catalog and test cases in SQLite. A read-only importer can load a Canadian-dollar catalog from Shopify.",
          decision:
            "I start with the fewest items, then compare prices. The app only calls a cart the smallest after checking every cart of that size. If it hits its search limit first, it marks the search incomplete.",
          reliability:
            "I calculate prices in whole cents. The importer checks every page before replacing a catalog, so a failed import leaves the old one available.",
          testing:
            "I wrote 27 tests with 367 checks for rounding, minimum spend, and interrupted searches. I tested the Shopify importer with saved examples. I’ve yet to verify an import from a live store.",
          outcome:
            "In the demo, an $80 hoodie and a $24 beanie ring up at either $84 or $64. Once both rules check the minimum spend at the same point, all 420 carts in the local simulation agree.",
        },
      },
    ],
  },
  {
    title: 'Earlier Work',
    items: [
      {
        slug: 'marmotsat-ground-station-backend',
        title: 'MARMOTSat Ground Station Backend',
        oneLiner:
          "I pieced satellite photos back together from radio packets that arrived out of order.",
        status: 'Completed',
        year: 'Jan 2025 – Sept 2025',
        category: 'Earlier Work',
        tech: ['Python', 'FastAPI', 'Pytest'],
        github: 'https://github.com/UVicSatelliteDesign/COMP_SLIP-GS',
        detail: {
          problem:
            "A satellite photo comes down in pieces. Some arrive twice, some arrive late, and some never reach the ground station.",
          why: "I built this for the University of Victoria satellite team so we could recover pictures and sensor readings from real radio passes.",
          architecture:
            "My Python service reads the radio feed, rebuilds each image, and saves it alongside sensor readings from the same time.",
          decision:
            "Each piece carries its position in the image. I used that position to put it in place even when it arrived late.",
          reliability:
            "The receiver also has to handle duplicates and incomplete packets during a noisy pass.",
          testing:
            'I wrote a pytest suite covering duplicate, incomplete, and out-of-order packet cases using recorded logs and synthetic edge cases, and expanded coverage to cut regressions by 50%.',
          outcome:
            'The team can reconstruct images and telemetry from real ground passes, with clear logs for debugging after each pass.',
          learned:
            "Keeping a log of what actually arrived made a broken image much easier to explain.",
        },
      },
    ],
  },
]

export const allProjects: Project[] = [
  ...featuredProjects,
  ...additionalProjectRows.flatMap((row) => row.items),
]

const leadProjectSlugs = ['bidforge-ad-bidding-simulator', 'slowsearch', 'rtpn-payments-network', 'cartproof']

export const orderedProjects = [
  ...leadProjectSlugs.flatMap((slug) => allProjects.filter((project) => project.slug === slug)),
  ...allProjects.filter((project) => !leadProjectSlugs.includes(project.slug)),
]

export interface Experience {
  slug: string
  title: string
  org: string
  orgSub: string
  dates: string
  location: string
  status: 'Current' | 'Incoming' | 'Completed'
  tech: string[]
  summaryPoints: string[]
  extraPoints: string[]
}

export const EXPERIENCE_STATUS_STYLE: Record<Experience['status'], string> = {
  Current: 'border-emerald-400/40 text-emerald-300',
  Incoming: 'border-cyan-400/40 text-cyan-300',
  Completed: 'border-[var(--accent)]/40 text-[var(--accent)]',
}

export const experiences: Experience[] = [
  {
    slug: 'rbc-real-time-payments-cloud',
    title: 'Software Engineering Co-op',
    org: 'Royal Bank of Canada (RBC)',
    orgSub: 'Real-Time Payments Cloud Team, Commercial Core Banking & Payments Technology',
    dates: 'September to December 2026',
    location: 'Toronto, ON',
    status: 'Completed',
    tech: ['Java', 'Spring Boot', 'ISO 20022', 'React', 'TypeScript', 'AWS S3', 'Docker', 'OpenShift'],
    summaryPoints: [
      'I came back to RBC on a return offer and built the dashboard our payments team uses to investigate failed transfers. It cut investigation time from 30 minutes to 9 and reporting time from 5 hours to 1.',
      'I wrote the Java APIs that validate incoming payment messages and track each transfer’s status. Across 25+ test scenarios, those changes cut the number of failing cases by 80%.',
      'I automated builds, tests, and deployments across four OpenShift environments. That brought release time down from 50 minutes to 20.',
    ],
    extraPoints: [],
  },
  {
    slug: 'rbc-global-security-cyber-tech',
    title: 'Software Engineer Co-op',
    org: 'Royal Bank of Canada (RBC)',
    orgSub: 'Global Security, Cyber Technology',
    dates: 'January to April 2026',
    location: 'Toronto, ON',
    status: 'Completed',
    tech: ['Python', 'PySpark', 'Databricks', 'Delta Lake', 'LangGraph', 'FastAPI', 'GraphQL', 'Terraform'],
    summaryPoints: [
      'Security data for 500+ apps was spread across four tools. I built the PySpark pipeline that brought it into one dataset. That work helped RBC save $1.5 million CAD on external security testing.',
      'After winning RBC’s Global Security Student Innovation Challenge, I presented Salus to the Chief Security Officer and senior security leaders. I showed them how the platform worked and how it contributed to those savings.',
      'Analysts used to spend 5 to 7 hours preparing a risk summary. I designed the data model their AI assistant uses to look up security findings. Analysts across 10+ teams could then prepare a summary in under 5 minutes.',
      'I wrote Python jobs to generate recurring security reports and check the results automatically. This saved 96+ hours of manual work a month and helped the team fix vulnerabilities 69% faster.',
    ],
    extraPoints: [
      'I built the FastAPI and GraphQL services behind dashboards used by 45+ security teams. Teams could see which applications had open vulnerabilities, how serious they were, and which fixes were overdue.',
      'I set up the pipeline infrastructure with Terraform, packaged it with Docker, and automated builds, tests, and releases in GitHub Actions. The team could use the same release process in all four environments.',
      'Every pipeline check was passing, but unchanged records kept showing up as new updates. I compared the Databricks job logs with the Delta transaction log and traced the bug to the code that tracks each record’s history.',
    ],
  },
]

export interface OpenSourceContribution {
  project: string
  number: number
  title: string
  url: string
  summary: string
}

export const openSourceIntro =
  'I submitted two fixes for bugs in Guava’s cache and one for a permissions issue in ClusterFuzz. Here’s what went wrong in each case.'

export const openSource: OpenSourceContribution[] = [
  {
    project: 'Google Guava',
    number: 8753,
    title: 'Why did an empty cache have the wrong count?',
    url: 'https://github.com/google/guava/pull/8753',
    summary: 'A refresh could finish after a cache clear and leave the wrong entry count. My fix keeps the count consistent in that case. The local test failed 497 of 500 runs before the fix and passed all 500 afterward.',
  },
  {
    project: 'Google Guava',
    number: 8756,
    title: "What left a cache entry stuck loading?",
    url: 'https://github.com/google/guava/pull/8756',
    summary: 'If saving a value failed, the next reader could wait forever. My fix releases the pending reader when the store operation fails. All 100 local test runs failed before the fix. All 100 passed afterward.',
  },
  {
    project: 'ClusterFuzz',
    number: 5544,
    title: 'Who can change a collection of test files?',
    url: 'https://github.com/google/clusterfuzz/pull/5544',
    summary: 'Creating or deleting a collection could overwrite its storage permissions. I submitted a fix that preserves those permissions and added six tests, including three that catch the old behavior.',
  },
]

export const education = {
  school: 'University of Victoria',
  degree: 'Bachelor of Software Engineering',
  dates: 'September 2024 – December 2028',
  gpa: '4.0 / 4.0',
  coursework: ['Data Structures & Algorithms', 'Distributed Systems', 'Operating Systems'],
}

export interface Recognition {
  title: string
  org: string
  year: string
}

export const recognitions: Recognition[] = [
  { title: 'Winner', org: 'RBC Global Security Student Innovation Challenge', year: '2026' },
  { title: 'Certificate of Achievement', org: 'UVic Mathematics & Statistics', year: '2025' },
  { title: 'Scholarship for Academic Excellence', org: 'University of Victoria', year: '2024' },
]

export interface CommunityItem {
  title: string
  period?: string
  description: string
}

export const community: CommunityItem[] = [
  {
    title: 'RBC Technology and Operations Community Lead',
    description: 'I helped bring people in Technology and Operations together for community activities.',
  },
  {
    title: 'Sewa UVic Student Management Committee',
    description: 'Member of the student management committee for Sewa UVic.',
  },
  {
    title: 'PRAYAS Volunteer Educator',
    period: '2019 – 2024',
    description: 'I spent five years teaching kids in India through PRAYAS.',
  },
]

export interface SkillGroup {
  title: string
  items: string[]
}

export const skillGroups: SkillGroup[] = [
  { title: 'Languages', items: ['Python', 'Java', 'C++', 'Go', 'TypeScript', 'SQL'] },
  { title: 'Backend & Frontend', items: ['Spring Boot', 'FastAPI', 'GraphQL', 'React', 'PostgreSQL'] },
  {
    title: 'Infrastructure & Testing',
    items: ['Docker', 'OpenShift', 'Terraform', 'GitHub Actions', 'AWS S3', 'Pytest', 'JUnit', 'Testcontainers'],
  },
  {
    title: 'Data & AI',
    items: ['PySpark', 'Azure Databricks', 'ETL Pipelines', 'Delta Lake', 'Kafka', 'LangChain', 'LangGraph'],
  },
]

export const aboutParagraphs = [
  "I grew up in India and moved to Canada to study at UVic. Moving meant walking into a lot of rooms where I didn’t know anyone. Helping out with Sewa UVic made Victoria feel more like home.",
  "Back in India, I taught kids through PRAYAS for five years. Teaching got me into the habit of trying a different explanation when the first one didn’t click.",
  "Outside of school and work, I play drums and guitar. I also like cricket, squash, writing poems, and slowly working on my French.",
]

export const contactInfo = {
  email: 'mahirpuri.17@gmail.com',
  linkedin: 'https://www.linkedin.com/in/mahir-puri/',
  github: 'https://github.com/Mahir-Puri',
  message: "Have a question about a project or an internship in mind? I’d love to hear from you.",
}
