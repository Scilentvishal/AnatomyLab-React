# Visual Quality & Material Standards

## 1. Studio Lighting Rig (`src/components/Viewer.tsx`)
- **Tone Mapping:** `ACESFilmicToneMapping` (`toneMappingExposure: 1.08`) to preserve highlights on curved moist tissue without blown-out specular glare.
- **Lighting:** Neutral anatomical 3-point + hemisphere studio rig (`#eef7ff` sky / `#162836` ground hemisphere + `#fff7ee` warm key + `#8bc7ff` cool rim + subtle bottom fill) so internal recesses (valve cusps, sulci, chambers) stay clearly legible.
- **Avoid:** Heavy bloom, dark moody shadows, or neon emissives.

## 2. Tissue Material Calibration (`src/core/materials.ts`)
| Tissue Type | Base Color Family | Roughness | Metalness | Micro-Surface |
|---|---|---:|---:|---|
| **Myocardium / Striated Muscle** | Deep muted crimson (`#8b2c35` – `#9e2d35`) | `0.48` | `0.02` | Fibrous bump (`0.008`) |
| **Valves / Chordae / Fibrous Rings** | Warm collagen ivory (`#d9cdb8`) | `0.38` | `0.02` | Fibrous bump (`0.005`) |
| **Arteries** | Natural arterial crimson (`#b22e35`) | `0.42` | `0.02` | Organic bump (`0.006`) |
| **Veins / Pulmonary Arteries** | Muted venous blue-slate (`#3d5f88`) | `0.44` | `0.02` | Organic bump (`0.006`) |
| **Cortical / Trabecular Bone** | Matte bone ivory-ochre (`#ddd1b8`) | `0.72` | `0.01` | Porous bump (`0.010`) |
| **Lung Parenchyma** | Spongy coral-rose (`#b97c84`) | `0.62` | `0.01` | Porous bump (`0.009`) |
| **Brain / Nervous Tissue** | Warm cortex rose-tan (`#d3a99f`) | `0.54` | `0.01` | Organic bump (`0.007`) |

## 3. Visualization Mode Distinction
- **Realistic Mode:** Tissue-calibrated PBR colors & micro-surface variation.
- **Educational Mode:** High-contrast distinct palette to separate crowded adjacent structures (explicitly noted to students as artificial educational color coding).
- **Diagram Mode (`Inside heart` / `Schematic.tsx`):** Simplified NCERT/OpenStax conceptual cross-sections for process understanding and flow animations.
