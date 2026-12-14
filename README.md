# AnatomyLab 3D
A browser-based human anatomy explorer for general learners, with 588 named atlas substructure segments and 32 anatomy and physiology lessons covering joints, blood and body fluids, lymphatics, nerves, senses and cardiovascular physiology.

## Run
Node 22.12+ (recommended; Node 20.19+ also supported by the Vite build) / npm:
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
Authentic segmented, optimized atlas geometry is derived from Z-Anatomy and BodyParts3D, adapted by Astronaut Health Intelligence Platform under CC BY-SA 4.0. Source URLs, modifications and attribution are recorded in public/models/LICENSE.md and manifest.json. Body atlas models include skin, skeleton, musculature, cardiovascular, respiratory, nervous, and selected immune/sensory organs. Ear, nose, tongue, internal heart chambers, blood cells, lymph vessels, joint and nerve process diagrams are original *schematics*, not medically validated meshes. The atlas groups some structures; exact individual cranial nerve roots, pathology meshes, advanced dissection, exact articulation and computational physiology remain future work. The blood circulation path is directional, educational, not patient specific. Software fallback provides simplified 3D geometry interaction; WebGL provides a full renderer and animated blood-flow particles. Part names are accessible outside the viewport; select by clicking the model or the structure list to identify, highlight in context, and isolate using its bounds. The heart teaching model has open hollow chambers, valves, septum, papillary muscles and chordae; the cross-section control clips existing geometry, not missing anatomy. Efficient mode uses demand rendering, reduced pixel ratio and cached lower-polygon software models. Animations start only on request; detailed mode is optional. Lesson notes are summaries and require instructor review before formal teaching or publication. No medical advice. See source references in the app.

## Extend
Register lesson metadata, add model assets/diagram definitions, update the atlas catalog from the licensed mesh manifest, add a mesh route and targeted tests. Keep content and simulation data separate from rendering. 

## Deploy to Vercel

The root includes `vercel.json`, which selects the Vite preset, runs `npm ci` and `npm run build`, and publishes `dist`. Push the extracted project to your Git repository and import it into Vercel; select the project root containing `package.json`. No API keys or environment variables are required. Run `npm test` and `npm run build` first.

For desktop integration, use the separate Windows source archive; both versions share the same app.
