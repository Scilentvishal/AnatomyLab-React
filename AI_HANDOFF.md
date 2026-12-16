# AI Handoff Document

**Last Updated:** 2026-12-15  
**Current Status:** Visual-Teaching-First Product Direction Implemented & Verified

## Completed Work
1. **Primary Navigation & Entry Screen (`src/App.tsx`, `src/features/teaching/ExploreBiology.tsx`):**
   - Replaced exam-dashboard entry with **Explore Biology** (6 visual biology categories, global scientific search across 3D Atlas + Interactive 3D Labs + Chapters, recently explored models, 1-click launch into 3D Human Body / Visual Lessons / Teaching Mode).
   - Main topbar: **Explore Biology** | **Human Anatomy** (with collapsible systems sidebar & `Present` button) | **Visual Lessons** | **Teaching Mode** | **Study Resources**.
2. **Guided Visual Lessons (`src/features/teaching/VisualLessons.tsx`):** 6 step-by-step interactive 3D teaching sequences with Play/Pause/Prev/Next/Restart and optional MCQ check.
3. **Classroom Teaching Mode (`src/features/teaching/TeachingMode.tsx`):** Fullscreen (`F`), hide UI panels (`H`), freehand drawing overlay (`A` / `C`), spotlight cursor, and `Normal / Large / XL` caption text sizes.
4. **Study Resources (`src/features/teaching/StudyResources.tsx`):** Houses `Syllabus & Notes`, `All 3D Lab Models`, `Practice MCQs` (`+4/-1/0`), `Revision & Flashcards`, and `Progress & Goals` without cluttering primary exploration.
5. **Tighter 3D Framing (`src/core/framing.ts`):** Updated default camera margin from `1.25` to `1.10`.

## Verification Results
- `npm test`: **9 test files passed (39 tests)**
- `npm run standards:check`: **11/11 upstream standards healthy**
- `npm run build` (`tsc --noEmit && vite build && node scripts/build-offline.mjs`): **passed (exit code 0)**, 2200 modules transformed, offline bundle 34 files (7.5 MB).

## Next Steps
1. Source/author CC BY / CC BY-SA 4.0 GLB assets for missing NEET biology models (Plant/Animal/Prokaryotic cells, Chloroplast, Mitochondrion, DNA, Flower/Anther/Ovule) and high-res Kidney/Inner Ear replacements.
2. Run Playwright browser visual & E2E verification across all 5 topbar workspaces and build the Windows desktop installer (`npm run desktop:build:offline`).
