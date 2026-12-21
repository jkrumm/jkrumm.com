import { projects } from '@/data/registry/read'

// The registry exactly as the source file holds it, so presence-sync --verify can
// compare it entry for entry.
export function GET() {
  return new Response(JSON.stringify(projects, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}
