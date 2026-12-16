# 3D Model Quality Audit Report

**Audit Date:** 2026-12-15  
**Scope:** All shipped GLB anatomical meshes (`public/models/*.glb`) and all procedural 3D teaching models (`src/features/Schematic.tsx`, `src/modules/lab/anatomy.ts`, `src/modules/lab/scenes.ts`).

---

## 1. Executive Assessment

The application contains **two fundamentally distinct 3D model tiers** that must never be conflated:
1. **Tier A — Real Z-Anatomy / BodyParts3D Meshes (`public/models/*.glb`, 236 named structures):** Derived from open medical-reference datasets under CC BY-SA 4.0. Geometry and spatial proportions are anatomically accurate, **but** materials currently use uniform flat pastel/neutral `MeshStandardMaterial` without tissue-specific roughness differentiation or organic micro-surface variation, and many organs (`brain`, `kidney`, `liver`, `pancreas`, `stomach`) lack triangle-level internal segmentation.
2. **Tier B — Procedural Teaching Diagrams (`Schematic.tsx`, `anatomy.ts`, `scenes.ts`):** Built from Three.js primitives (`SphereGeometry`, `CylinderGeometry`, `TorusGeometry`, `TubeGeometry`, plus sculpted `chamberShell` / `ventricleShell` / `beanShell` / `lungLobeShell` / `stomachShell` / `valveLeafletRing`). These are **conceptual NCERT/OpenStax Diagram Mode models** — they are NOT medical-grade scans and must always be labeled clearly as **Diagram / Conceptual Mode**.

---

## 2. Shipped GLB Asset Audit

| Asset File | Size (KB) | Origin & License | Structures | Classification | Findings & Required Improvements |
|---|---:|---|---:|---|---|
| `cardiovascular.glb` | 514.7 | Z-Anatomy / BodyParts3D (CC BY-SA 4.0) | 29 (Heart has 17 segments) | **Requires material improvements & additional internal structures** (Pilot) | Heart has 17 real segments (chambers, 4 valves, papillary muscles) + coronary vessels, but uses flat pastel colors without tissue differentiation (myocardium vs valve collagen vs vessels) and omits pericardial layers & trabeculae carneae meshes. |
| `skeletal.glb` | 972.3 | Z-Anatomy / BodyParts3D (CC BY-SA 4.0) | 41 (29 segmented, e.g., 22 skull bones) | **Acceptable / Requires material improvements** | Skull (21 + mandible), spine, hands/feet, ribs are accurately segmented. Long bones use approximate proximal/shaft/distal teaching zones. Needs natural matte bone roughness & subtle trabecular/cortical contrast. |
| `muscular.glb` | 1,697.0 | Z-Anatomy / BodyParts3D (CC BY-SA 4.0) | 133 (51 segmented) | **Requires material improvements** | Good muscle belly separation; needs striated muscle-fiber normal/bump micro-detail and distinct pale aponeurosis/tendon material values. |
| `nervous.glb` | 678.3 | Z-Anatomy / BodyParts3D (CC BY-SA 4.0) | 17 (brainstem 18, cerebellum 31, spinal cord 2) | **Requires additional anatomical structures** | `brain` (`cerebrum`) and `cerebrum-deep-structures` are merged (`reference` only) — lacks segmented cortical lobes, gyri normal detail, and segmented ventricles/hippocampus meshes. |
| `respiratory.glb` | 229.5 | Z-Anatomy / BodyParts3D (CC BY-SA 4.0) | 6 (`lung-left` 2 lobes, `lung-right` 3 lobes, `larynx` 7) | **Requires material & internal structure improvements** | Lungs & larynx are well segmented, but `bronchi` (28 refs) and `trachea` lack segmented C-ring/segmental bronchus sub-meshes and `pleura` was excluded upstream. |
| `integumentary.glb` | 250.7 | Z-Anatomy / BodyParts3D (CC BY-SA 4.0) | 1 (`skin`) | **Requires replacement for cross-section** | Single external surface shell; cannot show epidermis/dermis/hypodermis layers without a layered cross-section mesh. |
| `other.glb` | 132.5 | Z-Anatomy / BodyParts3D (CC BY-SA 4.0) | 9 (`eye-left/right` 4 segs, `thyroid` 5 segs, `thymus` 2 segs) | **Requires additional internal structures** | `spleen`, `adrenal-gland`, `pituitary-gland`, `pineal-gland` are single unsegmented exterior meshes; eyes lack segmented retina/choroid/vitreous body. |
| `teaching-organs.glb` | 1,055.2 | Procedural / Z-Anatomy derived (CC BY-SA 4.0) | 38 | **Requires geometry improvements & scientific verification** | `kidney-left`/`kidney-right` are procedural shells (CC BY-NC Cowley kidney excluded upstream); `ear-left/right` lack inner ear (Dundee CC BY-NC-SA excluded upstream). Digestive & urinary organs are exterior teaching shells lacking internal segmented meshes. |

