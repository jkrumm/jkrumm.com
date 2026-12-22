/**
 * The fact base. Everything here is PUBLIC — this repo is public and the
 * résumé PDF is served from the site. The only contact details here are the
 * public ones (site, GitHub, LinkedIn, hello@); phone and address never go
 * in this file — private renders inject them through a gitignored target
 * (see the `career` skill).
 *
 * Every number here is backed by evidence in the brain dossier
 * (wiki/career/) — git history, npm, the product's own analytics. Claims that
 * git cannot show (mentoring, regulatory work) are his testimony and are
 * phrased as responsibilities, never as metrics.
 *
 * Order is narrative order: the resolver cuts by score but prints in the
 * order written here.
 */
import { byId } from '../registry/read'
import type { Copy, Education, Pillar, Principle, Project, Role, SkillGroup } from './types'

export const identity = {
  name: 'Johannes Krumm',
  location: 'Munich, Germany',
  website: { href: 'https://jkrumm.com', display: 'jkrumm.com' },
  github: { href: 'https://github.com/jkrumm', display: 'github.com/jkrumm' },
  linkedin: {
    href: 'https://www.linkedin.com/in/johannes-krumm/',
    display: 'linkedin.com/in/johannes-krumm',
  },
  /** Public role address — safe everywhere. A phone only ever comes from a private target's `contact`. */
  email: 'hello@jkrumm.com',
  languages: [
    { name: 'German', level: 'native' },
    { name: 'English', level: 'fluent' },
  ],
} as const

export const pillars: Pillar[] = [
  {
    id: 'leadership',
    label: 'Technical leadership',
    text: {
      cv: 'Leads one of five ERP teams, owns three domains, mentored 10+ engineers.',
      web: 'I lead one of five ERP teams with three domains, and have mentored more than ten engineers.',
    },
    tags: ['leadership', 'domain'],
  },
  {
    id: 'architecture',
    label: 'Software architecture',
    text: {
      cv: 'Domain-driven Kafka services, still changeable after five years of new rules.',
      web: 'I build event-driven, domain-driven services on Kafka that have stayed changeable through five years of new ministry rules.',
    },
    tags: ['architecture', 'backend'],
  },
  {
    id: 'agentic',
    label: 'Agentic engineering',
    text: {
      cv: 'A bug agent in production at work, a software factory of his own at home.',
      web: 'At work, my agent triages production bugs. At home, agents in my software factory build, ship and verify about 200 changes a day.',
    },
    tags: ['agentic'],
  },
]

/** How he works — the leadership line the pillars only name. */
export const principles: Principle[] = [
  {
    id: 'simple',
    lead: 'Simple, never a shortcut',
    text: {
      cv: 'The stable, simple solution that still holds at scale; a shortcut costs later.',
      web: 'I look for the stable, simple solution that still holds at scale, because a shortcut costs later.',
    },
  },
  {
    id: 'challenge',
    lead: 'Challenge and teach',
    text: {
      cv: 'Pushes engineers to their best work; strong opinions, changed for a better argument.',
      web: 'I push engineers to their best work in pairing and review. I hold strong opinions and change them for a better argument.',
    },
  },
  {
    id: 'speed',
    lead: 'Fast and careful',
    text: {
      cv: 'Fast because monitoring, alerts and automatic triage catch what breaks; no step is skipped.',
      web: 'I work fast because monitoring, alerts and automatic triage catch what breaks. I skip no step.',
    },
  },
  {
    id: 'loop',
    lead: 'Agents close the loop',
    text: {
      cv: 'At home, agents triage, fix, review, deploy and verify alone; at work a human signs off.',
      web: 'At home, agents triage, fix, review, deploy and verify on their own. At work, a human signs off the fix.',
    },
  },
]

/** Personality, one line. */
export const outside: Copy = {
  cv: 'Powerlifting, hiking, skiing, surfing, and long walks with the dog.',
  web: 'Powerlifting, hiking, skiing, surfing, and long walks with my dog.',
}

/** One line under the "Building in public" label. */
export const buildingInPublic: Copy = {
  cv: '26,000+ commits in 45+ repositories in the last twelve months: products, infrastructure, agent tooling.',
  web: 'More than 26,000 commits in over 45 repositories in the last twelve months, across products, infrastructure and agent tooling.',
}

