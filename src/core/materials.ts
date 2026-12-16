import { CanvasTexture, RepeatWrapping } from 'three'
import type { AtlasPart } from './catalog'

export type BumpKind = 'fibrous' | 'porous' | 'organic'

export interface TissueMaterialSpec {
  color: string
  roughness: number
  metalness: number
  bumpScale: number
  bumpKind: BumpKind
}

export interface TissueTarget {
  id: string
  name: string
  meshId: string
  system: AtlasPart['system']
  tissue: string
}

const bumpCache = new Map<BumpKind, CanvasTexture>()

/** Lightweight cached 128x128 procedural micro-bump texture for subtle organic tissue variation. */
export function getTissueBumpMap(kind: BumpKind): CanvasTexture | null {
  const cached = bumpCache.get(kind)
  if (cached) return cached
  if (typeof document === 'undefined') return null
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    if (!ctx) return null

    ctx.fillStyle = '#808080'
    ctx.fillRect(0, 0, 128, 128)

    if (kind === 'fibrous') {
      for (let y = 0; y < 128; y += 2) {
        const shade = 116 + Math.round(Math.sin(y * 0.45) * 18)
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`
        ctx.fillRect(0, y, 128, 1)
      }
      for (let i = 0; i < 180; i++) {
        const x = (i * 37) % 128
        const y = (i * 53) % 128
        const s = 108 + (i % 35)
        ctx.fillStyle = `rgb(${s},${s},${s})`
        ctx.fillRect(x, y, 14, 1)
      }
    } else if (kind === 'porous') {
      for (let i = 0; i < 420; i++) {
        const x = (i * 41) % 128
        const y = (i * 67) % 128
        const r = 1 + (i % 3)
        const s = i % 2 === 0 ? 105 : 148
        ctx.fillStyle = `rgb(${s},${s},${s})`
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
    } else {
      for (let i = 0; i < 280; i++) {
        const x = (i * 29) % 128
        const y = (i * 73) % 128
        const r = 3 + (i % 5)
        const s = 114 + ((i * 11) % 28)
        ctx.fillStyle = `rgba(${s},${s},${s},0.35)`
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const texture = new CanvasTexture(canvas)
    texture.wrapS = RepeatWrapping
    texture.wrapT = RepeatWrapping
    texture.repeat.set(4, 4)
    bumpCache.set(kind, texture)
    return texture
  } catch {
    return null
  }
}

export function tissueMaterialProps(part: TissueTarget): TissueMaterialSpec {
  const n = part.name.toLowerCase()
  const id = part.id.toLowerCase()
  const mesh = part.meshId.toLowerCase()

  // Heart valves, leaflets, chordae, and fibrous rings
  if (n.includes('leaflet') || n.includes('valve') || n.includes('chordae')) {
    return { color: '#d9cdb8', roughness: 0.38, metalness: 0.02, bumpScale: 0.005, bumpKind: 'fibrous' }
  }

  // Heart chambers & papillary muscles
  if (mesh === 'heart') {
    if (n.includes('right atrium') || n.includes('right ventricle')) {
      return { color: '#8b2c35', roughness: 0.48, metalness: 0.02, bumpScale: 0.008, bumpKind: 'fibrous' }
    }
    if (n.includes('papillary')) {
      return { color: '#933038', roughness: 0.48, metalness: 0.02, bumpScale: 0.008, bumpKind: 'fibrous' }
    }
    return { color: '#9e2d35', roughness: 0.46, metalness: 0.02, bumpScale: 0.008, bumpKind: 'fibrous' }
  }

  // Vascular differentiation
  if (part.system === 'cardiovascular' || n.includes('artery') || n.includes('vein') || n.includes('aorta') || n.includes('vena')) {
    if (
      n.includes('vein') ||
      n.includes('vena') ||
      n.includes('sinus') ||
      mesh.includes('vein') ||
      mesh.includes('vena') ||
      id.includes('pulmonary-arter')
    ) {
      return { color: '#3d5f88', roughness: 0.44, metalness: 0.02, bumpScale: 0.006, bumpKind: 'organic' }
    }
    return { color: '#b22e35', roughness: 0.42, metalness: 0.02, bumpScale: 0.006, bumpKind: 'organic' }
  }

  if (part.system === 'skeletal') {
    if (n.includes('cartilage') || n.includes('disc')) {
      return { color: '#bccad0', roughness: 0.4, metalness: 0.01, bumpScale: 0.004, bumpKind: 'organic' }
    }
    return { color: '#ddd1b8', roughness: 0.72, metalness: 0.01, bumpScale: 0.01, bumpKind: 'porous' }
  }

  if (part.system === 'muscular') {
    if (n.includes('tendon') || n.includes('aponeurosis')) {
      return { color: '#d8cfc0', roughness: 0.45, metalness: 0.02, bumpScale: 0.005, bumpKind: 'fibrous' }
    }
    return { color: '#8f3b38', roughness: 0.54, metalness: 0.02, bumpScale: 0.009, bumpKind: 'fibrous' }
  }

  if (part.system === 'nervous') {
    return { color: '#d3a99f', roughness: 0.54, metalness: 0.01, bumpScale: 0.007, bumpKind: 'organic' }
  }

  if (part.system === 'respiratory') {
    if (mesh === 'trachea' || mesh === 'larynx' || mesh === 'bronchi') {
      return { color: '#c8cfd4', roughness: 0.48, metalness: 0.02, bumpScale: 0.005, bumpKind: 'fibrous' }
    }
    return { color: '#b97c84', roughness: 0.62, metalness: 0.01, bumpScale: 0.009, bumpKind: 'porous' }
  }

  if (part.system === 'integumentary') {
    return { color: '#b6c2c9', roughness: 0.58, metalness: 0.01, bumpScale: 0.005, bumpKind: 'organic' }
  }

  // Visceral & sensory organs
  if (mesh.includes('liver')) return { color: '#7d3430', roughness: 0.42, metalness: 0.02, bumpScale: 0.006, bumpKind: 'organic' }
  if (mesh.includes('kidney')) return { color: '#964440', roughness: 0.46, metalness: 0.02, bumpScale: 0.006, bumpKind: 'organic' }
  if (mesh.includes('spleen')) return { color: '#7d3546', roughness: 0.48, metalness: 0.02, bumpScale: 0.006, bumpKind: 'organic' }
  if (mesh.includes('eye')) {
    if (n.includes('iris') || n.includes('cornea')) return { color: '#5b829b', roughness: 0.25, metalness: 0.02, bumpScale: 0.002, bumpKind: 'organic' }
    return { color: '#dcd7ce', roughness: 0.36, metalness: 0.01, bumpScale: 0.003, bumpKind: 'organic' }
  }

  return { color: '#b87664', roughness: 0.5, metalness: 0.02, bumpScale: 0.006, bumpKind: 'organic' }
}

export function tissueColorForSubpart(part: TissueTarget): string {
  return tissueMaterialProps(part).color
}
