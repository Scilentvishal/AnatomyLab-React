import type { Point3 } from '../../core/types'
import type { Diagram, Shape, Tube } from '../../features/Schematic'

const origin: Point3 = [0, 0, 0]
const mix = (a: number, b: number, time: number) => a + (b - a) * time
const samePoint = (a: Point3, b: Point3) => a.every((value, i) => value === b[i])
const mixPoint = (a: Point3, b: Point3, time: number): Point3 =>
  samePoint(a, b) ? a : [mix(a[0], b[0], time), mix(a[1], b[1], time), mix(a[2], b[2], time)]

function match<T>(from: T[], to: T[], keyFor: (part: T) => string) {
  const remaining = new Map<string, T[]>()
  for (const value of from) {
    const key = keyFor(value)
    const group = remaining.get(key) ?? []
    group.push(value)
    remaining.set(key, group)
  }
  const pairs = to.map(value => ({ from: remaining.get(keyFor(value))?.shift(), to: value }))
  return { pairs, leaving: [...remaining.values()].flat() }
}

function shapeTween(from: Shape | undefined, to: Shape) {
  if (from && samePoint(from.pos, to.pos) && samePoint(from.scale, to.scale) &&
      samePoint(from.rotation ?? origin, to.rotation ?? origin) && from.color === to.color) {
    return () => to
  }
  const start = from ?? { ...to, scale: origin }
  return (time: number): Shape => ({
    ...to,
    name: time < .5 ? start.name : to.name,
    color: time < .5 ? start.color : to.color,
    pos: mixPoint(start.pos, to.pos, time),
    scale: mixPoint(start.scale, to.scale, time),
    rotation: mixPoint(start.rotation ?? origin, to.rotation ?? origin, time),
  })
}

function tubeTween(from: Tube | undefined, to: Tube) {
  if (from && from.radius === to.radius && from.color === to.color &&
      from.points.every((point, i) => samePoint(point, to.points[i]!))) {
    return () => to
  }
  const start = from ?? { ...to, radius: 0 }
  return (time: number): Tube => ({
    ...to,
    radius: mix(start.radius, to.radius, time),
    points: start.points.map((point, i) => mixPoint(point, to.points[i]!, time)),
  })
}

export function sceneTransition(from: Diagram, to: Diagram) {
  const shapes = match(from.shapes, to.shapes, shape => shape.motionId ?? shape.name + ':' + shape.type)
  const tubes = match(from.tubes, to.tubes, tube => tube.name + ':' + tube.points.length)
  const solidFrames = shapes.pairs.map(pair => shapeTween(pair.from, pair.to))
  const pathFrames = tubes.pairs.map(pair => tubeTween(pair.from, pair.to))

  return (progress: number): Diagram => {
    if (progress <= 0) return from
    if (progress >= 1) return to
    const time = progress * progress * (3 - 2 * progress)
    return {
      shapes: [
        ...solidFrames.map(draw => draw(time)),
        ...shapes.leaving.map(shape => ({ ...shape, scale: mixPoint(shape.scale, origin, time) })),
      ],
      tubes: [
        ...pathFrames.map(draw => draw(time)),
        ...tubes.leaving.map(tube => ({ ...tube, radius: mix(tube.radius, 0, time) })),
      ],
    }
  }
}