export const roles: Role[] = [
  {
    id: 'iu',
    company: 'IU International University',
    href: 'https://www.iu.org',
    location: 'Munich',
    start: '2021-04',
    positions: [
      { title: 'Tech Lead', since: '2024-01' },
      { title: 'Full-Stack Developer', since: '2021-04' },
    ],
    context: {
      cv: "In-house student ERP of Germany's largest university (~150k students), five teams: NestJS, Kafka, MySQL, Vue, AWS.",
      web: "Germany's largest university, about 150,000 students, runs on a student ERP that five teams build in-house with NestJS, Kafka, MySQL, Vue and AWS. I lead one of them.",
      linkedin:
        "IU runs Germany's largest university (~150k students) on an in-house student ERP built by five teams: NestJS services on Kafka and MySQL, Vue micro-frontends, AWS. I lead one of those teams; we own three domains and five services.",
    },
    highlights: [
      {
        id: 'iu-ownership',
        lead: 'Core enrolment backend',
        text: {
          cv: 'Technical owner of 3 domains and 5 services; a third of the core backend’s commits.',
          web: 'For five years I have been the technical owner of three domains and five services, and the first person asked about them. A third of all commits in the core enrolment backend are mine.',
          linkedin:
            'Tech lead of one of the five teams and technical owner of three domains and five services — the person people ask first how they work and why, with the deepest understanding of the business behind them.',
        },
        tags: ['leadership', 'domain', 'architecture'],
        rank: 1,
      },
      {
        id: 'iu-regulatory',
        lead: 'Ministry rule changes',
        text: {
          cv: 'Turns ministry rule changes into reshaped business processes and the domains that run them.',
          web: 'When the ministry changes the rules for enrolment and matriculation, I work them out with product managers and architects, reshape the business process and build the domain that runs it.',
          linkedin:
            'Technical guide when the ministry changed the rules for enrolment and matriculation: worked them out with product managers and architects over several rounds, improved the business processes around them and built the domain that runs them.',
        },
        tags: ['domain', 'leadership'],
        rank: 1,
      },
      {
        id: 'iu-lifecycle',
        lead: 'Student lifecycle',
        text: {
          cv: 'Leave, programme change, cancellation and contract change, modelled in DDD with domain events.',
          web: 'Leave of absence, programme change, cancellation and contract change can hit one student at once. I modelled how they interact, in domain-driven design with explicit domain events.',
        },
        tags: ['domain', 'architecture', 'backend'],
        rank: 1,
      },
      {
        id: 'iu-integration',
        lead: 'Kafka and integrations',
        text: {
          cv: 'Kafka with an outbox; built the SharePoint service, much of the Salesforce bridge.',
          web: 'Our services talk over Kafka with a transactional outbox and idempotent handlers. I built the SharePoint document service from scratch and large parts of the Salesforce bridge.',
          linkedin:
            'Event-driven integration on Kafka with a transactional outbox and idempotent handlers; SharePoint through a DAM service I built, Salesforce through the CRM bridge.',
        },
        tags: ['architecture', 'backend'],
        rank: 1,
      },
      {
        id: 'iu-quality',
        lead: 'Rules in the linter',
        text: {
          cv: 'Own ESLint plugin for domain rules, 300+ spec files; Node 20 to 24, NestJS 9 to 11 in one change.',
          web: 'My own ESLint plugin enforces the domain’s rules, next to more than 300 spec files. I moved the core service from Node 20 to 24 and NestJS 9 to 11 in one change.',
        },
        tags: ['backend', 'quality'],
        rank: 2,
      },
      {
        id: 'iu-improvement',
        lead: 'Monitoring and CI',
        text: {
          cv: 'Datadog monitoring, runtime upgrades, faster local development, three CI migrations.',
          web: 'I keep Datadog monitoring, runtimes and local development in shape across our services, through three CI migrations so far.',
        },
        tags: ['platform', 'quality'],
        rank: 2,
      },
      {
        id: 'iu-mentoring',
        lead: 'Mentoring',
        text: {
          cv: 'Onboarded 10+ engineers; taught them DDD, NestJS and Kafka in pairing, review and refinement.',
          web: 'I have onboarded more than ten engineers and taught them domain-driven design, NestJS and Kafka in pairing, review and refinement.',
          linkedin:
            'Onboarded more than ten engineers and taught them DDD, NestJS and Kafka — in pairing, in code review and in refinement.',
        },
        tags: ['leadership'],
        rank: 1,
      },
      {
        id: 'iu-agent',
        lead: 'Production bug agent',
        text: {
          cv: 'Turns Datadog bugs into root-cause analyses and, after human sign-off, fix merge requests.',
          web: 'I built and run an agent that groups the production bugs Datadog reports, writes the root-cause analysis and, after a human signs off, opens the merge request with the fix. The team steers it from Teams.',
          linkedin:
            'Built and run an agent that watches our core service in Datadog, classifies and groups production bugs, drafts root-cause analyses against the real codebase and — once a human signs off — opens the fix merge request. The team steers it from Teams threads.',
        },
        tags: ['agentic', 'platform'],
        rank: 1,
      },
      {
        id: 'iu-ai-workflow',
        lead: 'Agents for the team',
        text: {
          cv: 'Introduced spec-driven Claude Code and seven MCP servers, such as Datadog and Jira.',
          web: 'I introduced spec-driven development with Claude Code and a workbench of seven MCP servers, including Datadog, Kafka and Jira, so agents debug with the same access as engineers.',
          linkedin:
            "Built the team's agentic engineering setup: spec-driven Claude Code development and an MCP workbench of seven servers — Datadog, Kafka, the database, Jira, Confluence and more — so agents debug and work on issues with the same monitoring and infrastructure access we have.",
        },
        tags: ['agentic', 'leadership'],
        rank: 1,
      },
      {
        id: 'iu-frontend',
        lead: 'Vue micro-frontends',
        text: {
          cv: 'Vue micro-frontends for booking and academic profile; built the first statistics view end to end.',
          web: 'I built Vue micro-frontends for booking and the academic profile, and the first statistics view end to end.',
        },
        tags: ['frontend'],
        rank: 3,
      },
    ],
  },
  {
    id: 'squaretrade',
    company: 'SquareTrade',
    href: 'https://www.squaretrade.com',
    location: 'San Francisco',
    start: '2018-10',
    end: '2020-07',
    positions: [{ title: 'Full-Stack Data Engineer', since: '2018-10' }],
    context: {
      cv: 'Device protection plans sold through retailers. ETL ingestion and analytics: Spring Boot, Informatica, Python, PostgreSQL.',
      web: 'Protection plans for devices, sold through retailers. I built data ingestion and analytics with Spring Boot, Informatica, Python and PostgreSQL: new retail partners, merchant access, and the device data behind pricing.',
    },
    highlights: [
      {
        id: 'st-merchants',
        lead: 'Merchant onboarding',
        text: {
          cv: 'Integrated new retail partners into the ingestion pipeline for protection plans.',
        },
        tags: ['backend', 'platform'],
        rank: 2,
      },
      {
        id: 'st-iam',
        lead: 'Merchant access',
        text: {
          cv: "Contributed to the IAM service that let merchants manage their own users' access.",
        },
        tags: ['backend', 'architecture'],
        rank: 2,
      },
      {
        id: 'st-analytics',
        lead: 'Device analytics',
        text: {
          cv: 'Captured anonymous device telemetry that fed customer profiling and dynamic pricing.',
        },
        tags: ['backend'],
        rank: 3,
      },
    ],
  },
  {
    id: 'agencies',
    company: 'Edelweiss72 & Sheraptec',
    location: 'Munich',
    start: '2015-08',
    end: '2018-09',
    positions: [{ title: 'Web Developer, part-time', since: '2015-08' }],
    context: {
      cv: 'Web agencies, alongside studies: TYPO3 and PHP sites for clients including dm, SWM and Deloitte.',
      web: 'Where I started to program for money, beside school and university: TYPO3 and PHP websites for clients including dm, SWM and Deloitte.',
    },
    highlights: [],
  },
]