---

## 3. Procedural Teaching Models Audit (`Schematic.tsx`, `anatomy.ts`, `scenes.ts`)

| Category | Models | Classification | Assessment |
|---|---|---|---|
| **Cardiovascular Schematic** | `heart`, `conduction`, `vessel` (`Schematic.tsx`) | **Diagram Mode only — do not present as realistic scan** | Sculpted `ventricleShell` & `valveLeafletRing` improved silhouette over raw spheres/toruses, but still a simplified schematic cross-section for heartbeat/flow animation. |
| **Organ Cross-Sections** | `kidney-detail`, `lung-detail`, `upper-gut`, `liver-detail`, `brain-detail`, `eye-detail`, `ear-detail`, `spleen-detail`, `node-detail`, `nephron-detail` (`anatomy.ts`) | **Diagram Mode / Requires replacement with authored GLB meshes** | Built from procedural geometry (`beanShell`, `lungLobeShell`, `stomachShell`, `sphere`, `capsule`, `cone`, `tube`). Suitable only when explicitly marked **Diagram / Conceptual Mode**. |
| **Microscopic / Cellular / Physiological** | `nephron`, `sarcomere-detail`, `synapse-detail`, `reflex-arc-detail`, `alveolus-exchange`, `cochlea-corti-detail`, `ovary-follicle-detail`, `seminiferous-detail`, `blastocyst-detail`, `muscle`, `epithelium`, `bone`, `nervous` | **Conceptual Schematic — requires authored cellular/histology GLBs for medical realism** | Useful conceptual schematics for NCERT processes, but lack true cellular ultrastructure meshes (organelles, podocytes, sarcoplasmic reticulum, stereocilia). |
| **Missing NEET Biology 3D Assets** | Plant Cell, Animal Cell, Prokaryotic Cell, Chloroplast, Mitochondrion, DNA Double Helix, Flower / Anther / Ovule / Seed, Root/Stem/Leaf TS, pBR322 Plasmid, Antibody | **Missing — documented as absent** | Must be sourced from CC BY / CC0 / NIH 3D / HRA repositories or authored in Blender rather than fabricated from primitive spheres. |

---

## 4. Heart Pilot Priority Findings

The **Heart** (`cardiovascular.glb` + `heart` segments) is the highest-value pilot because:
1. It already possesses **17 genuine Z-Anatomy segmented meshes** (4 chambers, 4 valve leaflet groups, 4 papillary muscles) plus `coronary-arteries` and `cardiac-veins`.
2. Upgrading its **PBR tissue materials** (deep crimson myocardium vs fibrous ivory valve leaflets/chordae vs arterial crimson vs venous slate-blue + organic micro-bump), adding a unified **Visualization Mode selector** (`Realistic`, `Educational`, `Sectional`, `Isolated`, `Quiz`), and structuring hierarchical metadata immediately elevates the Heart from flat pastel plastic to an authentic medical study tool while preserving the NCERT `Inside heart` Diagram Mode separately.
