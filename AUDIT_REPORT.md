# AnatomyLab-React — Software & Curriculum Audit Report

**Date:** 2026-12-15  
**Repository:** `d:\coding\tution\AnatomyLab-React` (`anatomylab-3d` v0.2.0)  
**Audit Scope:** Functional, UI/UX, Technical, and NEET-UG Curriculum Alignment

---

## 1. Executive Summary

AnatomyLab-React is a fast, offline-capable React 19 + TypeScript + Three.js (`@react-three/fiber` / `drei`) 3D human anatomy explorer and study lab with both web and Windows desktop (`src-tauri`, `desktop/windows`) targets. Its core 3D human anatomy engine (236 Z-Anatomy meshes across 7 GLB files + 38 teaching organs + 45+ interactive Study Lab topics + CPU `SoftwareViewer` fallback) is solid, well-tested (32 Vitest unit tests), and offline-ready (7.4 MB static bundle).

However, to transform it into a **complete NEET-UG Biology preparation platform** for Classes 11 and 12, four major gaps must be addressed:
1. **Curriculum Scope Gap (Critical):** Existing content covers primarily Human Physiology and Human Reproduction (Units 5 and 6), with minimal or missing coverage of **Units 1–4** (Diversity, Plant Morphology/Anatomy, Cell Structure & Cycle, Plant Physiology) and **Units 7–10** (Genetics, Evolution, Human Health/Microbes, Biotechnology, Ecology).
2. **Information Architecture Gap (High):** The topbar currently exposes only 2 modes (`Body explorer` and `Study lab`) rather than a progressive student workflow (**Home → Learn → Explore → Practice → Revision → Progress**).
3. **NEET Assessment Engine Gap (High):** Existing quizzes only offer single-question checks per lesson and a flat mixed assessment without official NTA NEET-UG marking (`+4` correct, `-1` incorrect, `0` skipped), Assertion-Reason, Statement-based, or Match-the-following formats, or separate Learning vs Exam modes.
4. **Progress & Spaced Revision Gap (Medium):** `useStudy` tracks bookmarks, notes, lab completions, and boolean scores, but lacks chapter completion, wrong-answer notebook, test history, daily study goal, and weak-area recommendations.

---

## 2. Functional Audit

| Area | Current State | Findings & Gaps | Priority |
|---|---|---|---|
| **3D Atlas (`BodyExplorer.tsx`, `catalog.ts`)** | 236 Z-Anatomy meshes (`cardiovascular`, `integumentary`, `muscular`, `nervous`, `respiratory`, `skeletal`, `other`) + 38 `teaching-organs`. | Strong human anatomy coverage; recently separated `Heart` vs `Blood vessels` and `Brain` vs `Spinal cord & nerves`. Lacks Plant, Cell/Organelle, Microbiology, and Molecular Biology 3D/visual modules. | High |
| **Subpart Segmentation (`atlas-subparts.json`, `subparts.ts`)** | 157 indexed entries with triangle ranges or reference names; `AtlasStudyExplorer` highlights parent mesh for reference items. | Good hierarchical exploration for human organs; needs Class 11–12 Biology chapter linkages. | Medium |
| **Study Lab (`LabWorkspace.tsx`, `anatomy.ts`, `catalog.ts`)** | 45+ interactive 3D topics across `Anatomy`, `Physiology`, `Pathology`, `Pharmacology`, `Histology`, including NEET human diagrams (nephron, sarcomere, synapse, reflex arc, alveolus, Organ of Corti, ovarian follicle, seminiferous tubule, blastocyst). | Pharmacology (`ADME`, `kinetics`, `receptor`) is extra/supplementary beyond NEET-UG. Missing Plant/Cell/Genetics/Biotech visual labs. | High |
| **Search (`atlas-search.ts`, `AnatomyNavigation.tsx`)** | Searches 236 atlas parts, segmented subparts, and study references. | Does not search across NEET Units, Chapters, Topics, Key Terms, or Practice Questions. | High |
| **Assessments (`StudyTools.tsx`, `LabWorkspace.tsx`)** | 1 question per topic + linear mixed assessment without negative marking or question types. | Missing `+4 / -1 / 0` NTA NEET-UG scoring, timed Exam Mode, Assertion-Reason, Statement I/II, and Match-the-following formats. | High |
| **Data Persistence (`study.ts`)** | `zustand` `persist` (`anatomylab-study-v1`) storing `saved`, `notes`, `completed`, `scores`. | Missing `lastChapterId`, `completedChapters`, `wrongQuestions`, `masteredQuestions`, `dailyGoal`, and `testHistory`. | Medium |
| **Desktop & Offline (`build-offline.mjs`, `src-tauri`)** | Static offline bundle (19 files, 7.4 MB) + Tauri Windows packaging. | Must preserve offline-first static assets with zero runtime backend dependencies. | Critical |

