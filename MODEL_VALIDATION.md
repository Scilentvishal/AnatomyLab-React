# Scientific Model Validation & Acceptance Checklist

Every 3D model must pass this checklist before it can be marked **Scientifically Verified** in `MODEL_INVENTORY.json`.

## Acceptance Criteria
1. **External & Internal Fidelity:** Correct anatomical silhouette, chamber/lobe proportions, and internal landmarks (no misleading primitive spheres substituting for complex organs).
2. **Spatial Orientation:** Standard anatomical position (`Y` up, anterior `+Z`, person's right on viewer's left `-X`).
3. **Hierarchical Segmentation:** Distinct selectable sub-meshes or triangle ranges matching real anatomical boundaries (`System → Organ → Structure → Substructure`).
4. **Label Accuracy:** Labels attach to verified coordinates/meshes; unsegmented names remain clearly marked as parent-region references.
5. **Material Realism:** Tissue-accurate colors and roughness (myocardium, fibrous valve collagen, arterial/venous vessels, matte cortical bone, spongy parenchyma) — zero toy-like plastic gloss.
6. **Sectional & Isolated Modes:** Clipping planes (`SectionControls`) cleanly reveal internal cavities (`DoubleSide` rendering with visible interior anatomy) and Isolation frames the selected subpart accurately.
7. **License & Attribution:** Verified permissive license recorded in `ASSET_LICENSES.md`.
8. **Expert Review Sign-Off:** Marked `Pending Expert Review` until reviewed by a qualified anatomy/biology subject matter specialist.

## Heart Pilot Validation Record (`cardiovascular.glb` + `heart`)
- [x] Verified 17 internal & external cardiac segments (4 chambers, 4 valve leaflet groups, 4 papillary muscles) + `coronary-arteries` + `cardiac-veins`.
- [x] Tissue-calibrated PBR colors & roughness (crimson myocardium, ivory valve leaflets, arterial crimson, venous blue-slate) + subtle organic micro-bump map.
- [x] Supports Realistic Anatomy, Educational Color, Sectional (`z = 50%` cut), Isolated, Exploded, Diagram (`Inside heart`), and Identification Quiz modes.
- [ ] **Expert Review Status:** Pending independent human anatomy SME sign-off (upstream geometry derived from Z-Anatomy / BodyParts3D CC BY-SA 4.0).
