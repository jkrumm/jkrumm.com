import { describe, expect, test } from 'bun:test'
import { stories } from '../src/diagrams'
import { check, frame, route, type Story } from '../src/diagrams/story'

const small: Story = {
  id: 'small',
  title: 'Small',
  height: 200,
  nodes: { a: { label: 'A' }, b: { label: 'B' }, c: { label: 'C' } },
  scenes: [
    { title: '1', text: '', at: { a: [0, 0, 100, 40], b: [200, 0, 100, 40] }, edges: ['a>b'] },
    { title: '2', text: '', at: { a: [100, 100, 100, 40], c: [0, 0, 100, 40] }, lit: ['c'] },
  ],
}
const node = (progress: number, id: string) => frame(small, progress).nodes.find((n) => n.id === id)

describe('a diagram between two scenes', () => {
  test('a scene is drawn as written, before and after its range too', () => {
    expect(node(0, 'a')?.box).toEqual([0, 0, 100, 40])
    expect(node(1, 'a')?.box).toEqual([100, 100, 100, 40])
    expect(node(-3, 'a')?.box).toEqual([0, 0, 100, 40])
    expect(node(9, 'a')?.box).toEqual([100, 100, 100, 40])
  })

  test('a node in both scenes travels; it rests around each scene', () => {
    expect(node(0.5, 'a')?.box).toEqual([50, 50, 100, 40])
    expect(node(0.2, 'a')?.box).toEqual([0, 0, 100, 40])
  })

  test('the old picture is gone before the new one comes', () => {
    expect(node(0.5, 'b')?.opacity).toBe(0)
    expect(node(0.5, 'c')?.opacity).toBe(0)
    expect(node(1, 'c')?.opacity).toBe(1)
    expect(frame(small, 1).edges[0]?.opacity).toBe(0)
  })

  test('a scene about some nodes dims the others', () => {
    expect(node(1, 'a')?.opacity).toBeLessThan(0.5)
  })

  test('boxes that face each other are joined by a straight line', () => {
    expect(route([0, 0, 100, 40], [200, 0, 100, 40])).toBe('M100 20C148.5 20 148.5 20 197 20')
  })

  test('a wrong spec is refused by name', () => {
    const scene = { title: '', text: '' }
    expect(() => check({ ...small, scenes: [{ ...scene, at: { x: [0, 0, 1, 1] } }] })).toThrow(
      'no node x',
    )
    expect(() => check({ ...small, scenes: [{ ...scene, at: { a: [470, 0, 60, 1] } }] })).toThrow(
      'leaves the canvas',
    )
    expect(() => check({ ...small, scenes: [{ ...scene, at: {}, edges: ['a>b'] }] })).toThrow(
      'not placed',
    )
  })

  test('every diagram of the site is sound', () => {
    for (const story of Object.values(stories)) check(story)
  })
})
