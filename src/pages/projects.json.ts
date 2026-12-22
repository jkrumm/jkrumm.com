import { projects } from '@/data/registry/read'

// Every entry exactly as the source file holds it, in the order the home page shows.
// The GitHub profile follows this order; presence-sync --verify compares entries by id.
export function GET() {
  return new Response(JSON.stringify(projects, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}
