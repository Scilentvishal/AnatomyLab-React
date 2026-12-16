# Scientific 3D Model Sources & Licensing Registry

Only repositories with verifiable scientific provenance and explicit permissive redistribution licenses may be used. Proprietary commercial anatomy apps must never be scraped or decompiled.

---

## 1. Approved Scientific Repositories

| Repository | Typical License | Commercial & Redistribution Terms | Notes & Suitability |
|---|---|---|---|
| **Z-Anatomy** ([github.com/Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy)) | **CC BY-SA 4.0** (some upstream inclusions CC BY 4.0) | Commercial use & redistribution **allowed**; modified/derived 3D assets must remain **CC BY-SA 4.0** with full attribution. | Current backbone of AnatomyLab (`public/models/*.glb`). Beware of non-commercial upstream exclusions (inner ear, Cowley kidney). |
| **BodyParts3D (DBCLS)** | **CC BY-SA** (2.1 Japan / 4.0) | Commercial use & redistribution **allowed** under ShareAlike + attribution to DBCLS. | Anatomical coordinate & organ mesh foundation behind Z-Anatomy. |
| **NIH 3D & Human Reference Atlas (HRA)** ([3d.nih.gov](https://3d.nih.gov/)) | **CC BY 4.0** / **Public Domain** (varies per entry) | Generally **allowed** when badge explicitly states CC BY or CC0; verify individual entry metadata before bundling. | Strong source for HRA organ models (kidney, lung, heart, placenta) and molecular PDB exports (DNA, hemoglobin, antibodies). |
| **Open Anatomy Project** ([openanatomy.org](https://www.openanatomy.org/)) | Open-access / CC BY (varies per atlas) | Check per-atlas license file prior to bundling. | Medical-imaging-derived segmented atlases (e.g., brain, head & neck, thorax). |
| **MorphoSource** ([morphosource.org](https://www.morphosource.org/)) | **Per-specimen** (CC0, CC BY, or **CC BY-NC**) | Must inspect each specimen's badge. **Reject** any asset marked `NC` (Non-Commercial) or `ND` (NoDerivatives). | Useful for skeletal/comparative zoology specimens when licensed CC BY or CC0. |

---

## 2. Mandatory Screening Rules Before Adding Any New Asset
1. Record exact download URL, retrieval date, author(s), and SPDX license identifier in `ASSET_LICENSES.md` and `MODEL_INVENTORY.json`.
2. Reject **all** `CC BY-NC`, `CC BY-NC-SA`, `CC BY-ND`, or "educational use only / non-commercial" assets.
3. Preserve original high-resolution source `.blend` / `.glb` files separately from Meshopt-compressed runtime `.glb` files.
