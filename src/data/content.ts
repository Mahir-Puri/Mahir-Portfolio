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
      'A C++ bidding server and a Go auction simulator for testing ad selection under budget limits, without letting a campaign overspend.',
    status: 'Completed',
    year: '2026',
    category: 'Featured',
    tech: ['C++17', 'Go', 'Python'],
    github: 'https://github.com/Mahir-Puri/BidForge',
    recruiterPriority: true,
    detail: {
      problem:
        'An ad server has to pick a winner for every request while never letting a campaign spend past its budget, even when many requests hit the same campaign at once.',
      architecture:
        'A C++17 bidding server selects ads for incoming requests. A Go simulator drives it with 1,000 auctions per run so budget behavior can be checked end to end instead of one request at a time.',
      decision:
        'Campaign matching started as a full scan over every campaign. I replaced it with a category index, so a request only looks at campaigns in its own category.',
      reliability:
        'Budget checks have to hold under concurrency. Two requests racing for the same campaign can both win and push it over budget if the check and the spend are not handled together.',
      testing:
        'I ran 64 concurrent requests against the server and checked every campaign against its budget afterward, and benchmarked matching with 1,000 campaigns across 100 categories.',
      outcome:
        'No overspending in the concurrency tests, and campaign matching ran 97% faster than the full scan in local benchmarks.',
    },
  },
  {
    slug: 'strands-multi-agent-security-auditing',
    title: 'Strands: Multi-Agent Security Auditing Pipeline',
    oneLiner:
      'A security auditing pipeline where three specialist agents look for vulnerabilities and a supervisor rewrites the plan as findings come in.',
    status: 'Completed',
    year: '2026',
    category: 'Featured',
    tech: ['Python', 'FastAPI', 'Anthropic API'],
    github: 'https://github.com/Mahir-Puri/strands',
    recruiterPriority: true,
    detail: {
      problem:
        'A single pass of static analysis or a single model call misses vulnerabilities that only show up once earlier findings are put together.',
      why: 'I wanted to know whether a few narrow agents with a supervisor could audit code more thoroughly than one general call, and I wanted a real number for it instead of a demo.',
      architecture:
        "Three specialist agents each investigate one class of problem. A supervisor reads each agent's findings as they arrive and updates the investigation plan before the next agent runs.",
      decision:
        'Each agent only gets the tools its job needs. A misbehaving agent can do less damage, and its output is easier to reason about.',
      testing:
        'I scored it with precision, recall, and F1 against 11 vulnerabilities planted across 3 repositories. Model calls are recorded and replayed, so the 50 automated tests give the same result every run.',
      learned:
        'Evaluation was most of the work. Without replayable runs, every change to a prompt was a guess.',
    },
  },
  {
    slug: 'rtpn-payments-network',
    title: 'RTPN: Real-Time Payments Network Simulator',
    oneLiner:
      'A simulated real-time payments network with a double-entry ledger, a Kafka message rail, and a read-only AI agent for querying settlement state.',
    status: 'Completed',
    year: '2026',
    category: 'Featured',
    tech: ['Java', 'Spring Boot', 'Kafka', 'PostgreSQL', 'Docker'],
    github: 'https://github.com/Mahir-Puri/rtpn-payment-rail',
    recruiterPriority: true,
    detail: {
      problem:
        'Payment rails have to guarantee balance correctness even when requests arrive concurrently from multiple institutions and messages get retried.',
      why: 'I wanted to understand how real-time gross settlement systems stay consistent under concurrent load, and how message queues get used safely in financial infrastructure.',
      architecture:
        'A Spring Boot service exposes payment endpoints backed by a double-entry ledger in PostgreSQL. A Kafka message rail carries payment events between simulated institutions, with consumer retries and dead-letter handling for messages that repeatedly fail. A read-only AI operations agent built with Anthropic tool-use lets engineers query payment state in plain language without touching the settlement write path.',
      decision:
        'Debit and credit entries are idempotency-keyed, so a retried or duplicated message cannot double-apply a payment. That preserves balance invariants under concurrent requests.',
      reliability:
        'Concurrent multi-institution traffic can interleave in ways that risk double-processing or lost updates. The idempotency-keyed ledger and the Kafka retry and dead-letter path are meant to catch and isolate that class of failure.',
      testing:
        'I built a Python simulator that generates concurrent multi-institution traffic and checks reconciliation after each run.',
      outcome: 'Zero ledger inconsistencies across the test runs I defined.',
      learned:
        'How much of "correctness" in a payments system comes down to idempotency keys and retry design, not the happy path.',
    },
  },
  {
    slug: 'anchor-durable-runtime',
    title: 'Anchor: Durable Agent Runtime',
    oneLiner:
      'A durable runtime for agent workflows that resumes interrupted work without duplicating side effects, using event-sourced replay.',
    status: 'Completed',
    year: '2026',
    category: 'Featured',
    tech: ['Python', 'FastAPI', 'PostgreSQL', 'DynamoDB', 'SQS'],
    github: 'https://github.com/Mahir-Puri/anchor-runtime',
    detail: {
      problem:
        'Long-running workflows can be interrupted mid-task by a crash, restart, or timeout. Naive retries risk repeating side effects that already completed.',
      why: 'I wanted to understand event sourcing and idempotent side-effect handling well enough to build a runtime that survives failure, not just one that works on the happy path.',
      architecture:
        'A FastAPI control plane exposes workflow status, replay triggers, and side-effect logs. Two persistence backends are supported: PostgreSQL for local development, and DynamoDB plus SQS for cloud deployment.',
      decision:
        'Workflows are event-sourced and side effects are recorded so they are not repeated on replay. That lets an interrupted workflow resume from its event log instead of restarting from scratch.',
      reliability:
        'The hard case is a workflow interrupted after a side effect has fired but before that fact is durably recorded. Replay has to reconstruct state without re-triggering that effect.',
      testing:
        '69 automated tests cover process termination, replay, and state recovery.',
      outcome:
        'Interrupted workflows resume without duplicating completed operations, validated by the test suite above.',
      learned:
        'How much design work goes into making "resume" safe, versus just making it possible.',
    },
  },
  {
    slug: 'ballast-inference-autoscaler',
    title: 'Ballast: Kubernetes Inference Autoscaler',
    oneLiner:
      'A Kubernetes operator that autoscales LLM-serving deployments on pending and in-flight requests per replica, instead of CPU.',
    status: 'Ongoing',
    year: '2026',
    category: 'Featured',
    tech: ['Go', 'Kubernetes', 'controller-runtime', 'Helm', 'RBAC'],
    github: 'https://github.com/Mahir-Puri/ballast',
    detail: {
      problem:
        'CPU-based autoscaling does not reflect how LLM inference workloads actually saturate. A replica can sit CPU-idle while its request queue backs up, so CPU-based autoscaling reacts too late.',
      why: 'I wanted to learn how Kubernetes operators and controllers work by building one that addresses a real scaling problem for inference workloads.',
      architecture:
        'A Go operator built on controller-runtime introduces a custom InferenceService CRD. The controller watches pending and in-flight request counts per replica and is being built to drive scaling decisions from that signal instead of CPU, with scale-down stabilization and rolling model updates as the target design.',
      decision:
        'I chose per-replica request pressure as the scaling signal instead of CPU or memory, since request queueing is what actually determines whether an LLM-serving replica is saturated.',
      testing:
        'envtest integration tests exercise the controller against a real Kubernetes API server. A Docker Compose stack with a FastAPI mock server allows GPU-free local testing without a real model or cluster.',
      learned:
        'This project is still in progress, so I am tracking what is implemented versus planned carefully rather than describing the finished design as done.',
    },
  },
  {
    slug: 'adversary-llm-security-harness',
    title: 'Adversary: LLM Security Testing Harness',
    oneLiner:
      '19 automated security probes across six attack categories, scored by an injection-hardened LLM judge with severity-gated CI.',
    status: 'Completed',
    year: '2026',
    category: 'Featured',
    tech: ['Python', 'GitHub Actions', 'LLM-as-judge'],
    github: 'https://github.com/Mahir-Puri/adversary',
    detail: {
      problem:
        'LLM-integrated applications can be vulnerable to prompt injection, data exfiltration, jailbreaks, tool misuse, and system-prompt leakage, and these failure modes are easy to miss with manual testing.',
      why: 'I wanted a repeatable way to test for these failure modes automatically, as part of CI, instead of one-off manual red-teaming.',
      architecture:
        'A harness runs 19 automated probes across six attack categories against a target LLM integration, then scores responses using an LLM-as-judge.',
      decision:
        'The judge itself had to be hardened against injection, since a judge that can be manipulated by the same attacks it is scoring is not trustworthy.',
      reliability:
        'A judge that is not calibrated against human labels can systematically over- or under-report vulnerabilities, so I calibrated it against human-labeled examples before trusting its output.',
      testing:
        "The judge's outputs were checked against human labels, and CI is severity-gated so a merge is blocked when probes surface high-severity findings.",
      outcome:
        '100% detection on the defined injected test set. That is a test-set result, not a general security guarantee.',
      learned:
        'How much of practical LLM security testing is judge design and calibration, not just writing attack prompts.',
    },
  },
]