export const education: Education[] = [
  {
    id: 'hm',
    degree: 'B.Sc. Economics & Computer Science',
    institution: 'Munich University of Applied Sciences',
    location: 'Munich',
    start: '2015',
    end: '2020',
    note: {
      cv: 'Thesis: a Bitcoin payment system in Java that accepts a payment before the first block confirms it.',
      web: 'For my thesis I built a Bitcoin payment system in Java and Spring Boot. It follows the blockchain, manages a wallet and accepts a payment before the first block confirms it, so nobody waits at the till.',
    },
    href: 'https://github.com/jkrumm/btc-payment-system',
  },
]

/** Name, link and web texts are the registry's; a CV wording and the tech stack are written here. */
function registered(
  id: string,
  own: { cv: string } & Pick<Project, 'year' | 'stack' | 'tags' | 'rank'>,
): Project {
  const project = byId(id)
  const href = project?.site ?? project?.repo
  if (!project || !href)
    throw new Error(`career facts: ${id} is not in the registry or has no link`)
  const { cv, ...rest } = own
  return {
    id,
    name: project.title,
    href,
    details: project.text,
    ...rest,
    text: { cv, web: project.line },
  }
}

export const projects: Project[] = [
  registered('software-factory', {
    year: '2026',
    stack: ['Claude Code', 'Bun', 'Postgres'],
    cv: 'A person plans and decides; agents build, review, deploy and verify about 200 changes a day.',
    tags: ['agentic', 'platform', 'architecture'],
    rank: 1,
  }),
  registered('basalt-ui', {
    year: '2026',
    stack: ['React', 'Base UI', 'Tailwind'],
    cv: 'Beta UI framework that agents build with: charts, app shell, forms, tables on Base UI and Tailwind 4.',
    tags: ['frontend', 'agentic'],
    rank: 1,
  }),
  registered('free-planning-poker', {
    year: '2023',
    stack: ['Next.js', 'WebSocket', 'Postgres'],
    cv: 'Free, open-source, real-time planning poker for agile teams, with no sign-up.',
    tags: ['frontend', 'backend'],
    rank: 1,
  }),
  registered('rollhook', {
    year: '2026',
    stack: ['Go', 'TypeScript', 'Docker Compose'],
    cv: 'Zero-downtime rolling deploys for Docker Compose: the old container stops only once the new one is healthy.',
    tags: ['platform'],
    rank: 2,
  }),
  // Its registry entry has no link, which `registered` needs, so it stands here.
  {
    id: 'weatherorb',
    name: 'WeatherOrb',
    href: 'https://weatherorb.com',
    year: '2026',
    stack: ['Python', 'TypeScript', 'WebGL'],
    text: {
      cv: "One forecast for sky and sea, blended from many weather services' models; still being built.",
    },
    details:
      'Built because Windy shows you the models and leaves the judging to you. WeatherOrb blends the models of many weather services into one value per place and hour.',
    tags: ['backend', 'frontend'],
    rank: 3,
  },
]