---

## 3. UI/UX Audit

1. **Navigation & First-Time Onboarding:** Landing directly on an anatomical explorer without a **Home** dashboard forces first-time NEET students to guess where to start.
2. **Progressive Disclosure in Learning:** Lesson notes are flat prose blocks; NEET students benefit from structured Chapter views (**Concepts & Topics**, **NCERT High-Yield & Misconceptions**, **Key Terms**, **Quick Check**) presented in tabs rather than one long page.
3. **3D Viewport & Studio Layout:** Recently upgraded to a clean 2-column `.studio-split` with collapsible `Slice` (`SectionControls`) and `Full body` first view, eliminating earlier nested-scrollbar crowding.
4. **Accessibility:** Focus outlines, `aria-pressed`, `aria-live`, keyboard-accessible lists, and `SoftwareViewer` CPU fallback exist, plus `prefers-reduced-motion` checks. Need consistent `role="tablist"` / `aria-selected` across all new NEET tabs and text alternatives for 3D concepts.

---

## 4. Technical Audit

- **Stack:** React 19.1, TypeScript 5.9 (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns`), Vite 7.1, Three.js 0.179, `@react-three/fiber` 9.3, `@react-three/drei` 10.7, Zustand 5.0, Vitest 3.2.
- **Asset Budget (`public/models/`):**
  - `muscular.glb` (1,697 KB), `teaching-organs.glb` (1,055.2 KB), `skeletal.glb` (972.3 KB), `nervous.glb` (678.3 KB), `cardiovascular.glb` (514.7 KB), `integumentary.glb` (250.7 KB), `respiratory.glb` (229.5 KB), `other.glb` (132.5 KB). Total models ~5.5 MB; offline bundle 7.4 MB.
- **3D Performance:** `Canvas` uses `frameloop="demand"` (zero idle GPU usage), `dpr` capped at `1` (`efficient`) or `[1, 1.5]` (`detailed`), `MeshoptDecoder` compression, and `SoftwareViewer` fallback with `MeshoptSimplifier`.
- **Bundle Splitting:** `vite.config.ts` splits `three` (773.9 kB) and `three-react` (497.9 kB), and `LabWorkspace` is lazy-loaded. New NEET routes (`NeetHome`, `NeetLearn`, `NeetPractice`, `NeetRevision`, `NeetProgress`) should likewise be `React.lazy` loaded so startup remains instant.
- **Engineering Standards:** `npm run standards:check` reports 11/11 upstream standards healthy.

---

## 5. Priority Action Summary

1. **P0 — Official NEET-UG Syllabus Manifest & Matrix (`NEET_SYLLABUS_COVERAGE.md`, `src/modules/neet/syllabus.ts`):** Map all 10 official NMC/NTA Units and 32 chapters, clearly flagging the 6 removed NCERT chapters.
2. **P0 — 6-Section Information Architecture (`Home`, `Learn`, `Explore`, `Practice`, `Revision`, `Progress`):** Unify navigation in `App.tsx` while keeping 100% of existing 3D Atlas & Study Lab features intact inside **Explore**.
3. **P1 — NEET Practice Engine & Revision Store:** Implement `+4 / -1 / 0` marking, Learning vs Exam mode, Assertion-Reason / Statement / Match questions, wrong-answer notebook, and unit/chapter mastery analytics.
4. **P1/P2 — Visual Biology Models (Botany, Cell, Genetics, Biotech, Ecology):** Iteratively add dedicated interactive 3D/2D visualizers for Units 1–4 and 7–10 inside **Explore** and link them directly from **Learn**.
