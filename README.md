# AnatomyLab 3D
A browser-based human anatomy explorer for general learners, with 236 individually selectable atlas structures and 32 anatomy and physiology lessons covering joints, blood and body fluids, lymphatics, nerves, senses and cardiovascular physiology.

## Run
Node 20.19+ / npm:
```sh
npm ci
npm run dev
npm test
npm run build
npm run standards:check
```

## Engineering standards
Initialized the user's npm package **engineering-standards@0.2.1** in standard mode with core, frontend, testing, React and TypeScript profiles; generic, Cursor, Claude Code, and Copilot adapters. Read the living context at .engineering-standards/PROJECT_CONTEXT.md before implementing a new module. No server needed. Source files are reusable and strict-typed.

## Models and limitations
Authentic segmented, optimized atlas geometry is derived from Z-Anatomy and BodyParts3D, adapted by Astronaut Health Intelligence Platform under CC BY-SA 4.0. Source URLs, modifications and attribution are recorded in public/models/LICENSE.md and manifest.json. Body atlas models include skin, skeleton, musculature, cardiovascular, respiratory, nervous, and selected immune/sensory organs. Ear, nose, tongue, internal heart chambers, blood cells, lymph vessels, joint and nerve process diagrams are original *schematics*, not medically validated meshes. The atlas groups some structures; exact individual cranial nerve roots, pathology meshes, advanced dissection, exact articulation and computational physiology remain future work. The blood circulation path is directional, educational, not patient specific. Software fallback provides simplified 3D geometry interaction; WebGL provides a full renderer and animated blood-flow particles. Part names are accessible outside the viewport; hover or select to identify, highlight in context, and isolate using its bounds. The heart teaching model has open hollow chambers, valves, septum, papillary muscles and chordae; the cross-section control clips existing geometry, not missing anatomy. Efficient mode uses demand rendering, reduced pixel ratio and cached lower-polygon software models. Animations start only on request; detailed mode is optional. Lesson notes are summaries and require instructor review before formal teaching or publication. No medical advice. See source references in the app.

## Extend
Register lesson metadata, add model assets/diagram definitions, update the atlas catalog from the licensed mesh manifest, add a mesh route and targeted tests. Keep content and simulation data separate from rendering. 

## Two editions, one codebase

- **Online showcase:** the hosted Vite build, available in the browser. Use the Desktop app control to explicitly prepare the local offline cache and install from a supporting Chromium browser. Offline readiness is shown only after all built files have been cached.
- **Portable Windows edition:** run `npm run build`, then `python scripts/package-portable.py AnatomyLab_Offline_Windows.zip`. Extract the archive and run Start-AnatomyLab.cmd (Python 3.10+ and installed browser needed). The launcher binds only to 127.0.0.1; no cloud services, credentials, or pip dependencies.
- **Native Windows installer (Tauri 2):** `src-tauri/` embeds the same Vite build with no privileged shell or filesystem plugin. On Windows, install the Microsoft C++ Desktop Development Build Tools, Rust and WebView2 per https://v2.tauri.app/start/prerequisites/. Then run `npm ci`, `npm run typecheck`, `npm test`, and `npm run tauri:build` (lightweight NSIS `.exe` + `.msi` installers) or `npm run tauri:build:offline` (single-file offline NSIS `.exe` bundling the WebView2 offline runtime). Installers appear in `src-tauri/target/release/bundle/nsis/` and `src-tauri/target/release/bundle/msi/`. `npm run tauri:dev` starts desktop development. The GitHub Actions workflow builds on Windows automatically on tag pushes or manual dispatch. Native build and installer still need clean-PC runtime verification and production code signing before public release.
- Both editions inherit the same anatomy catalog, geometry and content modules; don't fork the UI or data. External reading links require internet; atlas and teaching materials are bundled.

## Learning workspace (December expansion)

Open **Study lab** to explore 17 original, simplified educational models in physiology, pathology, pharmacology and histology. Phase controls, labeled structure selection, healthy/altered comparisons, knowledge checks, 3D identification, mixed-topic assessment, flashcards, notes, bookmarks and progress are included. Study records remain on the device. The study guide searches curated content in the current topic and is not a generative AI. No backend or environment variables are required. The models are schematic and not clinically validated; the first-order decay and cardiac output calculators are illustrative, not dosing or diagnostic tools. References are linked in each topic.

Open **Focus view** to unmount the full-body renderer; choose **Exploded view** for radial separation of available segmented structures. Cross-sections and existing anatomy study are preserved. Exploded views do not represent normal anatomical position.

`vercel.json` sets the Vite framework preset and builds `dist`; import the Git project into Vercel. A Windows standard Tauri target is included; the lightweight browser-powered offline setup can also be built with Python 3 and GNU binutils on Linux/WSL: `npm run build && python3 desktop/windows/build.py`. Windows PowerShell 5.1 and a compatible browser are needed to run that setup and installed shell (no Python or Node required on the installed PC). This installer is unsigned and must be runtime-tested and signed before public release.