export const skills: SkillGroup[] = [
  {
    id: 'architecture',
    label: 'Architecture',
    items: [
      'Domain-driven design',
      'Event-driven systems',
      'Transactional outbox',
      'Hexagonal',
      'CQRS',
    ],
    tags: ['architecture'],
  },
  {
    id: 'backend',
    label: 'Backend',
    items: [
      'TypeScript',
      'Python',
      'Java',
      'Bun',
      'Node.js',
      'NestJS',
      'Elysia',
      'Effect',
      'Kafka',
      'PostgreSQL',
      'MySQL',
      'Redis',
      'ClickHouse',
    ],
    tags: ['backend'],
  },
  {
    id: 'agentic',
    label: 'Agentic',
    items: [
      'Claude Code',
      'Codex',
      'OpenCode',
      'Hermes Agent',
      'MCP',
      'Agent orchestration',
      'Model routing',
    ],
    tags: ['agentic'],
  },
  {
    id: 'platform',
    label: 'Platform',
    items: [
      'AWS',
      'Docker',
      'Terraform',
      'Cloudflare',
      'GitLab CI',
      'GitHub Actions',
      'Datadog',
      'OpenTelemetry',
    ],
    tags: ['platform'],
  },
  {
    id: 'frontend',
    label: 'Frontend',
    items: ['React', 'Astro', 'Vue', 'TanStack', 'Tailwind', 'D3', 'Micro-frontends'],
    tags: ['frontend'],
  },
]

/** Profile fields that only exist on LinkedIn. */
export const linkedin = {
  headline:
    'Tech Lead at IU International University · Software Architecture — DDD, event-driven systems, Kafka · Agentic Engineering: building and running AI agents in production',
  about: [
    "I'm a tech lead at IU International University, Germany's largest university. My team is one of five building its in-house student ERP; we own three domains and five services, and I'm the person people ask first how they work and why — from the ministry rule to the business process to the domain model.",
    'What I do:',
    '• Lead the domain: the technical voice in refinement with product managers and architects, and the one who turns changing government rules into business processes and working software.',
    '• Architect for the long tail: domain-driven design, event-driven NestJS services on Kafka with a transactional outbox, and the continuous improvement that keeps them healthy — runtime upgrades, monitoring, lint rules that encode the domain, hundreds of tests.',
    '• Grow engineers: I have onboarded more than ten, taught them DDD, NestJS and Kafka, and I push them to their best work.',
    "• Build with agents, seriously: I follow agentic engineering closely and build on it daily — Claude Code, Codex, OpenCode and Pi, Hermes Agent, MCP servers, model routing across providers, speech-to-text and text-to-speech pipelines. At work I built the team's agentic setup and an agent that triages production bugs and prepares fixes for human sign-off; at home a lights-out loop where agents triage, fix, review, deploy and verify.",
    'How I work: the stable, simple solution that still holds at scale — never a shortcut. Strong opinions, open to the better argument. Fast because of safety nets, not skipped steps.',
    'I build in public: Software Factory (agents build, ship and verify), Basalt UI (a UI framework for agents), RollHook (zero-downtime Docker Compose deploys), Free Planning Poker, WeatherOrb and the guides on jkrumm.com.',
    'Outside work: powerlifting, hiking, skiing, surfing — and long walks with my dog.',
  ].join('\n\n'),
  /** Descriptions for older titles within a company, keyed `roleId:title`. */
  earlierPositions: {
    'iu:Full-Stack Developer':
      'Joined as a full-stack developer: NestJS services on Kafka and MySQL, Vue micro-frontends, AWS. Built the SharePoint provisioning pipeline (DAM service) and the academic-profile statistics view, and grew into the technical owner of the domain.',
  } as Record<string, string>,
}

/** The committed default render (`bun run resume default`), served from public/. */
export const resumePdf = '/johannes-krumm-resume.pdf'
