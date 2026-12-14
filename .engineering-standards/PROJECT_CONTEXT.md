# AnatomyLab — living architecture register
## Technology
React 19, strict TypeScript, Vite, Three.js, React Three Fiber, Drei, Zustand, Vitest. Shared web UI and offline desktop editions; no backend or database at this stage.
## Domain routing
- `src/modules/syllabus/lessons.ts`: registry of six educational subject modules, 32 lessons, model kinds, labels and educational content.
- `src/modules/cardiovascular/content.ts`: typed heart structures; `flow.ts`: circulation path and cardiac output.
- `src/core/atlas.ts`: atlas-mesh → module/lesson mapping; `atlas-centers.ts`: mesh coordinates sourced from asset manifest.
- `src/core/store.ts`: shared selection, camera focus, layers, and simulation controls.
- `src/components/Viewer.tsx`: reusable 3D canvas, lighting, camera controls, and error boundary.
- `src/features/BodyExplorer.tsx`: atlas GLB layers, mesh selection and focus; `SoftwareViewer.tsx`: CPU-rendered fallback for browsers without WebGL.
- `src/features/Schematic.tsx`: original teaching diagrams (procedural 3D), named selectable parts, per-part bounds and animation paths.
- `src/features/DetailPanel.tsx`: atlas/cutaway and structure, process, quiz tabs.
- `src/features/StudyTools.tsx`: lesson notes, quizzes, flow player and output calculation.
- `src/core/atlas.test.ts`: deterministic routing, content coverage and physiology tests.
- `src/core/catalog.ts` and `atlas-parts.json`: public anatomical-system grouping and searchable catalog of 236 actual atlas meshes, based on shipped asset metadata.
- `src/core/framing.ts`: bounding-box camera fitting for body selections, isolated anatomy and named schematic parts.
- `src/features/AnatomyNavigation.tsx`: body system and part navigation independent of instructional lesson structure.
- `src/core/catalog.test.ts`: catalog uniqueness, group coverage and framing checks.
- `src/core/geometry.ts`: shared hollow teaching geometry for heart chamber inspection in WebGL and software.
- `src/core/section.ts` and `src/features/SectionControls.tsx`: consistent cut-plane math and controls for atlas and teaching models.
- `src/components/Viewer.tsx`: demand-driven graphics; animated teaching modes explicitly invalidate while playing. Efficient default with lower pixel ratio; detailed mode opt-in.
- `src/features/SoftwareViewer.tsx`: cached mesh simplification, CPU-friendly projection/shading and frame scheduling; no idle draw loop.
- `scripts/build-offline.mjs`, `src/core/desktop.ts`, `src/features/DesktopAccess.tsx`: explicit offline setup, content-hashed static cache and supported browser installation.
- `src-tauri/`: native desktop packaging target with the same Vite output; manual Windows installer workflow.
- `desktop/portable/`, `scripts/package-portable.py`: portable offline export and loopback-only Python launcher, separate from the teaching UI.
- `src/core/picking.ts`: shared visible-geometry raycast and screen triangle picking; invisible or section-clipped surfaces cannot identify as hover targets, and transient hover is separate from selected anatomy.
## Conventions
Add lessons in the registry, add model kinds to the schematic registry or licensed GLB sources, and extend mesh routing without rewriting viewer logic. Use stable mesh names and typed interfaces; never confuse schematic models with validated anatomical geometry. Maintain source and license information with models. Use local storage only for non-sensitive lesson progress. Do not introduce backend/database standards until required. Validate with npm run build, npm test and npm run standards:check.
- `src/modules/syllabus/label-info.ts`: structure-specific functional explanations for all schematic lesson models. Software fallback projects original geometry, with the circulation indicator synchronized to the playback timeline.
- `scripts/build-subparts.mjs` recovers independent triangle ranges from source-atlas ordered geometry and validates laterality; curated ranges cover major fragmented models. `src/core/atlas-subparts.json` indexes ranges and bounds; unresolved names stay reference-only, and long-bone teaching zones are explicitly approximate. No new atlas downloads are needed.
- `src/core/subparts.ts`, `src/features/SegmentedAtlas.tsx` and `src/features/AtlasStudyExplorer.tsx`: shared selectable mesh segments, WebGL/software matching IDs, physical-frame slicing, independent visibility and selection.
- `src/features/StructurePicker.tsx` and `src/modules/syllabus/subpart-info.ts`: click-only anatomical checklist and study cards with source links and group-function qualifications.
