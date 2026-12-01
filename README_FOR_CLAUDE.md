# NeuroSim 3D — Cranial Nerve, Ocular Motility, Cover-Uncover & HINTS Simulator

## Overview
A 100% offline, zero-build client-side 3D clinical simulator built with HTML, CSS, vanilla JavaScript, and locally vendored Three.js (`r128`) for mastering:
1. **The Cranial Nerve I–XII Exam & Bilateral Sandbox** — 23 syndromes with independent Right / Left / Bilateral toggles and an interactive **Zero-Spoiler Mystery Deficit Guess & Check** drill.
2. **Extraocular Muscle, Cover-Uncover & HINTS Vestibular Lab** — 12-muscle 3D orbital X-ray with trochlear pulley, **3D Spielmann Translucent Occluder** (`🥄 Occluder` & `⇄ Alt Cover` for tropias and **Skew Deviation**), **Full HINTS Exam** (`⚡ HIT R / HIT L` with 3D VOR lock vs. peripheral catch-up saccade & unidirectional vs. direction-changing gaze-evoked nystagmus), **Ocular Myasthenia Gravis** (sustained upgaze fatigability + Cogan lid twitch), **One-and-a-Half Syndrome**, and a **Patient-POV Subjective Diplopia Simulator**.
3. **CN II Visual Fields & Direct Ophthalmoscopy Scope** — Pop-up clinical scope rendering OD/OS Humphrey-style perimetry maps (central scotoma, enlarged blind spot, bitemporal hemianopia, homonymous hemianopia) and fundus optic discs (normal, Frisén Grade 3 papilledema, temporal pallor, diabetic retinopathy).
4. **Order, Interactive Bedside Flow & 18-Question Shuffled Board Quiz** — CN I–XII sequence builder, clickable 8-step bedside spatial demonstration, and Fisher-Yates randomized rapid-fire quiz.
5. **15 Blind Clinical Cases with 3-Part Grading** — Zero-spoiler objective exam logging, Step 1 CN/Pathway grading, Step 2 Diagnosis grading, and **Bedside Exam Thoroughness** scoring (tracking critical maneuvers performed vs. missed).

## File Structure
- `index.html` — Application shell, 3D HUD, CN II Scope modal, 9-gaze pad, Bielschowsky slider, and bedside/HINTS maneuver strip.
- `styles.css` — Dark clinical telemetry UI theme.
- `js/vendor/three.min.js` — Locally bundled Three.js `r128` (works offline over `file://` and `http://`).
- `js/data.js` — Clinical reference data (`CRANIAL_NERVES`, `EOM_MUSCLES`, `PATHOLOGY_PRESETS`, `SANDBOX_ITEMS`, `NERVE_DEFICITS`, `EXTRA_PATHWAYS`, `CLINICAL_CASES`, `RAPID_FIRE_QUESTIONS`, `BEDSIDE_FLOW`).
- `js/scene3d.js` — Procedural 3D patient rig, head-compensated gaze & VOR physics, 12-muscle X-ray rig, 3D ophthalmic occluder, 512 Hz tuning fork, in-place lip curve deformation, segmented dental arches, palate/uvula/tongue rig, and neck SCM/trapezius rig.
- `js/app.js` — UI controller, CN II perimetry/fundoscopy canvas renderers, zero-spoiler blind exam dispatcher, 3-part case grading, and keyboard shortcuts.
- `build-standalone.ps1` — UTF-8 bundler generating the single-file offline `NeuroSim3D-standalone.html`.
