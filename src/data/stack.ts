/**
 * What each project is built on: its core technology choices, most defining
 * first, read from the repository's own manifest on its default branch. The
 * project panels and pages show all of them, the CV the first three
 * (facts.ts). A registry entry without a line here shows none.
 */
import {
  siBun,
  siCloudflareworkers,
  siDocker,
  siEffect,
  siGo,
  siOpencode,
  siOpentelemetry,
  siPostgresql,
  siReact,
  siRust,
  siSqlite,
  siSwift,
  siTailwindcss,
  siTanstack,
  siTauri,
  siTraefikproxy,
  type SimpleIcon,
} from 'simple-icons'

export interface Tech {
  name: string
  icon?: SimpleIcon
}

const t = {
  bun: { name: 'Bun', icon: siBun },
  docker: { name: 'Docker', icon: siDocker },
  effect: { name: 'Effect', icon: siEffect },
  elysia: { name: 'Elysia' },
  go: { name: 'Go', icon: siGo },
  opencode: { name: 'OpenCode', icon: siOpencode },
  otel: { name: 'OpenTelemetry', icon: siOpentelemetry },
  postgres: { name: 'PostgreSQL', icon: siPostgresql },
  react: { name: 'React', icon: siReact },
  rust: { name: 'Rust', icon: siRust },
  sqlite: { name: 'SQLite', icon: siSqlite },
  swift: { name: 'Swift', icon: siSwift },
  swiftui: { name: 'SwiftUI', icon: siSwift },
  tailwind: { name: 'Tailwind', icon: siTailwindcss },
  tanstack: { name: 'TanStack', icon: siTanstack },
  tauri: { name: 'Tauri', icon: siTauri },
  traefik: { name: 'Traefik', icon: siTraefikproxy },
  workers: { name: 'Cloudflare Workers', icon: siCloudflareworkers },
} satisfies Record<string, Tech>

const stacks: Record<string, Tech[]> = {
  'free-planning-poker': [t.bun, t.effect, { name: 'WebSockets' }, t.elysia, t.postgres, t.react],
  'ntfy-mac': [t.swiftui, t.sqlite, { name: 'Sparkle' }],
  rollhook: [t.go, t.docker, t.sqlite, t.traefik, t.react],
  shutterflow: [t.rust, t.tauri, t.sqlite, t.bun, t.elysia, t.postgres],
  weatherorb: [t.rust, { name: 'Tokio' }, t.sqlite],
  iris: [t.swiftui, { name: 'APNs' }, t.bun, t.elysia, t.sqlite],
  'software-factory': [t.bun, t.postgres, { name: 'Claude Code' }, t.elysia, t.react],
  'agent-workflows': [t.opencode, t.bun, { name: 'oRPC' }, t.postgres],
  'basalt-ui': [t.react, { name: 'Base UI' }, t.tailwind, t.tanstack],
  'basalt-ui-draw': [{ name: 'Excalidraw' }, t.react, t.elysia, t.postgres, t.workers],
  'basalt-ui-obsidian': [{ name: 'remark' }, t.react, { name: 'MiniSearch' }, t.workers],
  'basalt-ui-startpage': [t.bun, t.elysia, t.react, t.sqlite, t.workers],
  'basalt-server': [t.bun, t.elysia, t.effect, t.postgres, t.otel],
}

export const stackOf = (id: string): Tech[] => stacks[id] ?? []
