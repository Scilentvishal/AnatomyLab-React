export type Point3 = [number, number, number]
export type StructureId = 'heart' | 'right-atrium' | 'right-ventricle' | 'left-atrium' | 'left-ventricle' | 'aorta' | 'pulmonary-artery' | 'pulmonary-veins' | 'vena-cava' | 'tricuspid' | 'mitral' | 'pulmonary-valve' | 'aortic-valve' | 'lungs' | 'artery' | 'vein' | 'capillary'
export type StudyMode = 'anatomy' | 'flow' | 'cycle' | 'quiz'
export type Layer = 'skin' | 'skeleton' | 'circulation' | 'respiratory' | 'muscular' | 'nervous' | 'other'
export interface Structure {
 id: StructureId; name: string; category: string; description: string; function: string; fact: string; color: string; anchor: Point3;
}
export interface AnatomyModule {
 id: string; title: string; structures: Readonly<Record<StructureId, Structure>>; topics: readonly string[];
}
