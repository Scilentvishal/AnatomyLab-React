import { describe, expect, it } from 'vitest'
import { getTissueBumpMap, tissueColorForSubpart, tissueMaterialProps } from './materials'

describe('realistic anatomical tissue PBR materials', () => {
  it('differentiates myocardium, valve collagen, coronary arteries, and cardiac veins', () => {
    const lv = tissueMaterialProps({ id: 'lv', name: 'Left ventricle', meshId: 'heart', system: 'cardiovascular', tissue: 'organ' })
    const valve = tissueMaterialProps({ id: 'tv', name: 'Septal leaflet of right atrioventricular valve', meshId: 'heart', system: 'cardiovascular', tissue: 'organ' })
    const artery = tissueMaterialProps({ id: 'ca', name: 'Coronary arteries', meshId: 'coronary-arteries', system: 'cardiovascular', tissue: 'artery' })
    const vein = tissueMaterialProps({ id: 'cv', name: 'Cardiac veins', meshId: 'cardiac-veins', system: 'cardiovascular', tissue: 'vein' })

    expect(lv.color).toBe('#9e2d35')
    expect(valve.color).toBe('#d9cdb8')
    expect(artery.color).toBe('#b22e35')
    expect(vein.color).toBe('#3d5f88')
    expect(valve.roughness).toBeLessThan(lv.roughness)
  })

  it('assigns matte porous properties to bone and spongy properties to lungs', () => {
    const bone = tissueMaterialProps({ id: 'femur', name: 'Left femur', meshId: 'femur-left', system: 'skeletal', tissue: 'bone' })
    const lung = tissueMaterialProps({ id: 'lung', name: 'Superior lobe of left lung', meshId: 'lung-left', system: 'respiratory', tissue: 'organ' })

    expect(bone.roughness).toBeGreaterThan(0.65)
    expect(bone.bumpKind).toBe('porous')
    expect(lung.bumpKind).toBe('porous')
    expect(tissueColorForSubpart({ id: 'liver', name: 'Liver', meshId: 'liver', system: 'other', tissue: 'organ' })).toBe('#7d3430')
  })

  it('returns null safely when procedural canvas is unavailable in Node test environment', () => {
    expect(getTissueBumpMap('fibrous')).toBeNull()
  })
})
