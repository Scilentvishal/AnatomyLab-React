import { describe, expect, it } from 'vitest'
// @ts-expect-error Vitest runs in Node without @types/node installed
import { readFileSync } from 'node:fs'
// @ts-expect-error Vitest runs in Node without @types/node installed
import { resolve } from 'node:path'
import { HRA_ORGANS, hraOrganForAtlas, hraOrganForTopic, hraOrganList, resolveHraMeshToPart } from './hra-organs'
import { getTopic } from '../modules/lab/catalog'

function glbMeshes(relPath: string): string[] {
  const bytes = readFileSync(resolve('public', relPath.replace(/^\//, ''))) as Uint8Array
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const len = view.getUint32(12, true)
  const text = new TextDecoder().decode(bytes.subarray(20, 20 + len))
  const j = JSON.parse(text) as { meshes?: { name?: string }[] }
  return (j.meshes ?? []).map(m => m.name ?? '')
}

describe('NIH HRA 3D reference organs', () => {
  it('resolves every configured mesh name inside its bundled GLB', () => {
    for (const organ of hraOrganList) {
      const names = new Set(glbMeshes(organ.file))
      expect(names.size).toBeGreaterThan(0)
      for (const part of organ.parts) {
        expect(part.meshNames.length).toBeGreaterThan(0)
        for (const meshName of part.meshNames) {
          expect(names.has(meshName), `${organ.id}: missing ${meshName}`).toBe(true)
          expect(resolveHraMeshToPart(organ, meshName)?.id).toBe(part.id)
        }
      }
    }
  })

  it('aligns LabTopic part IDs for kidney, liver, pancreas, bladder, and spleen', () => {
    for (const id of ['kidney-detail', 'liver-detail', 'pancreas-detail', 'bladder-detail', 'spleen-detail']) {
      const spec = hraOrganForTopic(id)
      const topic = getTopic(id)
      expect(spec).toBeDefined()
      expect(topic).toBeDefined()
      expect(topic!.parts.map(p => p.id)).toEqual(spec!.parts.map(p => p.id))
    }
  })

  it('maps atlas organ IDs and heart internal structures cleanly', () => {
    expect(hraOrganForAtlas('kidney-left')?.id).toBe('kidney')
    expect(hraOrganForAtlas('kidney-right')?.id).toBe('kidney')
    expect(hraOrganForAtlas('liver')?.id).toBe('liver')
    expect(hraOrganForAtlas('pancreas')?.id).toBe('pancreas')
    expect(hraOrganForAtlas('urinary-bladder')?.id).toBe('bladder')
    expect(hraOrganForAtlas('spleen')?.id).toBe('spleen')
    expect(HRA_ORGANS.heart.parts.map(p => p.name)).toContain('Interventricular septum')
    expect(HRA_ORGANS.heart.parts.map(p => p.name)).toContain('Tricuspid valve')
  })
})
