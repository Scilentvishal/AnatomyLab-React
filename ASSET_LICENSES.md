# Educational Asset Licenses & Attribution Register

## 1. 3D Human Anatomy Meshes (`public/models/*.glb`)
- **Upstream Source:** Z-Anatomy ("Human male model"), derived from BodyParts3D (Database Center for Life Science).
- **License:** Creative Commons Attribution-ShareAlike 4.0 International (**CC BY-SA 4.0**) — [https://creativecommons.org/licenses/by-sa/4.0/legalcode](https://creativecommons.org/licenses/by-sa/4.0/legalcode).
- **Files Covered:** `cardiovascular.glb`, `integumentary.glb`, `muscular.glb`, `nervous.glb`, `other.glb`, `respiratory.glb`, `skeletal.glb`, `teaching-organs.glb`, `manifest.json`.
- **Full Attribution & Modifications:** Maintained verbatim in [public/models/LICENSE.md](public/models/LICENSE.md).
- **Excluded Upstream Content (Compliance):** Non-commercial assets ("Anatomy of the Inner Ear", CC BY-NC-SA 4.0; "Kidney" by Lissie Cowley, CC BY-NC 4.0) were excluded upstream. `kidney-left` and `kidney-right` in `teaching-organs.glb` are procedural CC BY-SA 4.0 geometry.

## 2. NIH Human Reference Atlas (HRA) Organ Models (`public/models/hra/*.glb`)
- **Upstream Source:** HuBMAP Consortium — Human Reference Atlas (HRA) 3D Reference Object Library (NIH 3D / `cdn.humanatlas.io`), derived from the National Library of Medicine (NLM) Visible Human Project.
- **Creators:** Kristen Browne et al., HuBMAP Infrastructure and Engagement Component (IEC).
- **License:** Creative Commons Attribution 4.0 International (**CC BY 4.0**) — [https://creativecommons.org/licenses/by/4.0/](https://creativecommons.org/licenses/by/4.0/).
- **Files Covered:**
  - `public/models/hra/kidney.glb` (`kidney-male-left` v1.3 — 22 internal & capsular meshes)
  - `public/models/hra/heart.glb` (`heart-male` v1.3 — 14 internal chamber, valve, septum & papillary meshes)
  - `public/models/hra/liver.glb` (`liver-male` v1.2 — 26 hepatic segments, impressions, capsule & ligaments)
  - `public/models/hra/pancreas.glb` (`pancreas-male` v1.3 — 5 pancreatic regions)
  - `public/models/hra/bladder.glb` (`urinary-bladder-male` v1.2 — 6 dome, base, neck, trigone & orifice meshes)
  - `public/models/hra/spleen.glb` (`spleen-male` v1.3 — 5 visceral/diaphragmatic surfaces & hilum)

## 3. Procedural 3D Teaching Geometries (`src/core/geometry.ts`, `src/features/Schematic.tsx`, `src/modules/lab/anatomy.ts`, `src/modules/lab/scenes.ts`)
- **Author / Origin:** Original procedural Three.js geometry authored inside this project.
- **License:** Project license (MIT).

## 4. Educational Text & Syllabus References
- **Curriculum Alignment:** NMC / NTA NEET-UG Biology Official Syllabus; NCERT Class 11 & Class 12 Biology topic structure.
- **External Anatomy Reference Links:** OpenStax *Anatomy and Physiology 2e* (CC BY 4.0) — linked via educational reference URLs without redistributing copyrighted textbooks.
- **Practice Questions:** Original authored NEET-pattern items in `src/modules/neet/syllabus.ts`; zero scraped copyrighted question banks.