export interface ProjectRow {
  title: string
  items: Project[]
}

export const additionalProjectRows: ProjectRow[] = [
  {
    title: 'Distributed Systems',
    items: [
      {
        slug: 'distributed-token-bucket-rate-limiter',
        title: 'Distributed Token Bucket Rate Limiter',
        oneLiner:
          "A distributed API rate limiter using an atomic Redis Lua script so concurrent service instances can't overshoot the quota.",
        status: 'Completed',
        year: '2026',
        category: 'Distributed Systems',
        tech: ['Java', 'Spring Boot', 'Redis', 'Lua', 'Testcontainers'],
        github: null,
        detail: {
          problem:
            'A rate limiter shared across multiple concurrent service instances needs to check and decrement a quota atomically, or two instances can race and both approve requests that together exceed the limit.',
          architecture:
            'A Spring Boot service backs its rate-limiting decisions with a Redis Lua script, using the Lettuce client, so the check-and-decrement happens atomically inside Redis instead of as separate round trips from the application.',
          decision:
            'I moved the check-and-decrement logic into a single Lua script executed atomically by Redis, rather than doing a read-then-write from the application, which is the usual source of race conditions in rate limiters.',
          testing:
            'Integration tests run against a live Redis instance via Testcontainers rather than a mock, so the atomicity guarantees are tested against real Redis behavior.',
          outcome:
            'Zero quota overshoots under 150+ concurrent clients in the load tests I defined.',
        },
      },
      {
        slug: 'shopify-flash-sale-engine',
        title: 'Shopify Flash Sale Engine',
        oneLiner:
          'A concurrency-focused commerce backend that prevents overselling during flash-sale traffic using atomic Redis reservations.',
        status: 'Completed',
        year: '2026',
        category: 'Distributed Systems',
        tech: ['Ruby on Rails', 'Redis', 'Lua', 'Sidekiq', 'PostgreSQL'],
        github: 'https://github.com/Mahir-Puri/shopify-flash-sale-engine',
        detail: {
          problem:
            'Flash sales create a burst of concurrent checkout requests for limited inventory, which is exactly the condition where naive stock checks let a store oversell.',
          architecture:
            'A Rails 7 backend uses an atomic Redis Lua reservation path for inventory holds, a stateless service design, HMAC-verified webhooks, and idempotent ingestion so retried webhook deliveries do not get processed twice.',
          decision:
            'Inventory reservations happen through a single atomic Lua script in Redis rather than a database row lock, since it holds up better under high concurrent request volume.',
          reliability:
            'Retried webhooks are a normal part of how commerce platforms behave under load, so ingestion has to be idempotent or the same order event can be processed more than once.',
          testing:
            'I load-tested the reservation path with simultaneous checkout requests and verified webhook idempotency under duplicate deliveries.',
          outcome:
            'Zero oversells under 150+ simultaneous checkout requests and zero duplicate webhook processing across the test scenarios I ran.',
        },
      },
    ],
  },
  {
    title: 'Backend & Data',
    items: [
      {
        slug: 'flowforge',
        title: 'FlowForge',
        oneLiner:
          'A low-latency C++ engine that flags unusual options sweep and volume-to-open-interest activity, with Python bindings.',
        status: 'Ongoing',
        year: '2026',
        category: 'Backend & Data',
        tech: ['C++', 'Python', 'pybind11', 'CMake'],
        github: 'https://github.com/Mahir-Puri/flowforge',
        detail: {
          problem:
            'Spotting unusual options-flow activity (sweeps, abnormal volume relative to open interest) in real time means processing a high-volume stream without allocation overhead getting in the way.',
          architecture:
            'A C++ core handles detection on a low-allocation processing path with configurable thresholds, exposed to Python through pybind11 bindings, alongside a benchmark harness.',
          decision:
            'Keeping the hot path low-allocation in C++ and exposing it to Python via bindings, rather than writing the whole thing in Python, was a deliberate tradeoff between iteration speed and processing overhead.',
          testing:
            'Unit tests cover threshold boundaries, zero open-interest cases, ratio edge cases, and minimum-size conditions.',
          learned:
            'Benchmarking is still in progress, so I am not publishing performance numbers until that work is complete.',
        },
      },
    ],
  },
  {
    title: 'Infrastructure & Tooling',
    items: [
      {
        slug: 'streamdeck-operations-console',
        title: 'Streamdeck: Real-Time Operations Console',
        oneLiner:
          'A real-time operations dashboard visualizing streaming system activity and latency distributions across payments, commerce, and telemetry.',
        status: 'Ongoing',
        year: '2026',
        category: 'Infrastructure & Tooling',
        tech: ['React', 'TypeScript', 'Vite', 'Three.js', 'WebSockets'],
        github: null,
        detail: {
          problem:
            'Understanding how a streaming system is behaving in real time (latency, event movement, reconnects) is hard to reason about from logs alone.',
          architecture:
            'A React and TypeScript frontend built with Vite renders hand-drawn p50, p95, and p99 latency charts and visualizes event movement, connected over WebSockets.',
          decision:
            'Rendering loops are kept separate from React state, and events are modeled with discriminated unions, so high-frequency updates do not fight the component render cycle.',
          reliability:
            'The dashboard has to handle reconnects and replay gracefully, since a dropped WebSocket connection should not lose or duplicate the operational picture it is showing.',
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
          "Binary telemetry processing for UVic's satellite ground station, with offset-based reassembly for fragmented and out-of-order packets.",
        status: 'Completed',
        year: 'Jan 2025 – Sept 2025',
        category: 'Earlier Work',
        tech: ['Python', 'FastAPI', 'Pytest'],
        github: 'https://github.com/UVicSatelliteDesign/COMP_SLIP-GS',
        detail: {
          problem:
            'Radio transmissions from the ground station arrive as fragmented, duplicate, incomplete, and out-of-order binary packets that need to be reassembled into complete images and telemetry.',
          why: "I built this for UVic's satellite engineering team so we could recover usable data from real, imperfect radio passes instead of only clean lab conditions.",
          architecture:
            'A Python backend listens to the ground-station feed, parses raw radio frames, and reconstructs images alongside time-aligned telemetry, with a predictable storage layout for images, CSV telemetry, and metadata.',
          decision:
            'I designed offset-aware packet reassembly so packets that arrive out of order still land in the correct position in the final image, instead of assuming packets arrive in sequence.',
          reliability:
            'Field passes are noisy: packets can be dropped, duplicated, or arrive in the wrong order, so reassembly has to be defensive rather than assuming a clean stream.',
          testing:
            'I wrote a pytest suite covering duplicate, incomplete, and out-of-order packet cases using recorded logs and synthetic edge cases, and expanded coverage to cut regressions by 50%.',
          outcome:
            'The team can reconstruct images and telemetry from real ground passes, with clear logs for debugging after each pass.',
          learned:
            'How much reliability work in an RF pipeline is really about defensive parsing and good logging, not the parsing logic itself.',
        },
      },
    ],
  },
]

export const allProjects: Project[] = [
  ...featuredProjects,
  ...additionalProjectRows.flatMap((row) => row.items),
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
    org: 'Royal Bank of Canada',
    orgSub: 'Real-Time Payments Cloud Team, Commercial Core Banking & Payments Technology',
    dates: 'September 2026 – Present',
    location: 'Toronto, ON',
    status: 'Current',
    tech: ['Java', 'Spring Boot', 'ISO 20022', 'React', 'TypeScript', 'AWS S3', 'Docker', 'OpenShift'],
    summaryPoints: [
      'Built Java and Spring Boot payment APIs with ISO 20022 validation, transaction status mapping, and failure handling, cutting failing payment test scenarios by 80% across 25+ scenarios.',
      'Built a React and TypeScript dashboard with AWS S3-backed monitoring for transaction activity, failures, and performance. Reporting went from 5 hours to 1, and failed-payment investigations from 30 minutes to 9.',
      'Containerized services with Docker and automated build, test, and deploy across 4 OpenShift environments, taking releases from 50 minutes to 20.',
    ],
    extraPoints: [],
  },
  {
    slug: 'rbc-global-security-cyber-tech',
    title: 'Software Engineer Co-op',
    org: 'Royal Bank of Canada',
    orgSub: 'Global Security, Cyber Technology',
    dates: 'January 2026 – April 2026',
    location: 'Toronto, ON',
    status: 'Completed',
    tech: ['Python', 'PySpark', 'Databricks', 'Delta Lake', 'LangGraph', 'FastAPI', 'GraphQL', 'Terraform'],
    summaryPoints: [
      'Merged data from 4 security tools across 500+ applications into one trusted dataset with PySpark and Delta Lake on Azure Databricks, contributing to $1.5M CAD in reduced pentesting vendor costs.',
      'Designed semantic schemas so a LangChain and LangGraph agent could look up security data quickly. Analysts on 10+ teams now prepare risk summaries in under 5 minutes instead of 5 to 7 hours.',
      'Replaced manual reporting with Python workflows and validation checks, removing 96+ hours of work a month and contributing to 69% faster vulnerability remediation.',
      "Won RBC's Global Security Student Innovation Challenge and presented Salus and its $1.5M CAD impact to the Chief Security Officer and senior security leadership.",
    ],
    extraPoints: [
      'Built FastAPI and GraphQL services that 45+ security teams use to track application vulnerabilities, overdue remediation deadlines, and risk scores.',
      'Made pipeline deployments repeatable across 4 environments with Terraform, Docker, and GitHub Actions build, test, and release checks.',
      'Tracked down an SCD Type 2 phantom-update defect by lining up Databricks job logs against the Delta transaction log. It had passed every pipeline check while corrupting downstream data.',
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
  'Fixes I found and submitted upstream. Both Guava fixes took local stress tests that failed 497 of 500 and 100 of 100 runs down to zero failures.'

export const openSource: OpenSourceContribution[] = [
  {
    project: 'Google Guava',
    number: 8753,
    title: 'Fix LocalCache count corruption when a stale refresh completes after invalidateAll()',
    url: 'https://github.com/google/guava/pull/8753',
    summary: 'A refresh that finished after the cache was cleared could write back into it and leave the entry count wrong.',
  },
  {
    project: 'Google Guava',
    number: 8756,
    title: "Don't leave a cache entry stuck loading if storing the loaded value throws",
    url: 'https://github.com/google/guava/pull/8756',
    summary: 'If storing a freshly loaded value failed, the entry stayed in the loading state and every later read waited on it.',
  },
  {
    project: 'ClusterFuzz',
    number: 5544,
    title: 'Require admin for corpus create/delete on OSS-Fuzz and never reuse an existing corpus',
    url: 'https://github.com/google/clusterfuzz/pull/5544',
    summary: 'Closed an authorization gap that let corpus create and delete overwrite bucket permissions. Added 6 handler tests, 3 of which fail without the fix.',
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
    description: 'Helped organize and lead community engagement within RBC Technology and Operations.',
  },
  {
    title: 'Sewa UVic Student Management Committee',
    description: 'Member of the student management committee for Sewa UVic.',
  },
  {
    title: 'PRAYAS Volunteer Educator',
    period: '2019 – 2024',
    description: 'Taught underprivileged children, with a focus on consistency, patience, and making learning accessible.',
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

export const currentlyNote =
  "Right now: on RBC's Real-Time Payments Cloud Team through December, and building Ballast's scaling logic on the side."

export const contactInfo = {
  email: 'mahirpuri.17@gmail.com',
  linkedin: 'https://www.linkedin.com/in/mahir-puri/',
  github: 'https://github.com/Mahir-Puri',
  availability: 'Winter 2027 software engineering internships',
  message: "I'm looking for Winter 2027 software engineering internships. If my experience looks relevant to your team, I'd love to talk.",
}
