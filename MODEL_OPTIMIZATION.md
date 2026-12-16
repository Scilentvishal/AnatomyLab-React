# 3D Asset Optimization Pipeline & Low-End Hardware Guide

## 1. Runtime Format & Compression
- **Format:** Binary glTF 2.0 (`.glb`), one system file per anatomical domain so models lazy-load only when opened.
- **Geometry Compression:** `meshoptimizer` (`MeshoptDecoder` in WebGL and `MeshoptSimplifier` in CPU `SoftwareViewer` fallback), preserving anatomical landmarks and thin vessels (`>= 0.55 mm` radius).
- **Texture Policy:** Lightweight procedural `CanvasTexture` micro-bump maps (`128×128`, cached once globally) avoid shipping multi-megabyte bitmap textures while maintaining a `7.5 MB` total offline bundle. When bitmap PBR textures are added for new Blender/NIH 3D assets, compress with KTX2 / Basis Universal (`<= 1024×1024` High, `<= 512×512` Medium/Low).

## 2. Blender Authoring Workflow (For Future Custom/Replacement GLBs)
1. Import source dataset (Z-Anatomy / NIH 3D / HRA) into Blender.
2. Verify scale (`1 unit = 1 meter`), `Y`-up orientation, clean manifold topology, and consistent naming (`organ-subpart`).
3. Apply decimation conservatively (preserve valve cusps, sulci, processes, foramina).
4. Bake tangent-space normal & ambient occlusion maps where multi-part detail is simplified.
5. Export `.glb` with Meshopt compression; validate triangle counts and bounding boxes in `scripts/build-subparts.mjs` and `npm test`.

## 3. Low-End Hardware Quality Presets (`src/core/store.ts` & `Viewer.tsx`)
| Preset | DPR | Antialiasing | Bump Micro-Textures | Target Hardware |
|---|---|---|---|---|
| **Auto** | Detects `hardwareConcurrency <= 4` or `deviceMemory <= 4` → Low, else Medium | Auto | Auto | Zero-config default for student laptops |
| **Low** | `1.0` | Off | Off | Intel Core i3 / older i5, 4–8 GB RAM, integrated graphics |
| **Medium** | `1.0 – 1.25` | On | On | Standard laptops & modern integrated GPUs |
| **High** | `1.0 – 1.75` | On | On | Dedicated GPU / high-DPI displays |
| **CPU Fallback** | Adaptive canvas | Software shading | Off | Headless / WebGL-disabled environments (`SoftwareViewer.tsx`) |

All 3D viewports use `frameloop="demand"`, yielding **0% idle GPU usage** when the student is reading study notes.
