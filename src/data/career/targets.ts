/**
 * Generic, PUBLIC renderings of the fact base. `default` is the résumé linked
 * from the site. Job-specific targets are private — see the `career` skill.
 */
import type { Target } from './types'

export const targets: Target[] = [
  {
    id: 'default',
    label: 'Tech Lead — architecture, leadership, agentic engineering',
    headline: 'Tech Lead · Software Architecture · Agentic Engineering',
    summary: {
      cv: "Tech lead on the student ERP of Germany's largest university: owner of three domains and five services, from the ministry's rule to the domain model. Built the agent that triages production bugs and prepares the fix. On the side, alone: a fully autonomous software factory that ships about 200 changes a day.",
      web: "Leads one of five teams that build the student ERP of IU International University, Germany's largest university with about 130,000 students. At work, also built the agent that triages production bugs and prepares fixes for human sign-off. Alone, beside the job, runs a fully autonomous software factory that ships about 200 changes a day.",
    },
    focus: [
      'architecture',
      'leadership',
      'domain',
      'agentic',
      'backend',
      'platform',
      'quality',
      'frontend',
    ],
    bullets: { iu: 9, squaretrade: 2 },
    projects: 4,
    skills: ['architecture', 'backend', 'agentic', 'platform', 'frontend'],
  },
  {
    id: 'architect',
    label: 'Software Architect',
    headline: 'Software Architect · Domain-Driven Design · Event-Driven Systems',
    summary: {
      cv: 'Architect-minded tech lead: DDD, event-driven integration and the long maintenance tail that tests every design decision.',
    },
    focus: [
      'architecture',
      'domain',
      'platform',
      'leadership',
      'quality',
      'backend',
      'agentic',
      'frontend',
    ],
    bullets: { iu: 9, squaretrade: 2 },
    projects: 4,
    skills: ['architecture', 'backend', 'platform', 'agentic'],
  },
  {
    id: 'agentic',
    label: 'Agentic engineering / AI platform',
    headline: 'Tech Lead · Agentic Engineering · Distributed Systems',
    summary: {
      cv: 'Builds and runs agentic engineering systems daily, on top of years of production distributed systems.',
    },
    focus: [
      'agentic',
      'architecture',
      'platform',
      'leadership',
      'backend',
      'domain',
      'quality',
      'frontend',
    ],
    bullets: { iu: 9, squaretrade: 2 },
    projects: 4,
    skills: ['agentic', 'architecture', 'backend', 'platform'],
  },
]
