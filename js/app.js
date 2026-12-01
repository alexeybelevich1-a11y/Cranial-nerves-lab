// Streamlined UI Controller for NeuroSim 3D — Clean Progressive Disclosure, Zero Button Clutter
(function () {
  const DATA = window.CN_DATA;

  const state = {
    mode: 'guided', // 'guided' | 'eyelab' | 'drills' | 'cases'
    selectedCN: 1,
    examTab: 'vision', // 'vision' | 'motility' | 'face' | 'ear' | 'bulbar'

    // Mode 1: Clean Single-Dropdown Pathology Selector + R/L Switch + Mystery Mode
    sandboxGroupKey: 'normal',
    sandboxSide: 'R',
    mysteryDeficit: null,
    mysteryRevealed: false,
    mysteryGuessGroup: DATA.SANDBOX_ITEMS[0].groupKey,
    mysteryGuessSide: 'right',
    mysteryFeedback: null,

    // Mode 2: Eye & HINTS Mastery Lab
    eyeLabPreset: 'normal',
    eyeLabBlindMystery: null,
    eyeLabMysteryRevealed: false,
    eyeLabGuessId: '',
    eyeLabFeedback: null,
    selectedMuscle: 'SO',

    // Mode 3: Drills & Shuffled Quiz
    drillTab: 'sequence',
    seqNextIndex: 0,
    seqMistakes: 0,
    seqBank: [],
    quizIndex: 0,
    quizOptionOrder: null,
    quizAnswered: null,
    quizScore: 0,

    // Mode 4: 15 Clinical Cases
    activeCaseIndex: 0,
    caseFindingsLog: [],
    casePerformedActions: new Set(),
    caseSelectedNerves: new Set(),
    caseSelectedDiagnosis: null,
    caseSubmitted: false,
    solvedCases: new Set(JSON.parse(localStorage.getItem('neurosim_solved_cases_v2') || localStorage.getItem('neurosim_solved_cases') || '[]'))
  };

  // DOM References
  const rightPanel = document.getElementById('rightPanel');
  const hudPupilR = document.getElementById('hudPupilR');
  const hudPupilL = document.getElementById('hudPupilL');
  const hudTiltChip = document.getElementById('hudTiltChip');
  const hudHeadTilt = document.getElementById('hudHeadTilt');
  const hudOccluderPill = document.getElementById('hudOccluderPill');
  const hudOccluderVal = document.getElementById('hudOccluderVal');
  const hudActiveCasePill = document.getElementById('hudActiveCasePill');
  const hudActiveStatus = document.getElementById('hudActiveStatus');
  const findingToast = document.getElementById('findingToast');
  const toastTitle = document.getElementById('toastTitle');
  const toastBody = document.getElementById('toastBody');
  const casesSolvedBadge = document.getElementById('casesSolvedBadge');
  const cn2ScopeModal = document.getElementById('cn2ScopeModal');

  let scene3d = null;
  let toastTimer = null;
  let upgazeHoldTimer = 0;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function isBlindExamActive() {
    if (state.mode === 'cases' && !state.caseSubmitted) return true;
    if (state.mode === 'guided' && state.mysteryDeficit && !state.mysteryRevealed) return true;
    if (state.mode === 'eyelab' && state.eyeLabBlindMystery && !state.eyeLabMysteryRevealed) return true;
    return false;
  }

  function showToast(title, body, sticky = false) {
    toastTitle.textContent = title;
    toastBody.textContent = body;
    findingToast.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    if (!sticky) {
      toastTimer = setTimeout(() => findingToast.classList.add('hidden'), 6500);
    }
  }

  function recordAction(actionKey) {
    if (state.mode === 'cases' && !state.caseSubmitted) {
      state.casePerformedActions.add(actionKey);
    }
  }

  function logCaseFinding(entry) {
    if (state.mode !== 'cases') return;
    if (!state.caseFindingsLog.includes(entry)) {
      state.caseFindingsLog.unshift(entry);
      const ul = document.getElementById('caseFindingsList');
      if (ul) {
        ul.innerHTML = state.caseFindingsLog.map((f) => `<li>${escapeHtml(f)}</li>`).join('');
      }
    }
  }

  function emitExamResult(title, objective, interpretation, logPrefix, sticky = false) {
    const blind = isBlindExamActive();
    const displayBody = (!blind && interpretation)
      ? `${objective}\n\n💡 ${interpretation}`
      : objective;
    showToast(title, displayBody, sticky);
    if (logPrefix) {
      logCaseFinding(`${logPrefix}: ${objective}`);
    }
  }

  function updateSolvedBadge() {
    casesSolvedBadge.textContent = `${state.solvedCases.size}/${DATA.CLINICAL_CASES.length}`;
  }

  function getActiveSandboxDeficit() {
    if (state.mysteryDeficit) return state.mysteryDeficit;
    if (state.sandboxGroupKey === 'normal') return null;
    const item = DATA.SANDBOX_ITEMS.find((i) => i.groupKey === state.sandboxGroupKey);
    if (!item) return null;
    const validSide = item.sides.includes(state.sandboxSide) ? state.sandboxSide : item.sides[0];
    const id = `${item.groupKey}_${validSide.toLowerCase()}`;
    return DATA.NERVE_DEFICITS.find((d) => d.id === id) || null;
  }

  function applySandboxDeficits() {
    const def = getActiveSandboxDeficit();
    const merged = def ? Object.assign({}, def.state) : {};
    scene3d.setPathology(merged);
    syncHudButtons();
  }

  // === INITIALIZE 3D ENGINE ===
  function init3D() {
    const container = document.getElementById('scene3dContainer');
    if (typeof window.THREE === 'undefined' || typeof window.HUMAN_HEAD_ASSET === 'undefined') {
      container.innerHTML = '<div style="padding:28px;color:#fda4af;font-size:14px;">Unable to initialize 3D patient engine.</div>';
      return;
    }
    scene3d = new window.CNScene3D(container, onTelemetry);
  }

  function onTelemetry(t) {
    hudPupilR.textContent = t.pupilRightMm.toFixed(1);
    hudPupilL.textContent = t.pupilLeftMm.toFixed(1);

    const deg = Math.round(t.headTiltDeg);
    if (Math.abs(deg) <= 1) {
      hudTiltChip.style.display = 'none';
    } else {
      hudTiltChip.style.display = 'flex';
      hudHeadTilt.textContent = deg > 0 ? `Tilt ${deg}° R` : `Tilt ${Math.abs(deg)}° L`;
    }

    if (t.occludedSide) {
      hudOccluderPill.style.display = 'flex';
      hudOccluderVal.textContent = t.altCoverActive
        ? `Alt Cover (${t.occludedSide === 'right' ? 'OD' : 'OS'})`
        : `${t.occludedSide === 'right' ? 'OD' : 'OS'} Covered`;
    } else {
      hudOccluderPill.style.display = 'none';
    }

    if (state.mode === 'cases' && !state.caseSubmitted) {
      if (Math.abs(t.gaze.x) > 0.45 || Math.abs(t.gaze.y) > 0.45) recordAction('h_test');
      if (t.penlightSide) recordAction('penlight');
      if (t.occludedSide) recordAction('cover_test');
      if (t.gaze.y > 0.65) {
        upgazeHoldTimer += 0.065;
        if (upgazeHoldTimer > 2.0) recordAction('sustained_upgaze');
      } else {
        upgazeHoldTimer = 0;
      }
    }

    syncCamButtons(t.camPreset);
    if (scene3d && scene3d.activeCamPreset === 'mouth') {
      document.getElementById('btnDockSayAhh')?.classList.toggle('active', scene3d.maneuver.sayAhh > 0.5);
      document.getElementById('btnDockTongue')?.classList.toggle('active', scene3d.maneuver.tongueOut > 0.5);
    }

    if (state.mode === 'eyelab') {
      updateEyeLabTelemetry(t);
    }
  }

  // === CN II POP-UP VISUAL FIELDS & DIRECT OPHTHALMOSCOPY RENDERER ===
  function resolveCN2State(p) {
    const acR = p.acuityRight || (p.acuity && p.acuity.right) || '20/20';
    const acL = p.acuityLeft || (p.acuity && p.acuity.left) || p.leftAcuity || '20/20';
    const colR = p.colorRight || '14/14 Ishihara';
    const colL = p.colorLeft || (p.leftRAPD ? '2/14 Ishihara (red desaturation)' : '14/14 Ishihara');

    let vfOD = p.fieldRight || 'normal';
    let vfOS = p.fieldLeft || (p.leftFieldDefect === 'central_scotoma' ? 'central_scotoma' : 'normal');
    if (p.visualFieldType === 'bitemporal') {
      vfOD = 'temporal_hemianopia'; vfOS = 'temporal_hemianopia';
    } else if (p.visualFieldType === 'right_homonymous') {
      vfOD = 'temporal_hemianopia'; vfOS = 'nasal_hemianopia';
    } else if (p.visualFieldType === 'left_homonymous') {
      vfOD = 'nasal_hemianopia'; vfOS = 'temporal_hemianopia';
    } else if (p.visualFieldType === 'enlarged_blind_spot') {
      vfOD = 'enlarged_blind_spot'; vfOS = 'enlarged_blind_spot';
    }

    const fnOD = p.fundusRight || 'normal';
    const fnOS = p.fundusLeft || 'normal';

    const vfLabels = {
      normal: 'Full Field',
      central_scotoma: 'Central Scotoma',
      enlarged_blind_spot: 'Enlarged Blind Spot',
      temporal_hemianopia: 'Temporal Hemianopia',
      nasal_hemianopia: 'Nasal Hemianopia'
    };
    const fnLabels = {
      normal: 'Sharp Pink Disc',
      retrobulbar_normal: 'Normal Disc',
      papilledema: 'Grade 3 Papilledema',
      temporal_pallor: 'Temporal Pallor',
      optic_atrophy: 'Pale Atrophic Disc',
      diabetic: 'NPDR Hemorrhages'
    };

    let interp = 'Normal Snellen acuity, full visual fields, and sharp pink optic discs.';
    if (p.visualFieldType === 'bitemporal') interp = 'Bitemporal Hemianopia + temporal disc pallor -> Optic Chiasm compression.';
    else if (p.visualFieldType === 'right_homonymous') interp = 'Right Homonymous Hemianopia -> Left retrochiasmal lesion.';
    else if (p.visualFieldType === 'left_homonymous') interp = 'Left Homonymous Hemianopia -> Right retrochiasmal lesion.';
    else if (fnOD === 'papilledema' || fnOS === 'papilledema') interp = 'Bilateral Papilledema + enlarged blind spots -> Elevated Intracranial Pressure!';
    else if (vfOS === 'central_scotoma' || vfOD === 'central_scotoma') {
      const s = vfOS === 'central_scotoma' ? 'Left (OS)' : 'Right (OD)';
      interp = `Monocular ${s} central scotoma + red desaturation -> ${s} Optic Neuropathy / Neuritis.`;
    }

    return {
      acR, acL, colR, colL, vfOD, vfOS, fnOD, fnOS,
      vfLabelOD: vfLabels[vfOD] || vfOD, vfLabelOS: vfLabels[vfOS] || vfOS,
      fnLabelOD: fnLabels[fnOD] || fnOD, fnLabelOS: fnLabels[fnOS] || fnOS,
      interp
    };
  }

  function drawPerimetryCanvas(canvasId, side, defectType) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height, cx = W / 2, cy = H / 2, R = 74;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#050912';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();

    const bgGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, R);
    bgGrad.addColorStop(0, '#f1f5f9'); bgGrad.addColorStop(0.75, '#cbd5e1'); bgGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    for (let x = cx - R; x <= cx + R; x += 12) {
      for (let y = cy - R; y <= cy + R; y += 12) ctx.fillRect(x - 1, y - 1, 2, 2);
    }

    const tempSign = side === 'OD' ? 1 : -1;
    const bsX = cx + tempSign * 27, bsY = cy + 4;
    const bsRadius = defectType === 'enlarged_blind_spot' ? 19 : 7.5;
    const bsGrad = ctx.createRadialGradient(bsX, bsY, bsRadius * 0.4, bsX, bsY, bsRadius);
    bsGrad.addColorStop(0, '#090d16'); bsGrad.addColorStop(0.75, '#1e293b'); bsGrad.addColorStop(1, 'rgba(30,41,59,0)');
    ctx.fillStyle = bsGrad;
    ctx.beginPath(); ctx.arc(bsX, bsY, bsRadius, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#090d16';
    if (defectType === 'central_scotoma') {
      const scGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 30);
      scGrad.addColorStop(0, '#05070c'); scGrad.addColorStop(0.75, '#0f172a'); scGrad.addColorStop(1, 'rgba(15,23,42,0)');
      ctx.fillStyle = scGrad;
      ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.fill();
    } else if (defectType === 'temporal_hemianopia') {
      if (tempSign > 0) ctx.fillRect(cx, cy - R, R, R * 2);
      else ctx.fillRect(cx - R, cy - R, R, R * 2);
    } else if (defectType === 'nasal_hemianopia') {
      if (tempSign > 0) ctx.fillRect(cx - R, cy - R, R, R * 2);
      else ctx.fillRect(cx, cy - R, R, R * 2);
    }

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#334c75'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#64748b'; ctx.font = 'bold 9px sans-serif';
    ctx.fillText(side === 'OD' ? 'N' : 'T', 6, cy - 3);
    ctx.fillText(side === 'OD' ? 'T' : 'N', W - 13, cy - 3);
  }

  function drawFundusCanvas(canvasId, side, fundusType) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height, cx = W / 2, cy = H / 2, R = 74;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#050912'; ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();

    const nasalSign = side === 'OD' ? 1 : -1;
    const discX = cx + nasalSign * 22, discY = cy - 2;
    const macX = cx - nasalSign * 20, macY = cy + 3;

    const retGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, R);
    retGrad.addColorStop(0, '#c2412d'); retGrad.addColorStop(0.72, '#9a2c20'); retGrad.addColorStop(1, '#4c110d');
    ctx.fillStyle = retGrad; ctx.fillRect(0, 0, W, H);

    const macGrad = ctx.createRadialGradient(macX, macY, 2, macX, macY, 18);
    macGrad.addColorStop(0, 'rgba(92, 18, 16, 0.72)'); macGrad.addColorStop(1, 'rgba(92, 18, 16, 0)');
    ctx.fillStyle = macGrad; ctx.beginPath(); ctx.arc(macX, macY, 18, 0, Math.PI * 2); ctx.fill();

    const isEdema = fundusType === 'papilledema';
    const arcades = [
      [discX, discY, cx - nasalSign * 8, cy - 34, cx - nasalSign * 46, cy - 24],
      [discX, discY, cx - nasalSign * 8, cy + 34, cx - nasalSign * 46, cy + 26],
      [discX, discY, discX + nasalSign * 22, cy - 26, discX + nasalSign * 42, cy - 38],
      [discX, discY, discX + nasalSign * 22, cy + 26, discX + nasalSign * 42, cy + 38]
    ];
    arcades.forEach((pts) => {
      ctx.strokeStyle = '#6b0f1a'; ctx.lineWidth = isEdema ? 3.1 : 2.0;
      ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); ctx.quadraticCurveTo(pts[2], pts[3] + (isEdema ? 5 : 0), pts[4], pts[5]); ctx.stroke();
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.15;
      ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); ctx.quadraticCurveTo(pts[2] + 2, pts[3] - 2, pts[4], pts[5] - 3); ctx.stroke();
    });

    if (isEdema) {
      const halo = ctx.createRadialGradient(discX, discY, 6, discX, discY, 27);
      halo.addColorStop(0, '#fca5a5'); halo.addColorStop(0.45, '#f87171'); halo.addColorStop(0.78, 'rgba(239, 68, 68, 0.55)'); halo.addColorStop(1, 'rgba(185, 28, 28, 0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(discX, discY, 27, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 2.2;
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2 + 0.3;
        ctx.beginPath(); ctx.moveTo(discX + Math.cos(ang) * 14, discY + Math.sin(ang) * 14);
        ctx.lineTo(discX + Math.cos(ang) * 23, discY + Math.sin(ang) * 23); ctx.stroke();
      }
    } else {
      ctx.fillStyle = fundusType === 'optic_atrophy' ? '#f8fafc' : '#fed7aa';
      ctx.beginPath(); ctx.ellipse(discX, discY, 13.5, 15.5, 0, 0, Math.PI * 2); ctx.fill();
      if (fundusType === 'temporal_pallor') {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        const startA = nasalSign > 0 ? Math.PI * 0.55 : -Math.PI * 0.45;
        ctx.moveTo(discX, discY); ctx.arc(discX, discY, 14, startA, startA + Math.PI * 0.9); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(124, 45, 18, 0.55)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(discX, discY, 13.5, 15.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.arc(discX, discY, 5.2, 0, Math.PI * 2); ctx.fill();
    }

    if (fundusType === 'diabetic') {
      ctx.fillStyle = '#7f1d1d';
      [[-14, -18], [-28, 12], [4, 24], [-8, 16], [-32, -8]].forEach(([dx, dy]) => {
        ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 2.4, 0, Math.PI * 2); ctx.fill();
      });
    }
    ctx.restore();
    ctx.strokeStyle = '#334c75'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  }

  function openCN2ScopeModal() {
    const p = scene3d.pathology || {};
    const info = resolveCN2State(p);
    const blind = isBlindExamActive();

    document.getElementById('cn2MetricsBar').innerHTML = `
      <div class="scope-metric-pill"><strong style="color:var(--cyan);">OD:</strong> Acuity <b>${escapeHtml(info.acR)}</b> · ${escapeHtml(info.colR)}</div>
      <div class="scope-metric-pill"><strong style="color:var(--rose);">OS:</strong> Acuity <b>${escapeHtml(info.acL)}</b> · ${escapeHtml(info.colL)}</div>
    `;
    document.getElementById('vfLabelOD').textContent = blind ? 'Inspect' : info.vfLabelOD;
    document.getElementById('vfLabelOS').textContent = blind ? 'Inspect' : info.vfLabelOS;
    document.getElementById('fundusLabelOD').textContent = blind ? 'Inspect' : info.fnLabelOD;
    document.getElementById('fundusLabelOS').textContent = blind ? 'Inspect' : info.fnLabelOS;

    drawPerimetryCanvas('vfCanvasOD', 'OD', info.vfOD);
    drawPerimetryCanvas('vfCanvasOS', 'OS', info.vfOS);
    drawFundusCanvas('fundusCanvasOD', 'OD', info.fnOD);
    drawFundusCanvas('fundusCanvasOS', 'OS', info.fnOS);

    document.getElementById('cn2ScopeInterpretation').textContent = blind
      ? 'Blind Exam Active: Interpret the visual field patterns and optic disc margins above!'
      : `Clinical Interpretation: ${info.interp}`;

    cn2ScopeModal.classList.remove('hidden');
    recordAction('fields');
    logCaseFinding(`CN II Scope: Acuity OD ${info.acR}/OS ${info.acL}; Fields OD ${info.vfLabelOD}, OS ${info.vfLabelOS}; Fundus OD ${info.fnLabelOD}, OS ${info.fnLabelOS}`);
  }

  // === BEDSIDE MANEUVER DISPATCHER ===
  function performManeuver(type) {
    const p = scene3d.pathology || {};
    scene3d.setShowDermatomes(false);

    if (type === 'smell') {
      recordAction('smell');
      scene3d.triggerManeuver('smell');
      const r = p.rightAnosmia ? 'Unable to detect coffee odorant (head shake / perplexed brow)' : ((p.smell && p.smell.right) || 'Identifies coffee normally on deep inhalation');
      const l = p.leftAnosmia ? 'Unable to detect coffee odorant (head shake / perplexed brow)' : ((p.smell && p.smell.left) || 'Identifies coffee normally on deep inhalation');
      emitExamResult('CN I — Olfaction', `Right nostril: ${r}\nLeft nostril: ${l}`, (p.rightAnosmia || p.leftAnosmia) ? 'Unilateral anosmia localizes to ipsilateral CN I / olfactory bulb.' : 'Intact CN I.', 'CN I Smell');
      return;
    }

    if (type === 'fields') { openCN2ScopeModal(); return; }

    if (type === 'extinction') {
      recordAction('fields');
      scene3d.setCameraPreset('front');
      let obj = 'Unilateral right and left finger-wiggle detected briskly; bilateral simultaneous stimulation accurately perceived on BOTH sides.';
      let interp = 'No visual extinction or hemispatial neglect.';
      if (p.rightParietalNeglect) {
        obj = 'Detects isolated left OR right finger wiggle individually, but on BILATERAL SIMULTANEOUS stimulation reports ONLY the RIGHT side (extinguishes left)!';
        interp = 'Left Visual Extinction / Hemispatial Neglect -> Right Parietal Lobe lesion (primary CN II/V1 pathways intact).';
      } else if (p.leftParietalNeglect) {
        obj = 'Detects isolated left OR right finger wiggle individually, but on BILATERAL SIMULTANEOUS stimulation reports ONLY the LEFT side (extinguishes right)!';
        interp = 'Right Visual Extinction / Hemispatial Neglect -> Left Parietal Lobe lesion.';
      } else if (p.visualFieldType === 'left_homonymous') {
        obj = 'Fails to detect left hemifield finger wiggle even on ISOLATED unilateral testing (absolute field cut, not mere extinction).';
        interp = 'Left Homonymous Hemianopia (retrochiasmal visual pathway lesion rather than pure parietal extinction).';
      } else if (p.visualFieldType === 'right_homonymous') {
        obj = 'Fails to detect right hemifield finger wiggle even on ISOLATED unilateral testing (absolute field cut, not mere extinction).';
        interp = 'Right Homonymous Hemianopia (retrochiasmal visual pathway lesion).';
      }
      emitExamResult('Bilateral Simultaneous Extinction', obj, interp, 'Visual Extinction', true);
      return;
    }

    if (type === 'v_sensory') {
      recordAction('v_sensory');
      scene3d.setCameraPreset('front');
      scene3d.setShowDermatomes(true);
      let obj = 'Symmetric light touch & pinprick across V1, V2, and V3 bilaterally.';
      let interp = 'Intact bilateral trigeminal sensory divisions.';
      if (p.rightCN5_sensory) { obj = 'Reduced touch & pinprick over RIGHT forehead (V1) and cheek (V2); left normal.'; interp = 'Right CN V sensory impairment.'; }
      else if (p.leftCN5_sensory) { obj = 'Reduced touch & pinprick over LEFT forehead (V1) and cheek (V2); right normal.'; interp = 'Left CN V sensory impairment.'; }
      emitExamResult('CN V — Facial Sensation', obj, interp, 'CN V Sensation');
      return;
    }

    if (type === 'corneal_right' || type === 'corneal_left') {
      recordAction('corneal');
      scene3d.triggerManeuver(type);
      const isRight = type === 'corneal_right';
      const sideLabel = isRight ? 'RIGHT (OD)' : 'LEFT (OS)';
      const affIntact = isRight ? !p.rightCN5_sensory : !p.leftCN5_sensory;
      const effR = !p.rightCN7_LMN, effL = !p.leftCN7_LMN;
      let obj = '', interp = '';
      if (!affIntact) {
        obj = `Touching ${sideLabel} cornea: NO right blink AND NO left blink.`;
        interp = `Absent direct + consensual blink -> ${isRight ? 'Right' : 'Left'} CN V1 afferent loss.`;
      } else if (!effR && effL) {
        obj = `Touching ${sideLabel} cornea: Right eye fails to blink; LEFT eye blinks briskly.`;
        interp = 'Intact left blink proves V1 afferent works; absent right blink -> Right CN VII efferent palsy.';
      } else if (effR && !effL) {
        obj = `Touching ${sideLabel} cornea: Left eye fails to blink; RIGHT eye blinks briskly.`;
        interp = 'Intact right blink proves V1 afferent works; absent left blink -> Left CN VII efferent palsy.';
      } else {
        obj = `Touching ${sideLabel} cornea: Brisk bilateral direct & consensual blink.`;
        interp = 'Intact CN V1 afferent + bilateral CN VII efferent.';
      }
      emitExamResult(`Corneal Reflex (${sideLabel})`, obj, interp, `Corneal (${isRight ? 'R' : 'L'})`);
      return;
    }

    if (type === 'jaw_open') {
      recordAction('jaw_open');
      scene3d.triggerManeuver('jaw_open');
      let obj = 'Mandible opens straight midline; symmetric pterygoid excursion.';
      let interp = 'Intact bilateral CN V3 motor.';
      if (p.rightCN5_motor) { obj = 'Mandible deviates to the RIGHT on opening.'; interp = 'Jaw deviates TOWARD weak Right CN V3 lateral pterygoid.'; }
      else if (p.leftCN5_motor) { obj = 'Mandible deviates to the LEFT on opening.'; interp = 'Jaw deviates TOWARD weak Left CN V3 lateral pterygoid.'; }
      emitExamResult('CN V3 — Jaw Opening', obj, interp, 'Jaw Opening');
      return;
    }

    if (type === 'jaw_clench') {
      recordAction('jaw_open');
      scene3d.triggerManeuver('jaw_clench');
      let obj = 'Symmetric, firm bilateral masseter and temporalis contraction on jaw clench.';
      let interp = 'Intact bilateral CN V3 motor (muscles of mastication).';
      if (p.rightCN5_motor) { obj = 'Markedly reduced RIGHT masseter & temporalis bulk/contraction on clench; left contracts firmly.'; interp = 'Right CN V3 motor denervation.'; }
      else if (p.leftCN5_motor) { obj = 'Markedly reduced LEFT masseter & temporalis bulk/contraction on clench; right contracts firmly.'; interp = 'Left CN V3 motor denervation.'; }
      emitExamResult('CN V3 — Jaw Clench (Masseter)', obj, interp, 'Jaw Clench');
      return;
    }

    if (type === 'jaw_jerk') {
      recordAction('jaw_open');
      scene3d.triggerManeuver('jaw_jerk');
      let obj = 'Tapping relaxed chin with reflex hammer: trace / absent mandibular closure.';
      let interp = 'Normal jaw jerk reflex (no supranuclear corticobulbar release).';
      if (p.hyperactiveJawJerk) {
        obj = 'Tapping relaxed chin with reflex hammer: BRISK, hyperactive upward mandibular snap!';
        interp = 'Hyperactive Jaw Jerk -> Bilateral UMN corticobulbar lesion above the mid-pons (e.g., pseudobulbar palsy / ALS).';
      }
      emitExamResult('CN V3 — Jaw Jerk Reflex', obj, interp, 'Jaw Jerk', !!p.hyperactiveJawJerk);
      return;
    }

    if (type === 'raise_brows') {
      recordAction('raise_brows');
      scene3d.triggerManeuver('raise_brows');
      let obj = 'Both eyebrows elevate high with symmetric forehead wrinkling.';
      let interp = 'Intact bilateral frontalis (forehead sparing in lower droop = central UMN lesion!).';
      if (p.rightCN7_LMN) { obj = 'RIGHT forehead remains flat/smooth; left eyebrow elevates normally.'; interp = 'Upper face involved -> Right LMN CN VII palsy.'; }
      else if (p.leftCN7_LMN) { obj = 'LEFT forehead remains flat/smooth; right eyebrow elevates normally.'; interp = 'Upper face involved -> Left LMN CN VII palsy.'; }
      else if (p.rightCN7_UMN || p.leftCN7_UMN) { obj = 'Both eyebrows elevate symmetrically with equal forehead wrinkling!'; interp = 'FOREHEAD SPARING -> Central UMN stroke!'; }
      else if (p.rightCN7_mild || p.leftCN7_mild) {
        const s = p.rightCN7_mild ? 'right' : 'left';
        obj = `Mildly reduced ${s} eyebrow lift and shallower ${s} forehead creases.`;
        interp = `Mild ${s} LMN CN VII weakness.`;
      }
      emitExamResult('CN VII — Forehead / Eyebrow Raise', obj, interp, 'Forehead Raise');
      return;
    }

    if (type === 'close_eyes') {
      recordAction('close_eyes');
      scene3d.triggerManeuver('close_eyes');
      let obj = 'Both eyes squeeze tightly shut against resistance.';
      let interp = 'Intact bilateral orbicularis oculi.';
      if (p.rightCN7_LMN) { obj = 'RIGHT eye fails to close completely (lagophthalmos) with visible upward eyeball rotation (Bell\'s phenomenon); left closes tightly.'; interp = 'Right LMN CN VII orbicularis oculi paralysis.'; }
      else if (p.leftCN7_LMN) { obj = 'LEFT eye fails to close completely (lagophthalmos) with visible upward eyeball rotation (Bell\'s phenomenon); right closes tightly.'; interp = 'Left LMN CN VII orbicularis oculi paralysis.'; }
      else if (p.rightCN7_mild || p.leftCN7_mild) {
        const s = p.rightCN7_mild ? 'right' : 'left';
        obj = `Slightly weaker ${s} eyelid burial against resistance.`;
        interp = `Mild ${s} orbicularis weakness.`;
      } else if (p.myastheniaGravis) {
        obj = 'Lids close initially, then fatigue and peek slightly after 3 seconds against resistance.';
        interp = 'Myasthenic "peek sign" of fatigable orbicularis oculi.';
      }
      emitExamResult('CN VII — Eye Closure', obj, interp, 'Eye Closure');
      return;
    }

    if (type === 'puff_cheeks') {
      recordAction('smile_test');
      scene3d.triggerManeuver('puff_cheeks');
      let obj = 'Symmetric bilateral buccinator inflation with tight lip seal and no air leak.';
      let interp = 'Intact bilateral orbicularis oris & buccinator (CN VII).';
      if (p.rightCN7_LMN || p.rightCN7_UMN) {
        obj = 'Air escapes from the weak RIGHT oral commissure; right cheek fails to sustain pressure.';
        interp = 'Right lower facial / buccinator weakness (CN VII).';
      } else if (p.leftCN7_LMN || p.leftCN7_UMN) {
        obj = 'Air escapes from the weak LEFT oral commissure; left cheek fails to sustain pressure.';
        interp = 'Left lower facial / buccinator weakness (CN VII).';
      }
      emitExamResult('CN VII — Puff Cheeks (Buccinator)', obj, interp, 'Puff Cheeks');
      return;
    }

    if (type === 'smile_test') {
      recordAction('smile_test');
      scene3d.triggerManeuver('smile_test');
      let obj = 'Symmetric smile bilaterally.';
      let interp = 'Intact lower facial expression.';
      if (p.rightCN7_LMN || p.rightCN7_UMN) {
        obj = 'Marked RIGHT mouth corner droop; smile pulls toward the left.';
        interp = 'Right lower facial paresis — compare with Forehead Raise for UMN vs LMN!';
      } else if (p.leftCN7_LMN || p.leftCN7_UMN) {
        obj = 'Marked LEFT mouth corner droop; smile pulls toward the right.';
        interp = 'Left lower facial paresis — compare with Forehead Raise for UMN vs LMN!';
      } else if (p.rightCN7_mild || p.leftCN7_mild) {
        const s = p.rightCN7_mild ? 'right' : 'left';
        obj = `Subtle ${s} lower facial asymmetry on smile.`;
        interp = `Mild ${s} CN VII weakness.`;
      }
      emitExamResult('CN VII — Smile', obj, interp, 'Smile');
      return;
    }

    if (type === 'weber_rinne') {
      recordAction('weber_rinne');
      scene3d.triggerTuningFork();
      let h = p.hearing;
      let interp = 'Symmetric hearing with midline Weber and normal Rinne (AC > BC).';
      if (!h) {
        if (p.rightCN8_SNHL) {
          h = { right: 'Markedly reduced', left: 'Normal', weber: 'Lateralizes to LEFT ear', rinneR: 'AC > BC (reduced)', rinneL: 'AC > BC' };
          interp = 'Right SNHL: Weber lateralizes AWAY to normal left ear.';
        } else if (p.leftCN8_SNHL) {
          h = { right: 'Normal', left: 'Markedly reduced', weber: 'Lateralizes to RIGHT ear', rinneR: 'AC > BC', rinneL: 'AC > BC (reduced)' };
          interp = 'Left SNHL: Weber lateralizes AWAY to normal right ear.';
        } else if (p.rightCN8_CHL) {
          h = { right: 'Muffled', left: 'Normal', weber: 'Lateralizes to RIGHT ear', rinneR: 'BC > AC (Negative!)', rinneL: 'AC > BC' };
          interp = 'Right Conductive HL: Weber goes TOWARD right ear, Rinne negative (BC > AC).';
        } else if (p.leftCN8_CHL) {
          h = { right: 'Normal', left: 'Muffled', weber: 'Lateralizes to LEFT ear', rinneR: 'AC > BC', rinneL: 'BC > AC (Negative!)' };
          interp = 'Left Conductive HL: Weber goes TOWARD left ear, Rinne negative (BC > AC).';
        } else {
          h = { right: 'Normal', left: 'Normal', weber: 'Midline', rinneR: 'AC > BC', rinneL: 'AC > BC' };
        }
      }
      emitExamResult('CN VIII — 512 Hz Weber & Rinne', `Rub: R ${h.right} | L ${h.left}\nWeber: ${h.weber}\nRinne: R ${h.rinneR} | L ${h.rinneL}`, interp, 'Weber/Rinne', true);
      return;
    }

    if (type === 'hit_right' || type === 'hit_left') {
      recordAction('head_impulse');
      const side = type === 'hit_right' ? 'right' : 'left';
      const broken = scene3d.triggerHeadImpulse(side);
      const dir = side === 'right' ? 'RIGHT' : 'LEFT';
      const opp = side === 'right' ? 'LEFT' : 'RIGHT';
      const obj = broken
        ? `Rapid ${dir} thrust: Eyes drag ${dir.toLowerCase()}ward with head, then snap back via a ${opp} catch-up saccade!`
        : `Rapid ${dir} thrust: Eyes stay locked smoothly on examiner's nose (no catch-up saccade).`;
      const interp = broken
        ? `ABNORMAL / POSITIVE ${dir} HIT -> ${side === 'right' ? 'Right' : 'Left'} peripheral vestibular neuritis.`
        : ((p.centralNystagmus || p.rightSkew || p.leftSkew) ? 'NORMAL HIT in acute vertigo = Central HINTS "INFARCT" red flag!' : 'Intact VOR.');
      emitExamResult(`Head Impulse (${dir})`, obj, interp, `HIT ${dir}`, true);
      return;
    }

    if (type === 'dix_right' || type === 'dix_left') {
      recordAction('head_impulse');
      scene3d.triggerManeuver(type);
      const side = type === 'dix_right' ? 'right' : 'left';
      const dir = side === 'right' ? 'RIGHT' : 'LEFT';
      const positive = (side === 'right' && p.rightBPPV) || (side === 'left' && p.leftBPPV);
      const obj = positive
        ? `Head-hanging ${dir} Dix-Hallpike: ~1.6s latency followed by crescendo-decrescendo UPBEATING-TORSIONAL nystagmus and transient vertigo!`
        : `Head-hanging ${dir} Dix-Hallpike: No provoked positional nystagmus or vertigo.`;
      const interp = positive
        ? `POSITIVE ${dir} Dix-Hallpike -> ${side === 'right' ? 'Right' : 'Left'} Posterior Semicircular Canal BPPV (treat with Epley maneuver).`
        : `Negative ${dir} Dix-Hallpike.`;
      emitExamResult(`Dix-Hallpike (${dir})`, obj, interp, `Dix-Hallpike ${dir}`, positive);
      return;
    }

    if (type === 'say_ahh') {
      recordAction('say_ahh');
      scene3d.triggerManeuver('say_ahh');
      let obj = 'Both palatal arches rise symmetrically; uvula stays midline.';
      let interp = 'Intact CN IX & X.';
      if (p.rightCN9_10) { obj = 'RIGHT palatal arch droops (curtain sign); UVULA DEVIATES TO THE LEFT; hoarse voice.'; interp = 'Uvula pulls AWAY from Right CN X lesion!'; }
      else if (p.leftCN9_10) { obj = 'LEFT palatal arch droops (curtain sign); UVULA DEVIATES TO THE RIGHT; hoarse voice.'; interp = 'Uvula pulls AWAY from Left CN X lesion!'; }
      else if (p.rightCN9_aff || p.leftCN9_aff) { obj = 'Volitional phonation ("Ahh") elevates BOTH palatal arches symmetrically; uvula stays midline.'; interp = 'Intact bilateral CN X efferent motor — test Gag R vs L to detect isolated CN IX afferent loss!'; }
      emitExamResult('CN IX & X — Palate ("Say Ahh")', obj, interp, 'Palate ("Ahh")');
      return;
    }

    if (type === 'gag_right' || type === 'gag_left') {
      recordAction('say_ahh');
      scene3d.triggerManeuver(type);
      const isRight = type === 'gag_right';
      const sideLabel = isRight ? 'RIGHT' : 'LEFT';
      const affBlocked = (isRight && p.rightCN9_aff) || (!isRight && p.leftCN9_aff);
      let obj = `Stimulating ${sideLabel} posterior pharynx: Brisk, symmetric bilateral palatal elevation and pharyngeal constriction.`;
      let interp = 'Intact ipsilateral CN IX afferent and bilateral CN X efferent.';
      if (affBlocked) {
        obj = `Stimulating ${sideLabel} posterior pharynx: NO palatal elevation on either side (absent direct & consensual gag).`;
        interp = `Absent bilateral gag from ${sideLabel} stimulus (with intact response from opposite side) -> ${sideLabel} CN IX afferent loss!`;
      } else if (p.rightCN9_10) {
        obj = `Stimulating ${sideLabel} posterior pharynx: ONLY the LEFT palatal arch elevates; right arch stays flaccid and uvula pulls LEFT.`;
        interp = 'Unilateral left elevation confirms intact afferent input -> Right CN X efferent palsy!';
      } else if (p.leftCN9_10) {
        obj = `Stimulating ${sideLabel} posterior pharynx: ONLY the RIGHT palatal arch elevates; left arch stays flaccid and uvula pulls RIGHT.`;
        interp = 'Unilateral right elevation confirms intact afferent input -> Left CN X efferent palsy!';
      }
      emitExamResult(`CN IX/X — Gag Reflex (${sideLabel})`, obj, interp, `Gag (${isRight ? 'R' : 'L'})`);
      return;
    }

    if (type === 'swallow') {
      recordAction('say_ahh');
      scene3d.triggerManeuver('swallow');
      let obj = 'Smooth, symmetric anterior laryngeal elevation with clear post-swallow voice.';
      let interp = 'Intact pharyngeal swallow coordination (CN IX/X).';
      if (p.rightCN9_10 || p.leftCN9_10) {
        obj = 'Delayed, reduced laryngeal elevation with wet/gurgly voice and coughing risk (oropharyngeal dysphagia).';
        interp = 'Vagal (CN X) pharyngeal/laryngeal motor impairment -> aspiration precaution!';
      }
      emitExamResult('CN IX & X — Swallow / Laryngeal Elevation', obj, interp, 'Swallow');
      return;
    }

    if (type === 'head_turn_left') {
      recordAction('head_turn');
      scene3d.triggerManeuver('head_turn_left');
      emitExamResult(
        'CN XI — Turn Chin LEFT',
        p.rightCN11 ? 'Weak chin rotation to LEFT (2/5); right neck SCM stays flaccid.' : 'Strong chin rotation to LEFT (5/5); right SCM contracts firmly.',
        p.rightCN11 ? 'Weak leftward turn -> Contralateral Right SCM (Right CN XI)!' : 'Intact Right SCM.',
        'Turn Chin Left'
      );
      return;
    }

    if (type === 'head_turn_right') {
      recordAction('head_turn');
      scene3d.triggerManeuver('head_turn_right');
      emitExamResult(
        'CN XI — Turn Chin RIGHT',
        p.leftCN11 ? 'Weak chin rotation to RIGHT (2/5); left neck SCM stays flaccid.' : 'Strong chin rotation to RIGHT (5/5); left SCM contracts firmly.',
        p.leftCN11 ? 'Weak rightward turn -> Contralateral Left SCM (Left CN XI)!' : 'Intact Left SCM.',
        'Turn Chin Right'
      );
      return;
    }

    if (type === 'shrug_shoulders') {
      recordAction('shrug_shoulders');
      scene3d.triggerManeuver('shrug_shoulders');
      let obj = 'Strong symmetric shoulder shrug bilaterally (5/5).';
      let interp = 'Intact bilateral Trapezius (CN XI).';
      if (p.rightCN11) { obj = 'RIGHT shoulder droops and fails to shrug (2/5); left 5/5.'; interp = 'Ipsilateral Right CN XI palsy.'; }
      else if (p.leftCN11) { obj = 'LEFT shoulder droops and fails to shrug (2/5); right 5/5.'; interp = 'Ipsilateral Left CN XI palsy.'; }
      emitExamResult('CN XI — Shoulder Shrug', obj, interp, 'Shoulder Shrug');
      return;
    }

    if (type === 'tongue_out') {
      recordAction('tongue_out');
      scene3d.triggerManeuver('tongue_out');
      let obj = 'No resting hemi-atrophy or fasciculations; tongue protrudes straight midline.';
      let interp = 'Intact bilateral CN XII.';
      if (p.rightCN12) { obj = 'Resting right hemi-atrophy & vermicular fasciculations; tongue protrudes DEVIATING TO THE RIGHT.'; interp = 'Tongue "licks the lesion" -> Right CN XII!'; }
      else if (p.leftCN12) { obj = 'Resting left hemi-atrophy & vermicular fasciculations; tongue protrudes DEVIATING TO THE LEFT.'; interp = 'Tongue "licks the lesion" -> Left CN XII!'; }
      emitExamResult('CN XII — Tongue Protrusion', obj, interp, 'Tongue');
      return;
    }

    if (type === 'tongue_push_right' || type === 'tongue_push_left') {
      recordAction('tongue_out');
      scene3d.triggerManeuver(type);
      const pushingRightCheek = type === 'tongue_push_right';
      const cheekLabel = pushingRightCheek ? 'RIGHT' : 'LEFT';
      // Pushing into the RIGHT cheek is powered by the LEFT genioglossus (and vice versa)
      const weak = (pushingRightCheek && p.leftCN12) || (!pushingRightCheek && p.rightCN12);
      const obj = weak
        ? `Weak lateral tongue push against the ${cheekLabel} cheek (2/5) against examiner's finger.`
        : `Strong, firm lateral tongue push against the ${cheekLabel} cheek (5/5).`;
      const interp = weak
        ? `Weak push into ${cheekLabel} cheek localizes to CONTRALATERAL ${pushingRightCheek ? 'Left' : 'Right'} CN XII (genioglossus)!`
        : `Intact ${pushingRightCheek ? 'Left' : 'Right'} genioglossus (CN XII).`;
      emitExamResult(`CN XII — Tongue-in-Cheek (${cheekLabel})`, obj, interp, `Tongue Push ${pushingRightCheek ? 'R' : 'L'}`);
    }
  }

  // === SHARED COMPACT 5-TAB BEDSIDE EXAM KIT (REPLACES CLUTTERED 30-BUTTON STRIP!) ===
  function renderBedsideExamKit() {
    const t = state.examTab;
    const tiltVal = scene3d ? -Math.round(scene3d.targetHeadTiltDeg) : 0;

    let bodyHtml = '';
    if (t === 'vision') {
      bodyHtml = `
        <div class="exam-actions-wrap">
          <button class="btn btn-sm" data-maction="smell">CN I Smell</button>
          <button class="btn btn-sm btn-primary" data-maction="fields">👁 CN II Scope (Fields &amp; Fundus)</button>
          <button class="btn btn-sm" data-maction="swing_light">↔ Swinging Flashlight</button>
          <button class="btn btn-sm" data-maction="extinction">👐 Extinction</button>
        </div>
      `;
    } else if (t === 'motility') {
      bodyHtml = `
        <div class="motility-controls">
          <div class="gaze-grid" id="panelGazeGrid">
            <button data-gx="-1" data-gy="1" title="Up &amp; Right">↖</button>
            <button data-gx="0" data-gy="1" title="Up">↑</button>
            <button data-gx="1" data-gy="1" title="Up &amp; Left">↗</button>
            <button data-gx="-1" data-gy="0" title="Right">←</button>
            <button data-gx="0" data-gy="0" title="Primary">●</button>
            <button data-gx="1" data-gy="0" title="Left">→</button>
            <button data-gx="-1" data-gy="-1" title="Down &amp; Right">↙</button>
            <button data-gx="0" data-gy="-1" title="Down">↓</button>
            <button data-gx="1" data-gy="-1" title="Down &amp; Left">↘</button>
          </div>
          <div class="tilt-box">
            <div class="tilt-header">
              <span>Bielschowsky Head Tilt</span>
              <button class="mini-link" id="btnResetTilt">Reset 0°</button>
            </div>
            <div class="tilt-row">
              <span>R</span>
              <input type="range" id="headTiltSlider" min="-24" max="24" value="${tiltVal}" step="1" />
              <span>L</span>
            </div>
            <div class="btn-row" style="margin-top:7px;">
              <button class="btn btn-sm" data-maction="auto_h">▶ Auto H</button>
              <button class="btn btn-sm" data-maction="saccades">⚡ Saccades</button>
              <button class="btn btn-sm" data-maction="convergence">◎ Converge</button>
              <button class="btn btn-sm" data-maction="upgaze">⏱ Upgaze</button>
              <button class="btn btn-sm" data-maction="lift_lids">Lift Lid</button>
            </div>
          </div>
        </div>
      `;
    } else if (t === 'face') {
      bodyHtml = `
        <div class="exam-actions-wrap">
          <button class="btn btn-sm" data-maction="v_sensory">V1–V3 Touch</button>
          <button class="btn btn-sm" data-maction="corneal_right">Corneal R</button>
          <button class="btn btn-sm" data-maction="corneal_left">Corneal L</button>
          <button class="btn btn-sm" data-maction="jaw_open">Open Jaw</button>
          <button class="btn btn-sm" data-maction="jaw_clench">Jaw Clench</button>
          <button class="btn btn-sm" data-maction="jaw_jerk">🔨 Jaw Jerk</button>
          <button class="btn btn-sm btn-primary" data-maction="raise_brows">Raise Brows</button>
          <button class="btn btn-sm" data-maction="close_eyes">Close Eyes</button>
          <button class="btn btn-sm" data-maction="puff_cheeks">Puff Cheeks</button>
          <button class="btn btn-sm" data-maction="smile_test">Smile</button>
        </div>
      `;
    } else if (t === 'ear') {
      bodyHtml = `
        <div class="exam-actions-wrap">
          <button class="btn btn-sm" data-maction="weber_rinne">🎵 512 Hz Weber/Rinne</button>
          <button class="btn btn-sm btn-primary" data-maction="hit_right">⚡ HIT Right</button>
          <button class="btn btn-sm btn-primary" data-maction="hit_left">⚡ HIT Left</button>
          <button class="btn btn-sm" data-maction="alt_cover">⇄ Alt Cover (Skew)</button>
          <button class="btn btn-sm" data-maction="dix_right">🌀 Dix-Hallpike R</button>
          <button class="btn btn-sm" data-maction="dix_left">🌀 Dix-Hallpike L</button>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="exam-actions-wrap">
          <button class="btn btn-sm btn-primary" data-maction="say_ahh">Say "Ahh" (Palate)</button>
          <button class="btn btn-sm" data-maction="gag_right">Gag R</button>
          <button class="btn btn-sm" data-maction="gag_left">Gag L</button>
          <button class="btn btn-sm" data-maction="swallow">Swallow</button>
          <button class="btn btn-sm btn-primary" data-maction="tongue_out">Protrude Tongue</button>
          <button class="btn btn-sm" data-maction="tongue_push_right">Cheek Push R</button>
          <button class="btn btn-sm" data-maction="tongue_push_left">Cheek Push L</button>
          <button class="btn btn-sm" data-maction="head_turn_left">Turn Chin L</button>
          <button class="btn btn-sm" data-maction="head_turn_right">Turn Chin R</button>
          <button class="btn btn-sm" data-maction="shrug_shoulders">Shrug</button>
        </div>
      `;
    }

    return `
      <div class="card">
        <div class="card-title">
          <span>Bedside Exam Maneuvers</span>
          <span style="font-size:10px; color:var(--text-muted);">Pick region to test</span>
        </div>
        <div class="exam-tabs">
          <button class="exam-tab ${t === 'vision' ? 'active' : ''}" data-etab="vision">👁 Vision</button>
          <button class="exam-tab ${t === 'motility' ? 'active' : ''}" data-etab="motility">🎯 Eyes</button>
          <button class="exam-tab ${t === 'face' ? 'active' : ''}" data-etab="face">😐 Face</button>
          <button class="exam-tab ${t === 'ear' ? 'active' : ''}" data-etab="ear">👂 HINTS</button>
          <button class="exam-tab ${t === 'bulbar' ? 'active' : ''}" data-etab="bulbar">👄 Bulbar</button>
        </div>
        ${bodyHtml}
      </div>
    `;
  }

  function bindBedsideExamKit(rerenderFn) {
    rightPanel.querySelectorAll('[data-etab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.examTab = btn.dataset.etab;
        rerenderFn();
      });
    });

    rightPanel.querySelectorAll('[data-maction]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.maction;
        if (act === 'lift_lids') {
          toggleSmartLiftLid();
        } else {
          runPracticeManeuver(act);
        }
      });
    });

    rightPanel.querySelectorAll('#panelGazeGrid button').forEach((btn) => {
      btn.addEventListener('click', () => {
        rightPanel.querySelectorAll('#panelGazeGrid button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const gx = Number(btn.dataset.gx), gy = Number(btn.dataset.gy);
        scene3d.setGaze(gx, gy, 0);
        if (gx !== 0 || gy !== 0) recordAction('h_test');
        syncHudButtons();
      });
    });

    const slider = document.getElementById('headTiltSlider');
    slider?.addEventListener('input', () => {
      const deg = -Number(slider.value);
      scene3d.setHeadTilt(deg);
      if (Math.abs(deg) > 6) recordAction('head_tilt');
      const p = scene3d.pathology;
      if (p.rightCN4 && deg > 9) {
        emitExamResult('Head Tilt (Right)', 'Right hypertropia visibly WORSENS on rightward head tilt!', 'Positive Bielschowsky -> Right CN IV palsy!', 'Head Tilt');
      } else if (p.leftCN4 && deg < -9) {
        emitExamResult('Head Tilt (Left)', 'Left hypertropia visibly WORSENS on leftward head tilt!', 'Positive Bielschowsky -> Left CN IV palsy!', 'Head Tilt');
      }
    });

    document.getElementById('btnResetTilt')?.addEventListener('click', () => {
      if (slider) slider.value = 0;
      scene3d.setHeadTilt(0);
    });
  }

  // === MODE 1: GUIDED CN I–XII + CLEAN SINGLE-DROPDOWN SANDBOX ===
  function renderGuidedMode() {
    const cn = DATA.CRANIAL_NERVES.find((c) => c.num === state.selectedCN) || DATA.CRANIAL_NERVES[0];
    const selectedSandboxItem = DATA.SANDBOX_ITEMS.find((i) => i.groupKey === state.sandboxGroupKey);
    const hasRL = selectedSandboxItem && selectedSandboxItem.sides.length > 1;
    const activeDef = getActiveSandboxDeficit();

    if (state.mysteryDeficit) {
      hudActiveCasePill.style.display = 'flex';
      hudActiveStatus.textContent = state.mysteryRevealed ? 'Mystery Solved' : 'Mystery Drill';
    } else if (activeDef) {
      hudActiveCasePill.style.display = 'flex';
      hudActiveStatus.textContent = activeDef.short;
    } else {
      hudActiveCasePill.style.display = 'none';
    }

    const groups = [
      { label: 'Smell & Vision (CN I–II)', filter: (i) => ['I', 'II'].includes(i.cn) },
      { label: 'Ocular Motility, Autonomic & NMJ (III, IV, VI, MLF)', filter: (i) => ['III', 'IV', 'VI', 'MLF', 'Pons', 'Symp', 'NMJ'].includes(i.cn) },
      { label: 'Face & Jaw (CN V, VII)', filter: (i) => ['V', 'V3', 'VII'].includes(i.cn) },
      { label: 'Hearing & HINTS Vertigo (CN VIII, AVS)', filter: (i) => ['VIII', 'AVS'].includes(i.cn) },
      { label: 'Bulbar, Neck & Tongue (CN IX–XII)', filter: (i) => ['IX/X', 'XI', 'XII'].includes(i.cn) }
    ];

    rightPanel.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>Patient Condition</span>
          <button class="mini-link" id="btnMysteryToggle">${state.mysteryDeficit ? '✕ Exit Mystery' : '🎲 Random Mystery'}</button>
        </div>

        ${state.mysteryDeficit ? `
          ${!state.mysteryRevealed ? `
            <div class="mystery-guess-box" style="margin-top:0;">
              <div style="font-size:11.5px; color:#ddd6fe; font-weight:700; margin-bottom:6px;">🎲 Mystery Deficit Active — Examine &amp; Localize:</div>
              <select id="selMysteryGroup" class="select-input">
                ${DATA.SANDBOX_ITEMS.map((it) => `
                  <option value="${it.groupKey}" ${state.mysteryGuessGroup === it.groupKey ? 'selected' : ''}>${escapeHtml(it.label)}</option>
                `).join('')}
              </select>
              <div class="side-radio-row">
                ${['right', 'left', 'bilateral'].map((sd) => `
                  <button class="side-radio-btn ${state.mysteryGuessSide === sd ? 'active' : ''}" data-mside="${sd}">
                    ${sd === 'right' ? 'Right' : (sd === 'left' ? 'Left' : 'Bilateral')}
                  </button>
                `).join('')}
              </div>
              <div class="btn-row">
                <button class="btn btn-sm btn-primary" id="btnCheckMystery" style="flex:1;">✓ Check</button>
                <button class="btn btn-sm" id="btnRevealMystery">👁 Reveal</button>
              </div>
              ${state.mysteryFeedback ? `<div style="font-size:11.5px; color:#fde68a; margin-top:6px;">${escapeHtml(state.mysteryFeedback)}</div>` : ''}
            </div>
          ` : `
            <div class="callout callout-tip" style="margin-top:0;">
              <strong>✓ ${escapeHtml(state.mysteryDeficit.title)}</strong>
              ${escapeHtml(state.mysteryDeficit.explanation)}
            </div>
          `}
        ` : `
          <div class="selector-bar">
            <select id="selSandboxDeficit" class="select-input" aria-label="Select Patient Pathology">
              <option value="normal" ${state.sandboxGroupKey === 'normal' ? 'selected' : ''}>✓ Normal Baseline (All CN I–XII Intact)</option>
              ${groups.map((g) => `
                <optgroup label="${escapeHtml(g.label)}">
                  ${DATA.SANDBOX_ITEMS.filter(g.filter).map((it) => `
                    <option value="${it.groupKey}" ${state.sandboxGroupKey === it.groupKey ? 'selected' : ''}>${escapeHtml(it.label)}</option>
                  `).join('')}
                </optgroup>
              `).join('')}
            </select>
            ${hasRL ? `
              <div class="side-seg" title="Affected Side">
                <button class="${state.sandboxSide === 'R' ? 'active' : ''}" data-sboxside="R">R</button>
                <button class="${state.sandboxSide === 'L' ? 'active' : ''}" data-sboxside="L">L</button>
              </div>
            ` : ''}
          </div>
          ${activeDef ? `
            <div style="font-size:11.6px; color:#fecdd3; margin-top:7px;">
              <strong>How to test:</strong> ${escapeHtml(activeDef.howToTest)}
            </div>
          ` : ''}
        `}
      </div>

      ${renderBedsideExamKit()}

      <div class="card">
        <div class="card-title">
          <span>CN I–XII Reference Guide</span>
          <div style="display:flex; gap:4px;">
            <button class="btn btn-sm" id="btnPrevCN" ${cn.num === 1 ? 'disabled' : ''}>←</button>
            <button class="btn btn-sm" id="btnNextCN" ${cn.num === 12 ? 'disabled' : ''}>→</button>
          </div>
        </div>
        <div class="cn-grid">
          ${DATA.CRANIAL_NERVES.map((item) => `
            <button class="cn-pill ${item.num === cn.num ? 'active' : ''}" data-cn="${item.num}">
              <span class="roman">${item.roman}</span>
              <span class="mod-dot mod-${item.modality}">${item.modality}</span>
            </button>
          `).join('')}
        </div>

        <div class="section-head" style="margin-top:11px;">
          <h3 style="color:var(--cyan); font-size:14.5px;">CN ${cn.roman} — ${cn.name}</h3>
          <span class="mod-dot mod-${cn.modality}" style="padding:2px 8px; font-size:10px;">${cn.modalityLabel}</span>
        </div>

        <div class="meta-grid">
          <div class="meta-item"><span>Origin</span><strong>${cn.brainstem}</strong></div>
          <div class="meta-item"><span>Skull Exit</span><strong>${cn.foramen}</strong></div>
        </div>

        <div class="callout callout-info">
          <strong>Bedside Technique</strong>
          ${cn.bedsideTest}
        </div>

        <div class="callout callout-warn">
          <strong>⚠ Common Mistake</strong>
          ${cn.commonMistake}
        </div>

        <ul class="pearl-list" style="margin-top:9px;">
          ${cn.clinicalPearls.map((pl) => `<li>${pl}</li>`).join('')}
        </ul>
      </div>
    `;

    bindBedsideExamKit(renderGuidedMode);

    document.getElementById('selSandboxDeficit')?.addEventListener('change', (e) => {
      state.sandboxGroupKey = e.target.value;
      applySandboxDeficits();
      const d = getActiveSandboxDeficit();
      if (d) showToast(d.title, d.explanation);
      renderGuidedMode();
    });

    rightPanel.querySelectorAll('[data-sboxside]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.sandboxSide = btn.dataset.sboxside;
        applySandboxDeficits();
        renderGuidedMode();
      });
    });

    document.getElementById('btnMysteryToggle')?.addEventListener('click', () => {
      if (state.mysteryDeficit) {
        state.mysteryDeficit = null;
        state.mysteryRevealed = false;
        state.mysteryFeedback = null;
        applySandboxDeficits();
      } else {
        state.mysteryDeficit = DATA.NERVE_DEFICITS[Math.floor(Math.random() * DATA.NERVE_DEFICITS.length)];
        state.mysteryRevealed = false;
        state.mysteryFeedback = null;
        scene3d.setXRay(false);
        applySandboxDeficits();
        scene3d.setCameraPreset('front');
        showToast('🎲 Blind Mystery Deficit', 'Examine the patient using the 5-tab Bedside Exam Kit and submit your localization!');
      }
      renderGuidedMode();
    });

    document.getElementById('selMysteryGroup')?.addEventListener('change', (e) => {
      state.mysteryGuessGroup = e.target.value;
    });
    rightPanel.querySelectorAll('[data-mside]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mysteryGuessSide = btn.dataset.mside;
        renderGuidedMode();
      });
    });
    document.getElementById('btnCheckMystery')?.addEventListener('click', () => {
      const m = state.mysteryDeficit;
      if (!m) return;
      const gOk = state.mysteryGuessGroup === m.groupKey;
      const sOk = state.mysteryGuessSide === m.side;
      if (gOk && sOk) {
        state.mysteryRevealed = true;
        state.mysteryFeedback = null;
      } else if (gOk) {
        state.mysteryFeedback = 'Right nerve/syndrome — double-check the affected side (OD = screen left, OS = screen right)!';
      } else {
        state.mysteryFeedback = 'Keep examining — check Pupils, H-Test, Convergence, Alt Cover, Forehead/Smile, HIT, Palate, and Tongue!';
      }
      renderGuidedMode();
    });
    document.getElementById('btnRevealMystery')?.addEventListener('click', () => {
      state.mysteryRevealed = true;
      renderGuidedMode();
    });

    rightPanel.querySelectorAll('.cn-pill').forEach((btn) => {
      btn.addEventListener('click', () => selectGuidedCN(Number(btn.dataset.cn)));
    });
    document.getElementById('btnPrevCN')?.addEventListener('click', () => {
      if (state.selectedCN > 1) selectGuidedCN(state.selectedCN - 1);
    });
    document.getElementById('btnNextCN')?.addEventListener('click', () => {
      if (state.selectedCN < 12) selectGuidedCN(state.selectedCN + 1);
    });
  }

  function selectGuidedCN(num) {
    state.selectedCN = num;
    // Automatically sync the compact Bedside Exam Kit tab to match the selected Cranial Nerve!
    if (num <= 2) state.examTab = 'vision';
    else if (num === 3 || num === 4 || num === 6) state.examTab = 'motility';
    else if (num === 5 || num === 7) state.examTab = 'face';
    else if (num === 8) state.examTab = 'ear';
    else state.examTab = 'bulbar';

    const cn = DATA.CRANIAL_NERVES.find((c) => c.num === num);
    scene3d.resetManeuvers();
    scene3d.setCameraPreset(cn.camera || 'front');
    if (cn.camera === 'mouth') {
      scene3d.maneuver.jawOpen = 1.05;
      scene3d.maneuver.sayAhh = 0;
    }
    syncHudButtons();
    renderGuidedMode();
  }

  function runPracticeManeuver(action) {
    if (action === 'cam_front') { scene3d.setCameraPreset('front'); syncHudButtons(); return; }
    if (action === 'auto_h') {
      scene3d.setCameraPreset('eyes');
      scene3d.startAutoHTest();
      recordAction('h_test');
      syncHudButtons();
      return;
    }
    if (action === 'saccades') {
      scene3d.setCameraPreset('eyes');
      scene3d.startSaccadesTest();
      recordAction('h_test');
      syncHudButtons();
      const p = scene3d.pathology || {};
      let obj = 'Rapid horizontal & vertical saccades: crisp, conjugate, accurate target acquisition without dysmetria or lag.';
      let interp = 'Intact saccadic burst generators (PPRF / riMLF) and MLF.';
      if (p.rightINO || p.leftINO) {
        const s = p.rightINO ? 'Right (OD)' : 'Left (OS)';
        obj = `Horizontal saccades reveal marked ADDUCTION LAG of ${s} with abducting overshoot/nystagmus of the fellow eye!`;
        interp = `Adduction saccadic slowing is the most sensitive bedside sign of ${s} INO (MLF lesion)!`;
      } else if (p.rightOneAndHalf || p.leftOneAndHalf) {
        obj = 'Complete absence of conjugate horizontal saccades toward the lesioned pons; contralateral saccade moves only the abducting eye.';
        interp = 'Pontine PPRF + MLF One-and-a-Half Syndrome.';
      }
      emitExamResult('Horizontal & Vertical Saccades', obj, interp, 'Saccades');
      return;
    }
    if (action === 'convergence') { triggerConvergenceWithFeedback(); return; }
    if (action === 'swing_light') { triggerSwingLightWithFeedback(); return; }
    if (action === 'alt_cover') { triggerAltCoverWithFeedback(); return; }
    if (action === 'upgaze') { triggerSustainedUpgazeWithFeedback(); return; }
    performManeuver(action);
  }

  // === MODE 2: CLEAN EYE & HINTS LAB ===
  function renderEyeLabMode() {
    const presets = Object.values(DATA.PATHOLOGY_PRESETS).filter((p) => p.eyeLab);
    const abnormalPresets = presets.filter((p) => p.id !== 'normal');
    const active = state.eyeLabBlindMystery
      ? state.eyeLabBlindMystery
      : (DATA.PATHOLOGY_PRESETS[state.eyeLabPreset] || DATA.PATHOLOGY_PRESETS.normal);
    const muscleInfo = DATA.EOM_MUSCLES[state.selectedMuscle];
    const isHidden = state.eyeLabBlindMystery && !state.eyeLabMysteryRevealed;
    const tiltVal = scene3d ? -Math.round(scene3d.targetHeadTiltDeg) : 0;

    hudActiveCasePill.style.display = isHidden ? 'flex' : 'none';
    if (isHidden) hudActiveStatus.textContent = 'Blind Eye Drill';
    if (!state.eyeLabGuessId && abnormalPresets.length) state.eyeLabGuessId = abnormalPresets[0].id;

    rightPanel.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>Ocular &amp; HINTS Condition</span>
          <button class="mini-link" id="btnRandomEye">${isHidden ? '🎲 New Mystery' : '🎲 Blind Drill'}</button>
        </div>

        ${isHidden ? `
          <div class="mystery-guess-box" style="margin-top:0;">
            <select id="selEyeGuess" class="select-input">
              ${abnormalPresets.map((pr) => `
                <option value="${pr.id}" ${state.eyeLabGuessId === pr.id ? 'selected' : ''}>${escapeHtml(pr.title)}</option>
              `).join('')}
            </select>
            <div class="btn-row">
              <button class="btn btn-sm btn-primary" id="btnCheckEyeGuess" style="flex:1;">✓ Check Answer</button>
              <button class="btn btn-sm" id="btnRevealEye">👁 Reveal</button>
            </div>
            ${state.eyeLabFeedback ? `<div style="font-size:11.5px; color:#fde68a; margin-top:6px;">${escapeHtml(state.eyeLabFeedback)}</div>` : ''}
          </div>
        ` : `
          <select id="selEyePreset" class="select-input">
            ${presets.map((pr) => `
              <option value="${pr.id}" ${pr.id === active.id ? 'selected' : ''}>${escapeHtml(pr.title)}</option>
            `).join('')}
          </select>
          <div class="callout ${active.id === 'normal' ? 'callout-tip' : 'callout-info'}">
            <strong>Mechanism</strong>
            ${escapeHtml(active.keyMechanism)}
          </div>
        `}
      </div>

      <div class="card">
        <div class="motility-controls">
          <div class="gaze-grid" id="panelGazeGrid">
            <button data-gx="-1" data-gy="1">↖</button>
            <button data-gx="0" data-gy="1">↑</button>
            <button data-gx="1" data-gy="1">↗</button>
            <button data-gx="-1" data-gy="0">←</button>
            <button data-gx="0" data-gy="0">●</button>
            <button data-gx="1" data-gy="0">→</button>
            <button data-gx="-1" data-gy="-1">↙</button>
            <button data-gx="0" data-gy="-1">↓</button>
            <button data-gx="1" data-gy="-1">↘</button>
          </div>
          <div class="tilt-box">
            <div class="tilt-header">
              <span>Bielschowsky Tilt</span>
              <button class="mini-link" id="btnResetTilt">Reset 0°</button>
            </div>
            <div class="tilt-row">
              <span>R</span>
              <input type="range" id="headTiltSlider" min="-24" max="24" value="${tiltVal}" step="1" />
              <span>L</span>
            </div>
            <div class="btn-row" style="margin-top:7px;">
              <button class="btn btn-sm" data-maction="upgaze">⏱ Upgaze</button>
              <button class="btn btn-sm" data-maction="alt_cover">⇄ Alt Cover</button>
              <button class="btn btn-sm" data-maction="hit_right">⚡ HIT R</button>
              <button class="btn btn-sm" data-maction="hit_left">⚡ HIT L</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>Subjective Patient View (Diplopia)</span>
          <span style="color:var(--amber); font-size:10px;">Cyan = OD · Red = OS</span>
        </div>
        <canvas id="diplopiaCanvas" class="diplopia-canvas" width="380" height="118"></canvas>
      </div>

      <div class="card">
        <div class="card-title">
          <span>12-Muscle Recruitment</span>
          <span>${isHidden ? 'Live' : 'Red = Palsy'}</span>
        </div>
        <div class="eom-bars-wrap">
          <div class="eom-col"><h4>Right Eye (OD)</h4>${renderMuscleBarSkeleton('right')}</div>
          <div class="eom-col"><h4>Left Eye (OS)</h4>${renderMuscleBarSkeleton('left')}</div>
        </div>

        <details class="clean-details" style="margin-top:10px;">
          <summary>6-Muscle H-Test Biomechanics Reference</summary>
          <div class="muscle-pills">
            ${Object.keys(DATA.EOM_MUSCLES).map((code) => `
              <button class="muscle-pill ${code === state.selectedMuscle ? 'active' : ''}" data-mcode="${code}">${code}</button>
            `).join('')}
          </div>
          <div style="font-size:12px; color:#cbd5e1;">
            <strong style="color:var(--cyan);">${muscleInfo.name} (${muscleInfo.nerve}):</strong> ${muscleInfo.clinicalTest}. ${muscleInfo.axisNote}
          </div>
        </details>
      </div>
    `;

    bindBedsideExamKit(renderEyeLabMode);

    document.getElementById('selEyePreset')?.addEventListener('change', (e) => {
      state.eyeLabBlindMystery = null;
      state.eyeLabMysteryRevealed = false;
      state.eyeLabPreset = e.target.value;
      const preset = DATA.PATHOLOGY_PRESETS[state.eyeLabPreset];
      scene3d.setPathology(preset.state);
      if (preset.id === 'cn3_surgical_right') scene3d.setLiftLid('right', true);
      else if (preset.id === 'cn3_microvascular_left') scene3d.setLiftLid('left', true);

      if (preset.id === 'rapd_left') scene3d.startSwingingFlashlight();
      else if (preset.id === 'skew_right') scene3d.startAlternateCover();
      else if (preset.id === 'myasthenia') scene3d.startSustainedUpgazeTest();
      else scene3d.setTool('finger');

      syncHudButtons();
      renderEyeLabMode();
    });

    document.getElementById('btnRandomEye')?.addEventListener('click', () => {
      const pick = abnormalPresets[Math.floor(Math.random() * abnormalPresets.length)];
      state.eyeLabBlindMystery = pick;
      state.eyeLabMysteryRevealed = false;
      state.eyeLabFeedback = null;
      scene3d.setPathology(pick.state);
      scene3d.setXRay(false);
      scene3d.setCameraPreset('eyes');
      scene3d.setTool('finger');
      syncHudButtons();
      renderEyeLabMode();
    });

    document.getElementById('selEyeGuess')?.addEventListener('change', (e) => { state.eyeLabGuessId = e.target.value; });
    document.getElementById('btnCheckEyeGuess')?.addEventListener('click', () => {
      if (!state.eyeLabBlindMystery) return;
      if (state.eyeLabGuessId === state.eyeLabBlindMystery.id) {
        state.eyeLabMysteryRevealed = true;
        state.eyeLabPreset = state.eyeLabBlindMystery.id;
      } else {
        state.eyeLabFeedback = 'Check Pupils/RAPD, Convergence, Alt Cover (Skew), Upgaze Fatigue, and HIT R/L!';
      }
      renderEyeLabMode();
    });
    document.getElementById('btnRevealEye')?.addEventListener('click', () => {
      state.eyeLabMysteryRevealed = true;
      state.eyeLabPreset = state.eyeLabBlindMystery.id;
      renderEyeLabMode();
    });

    rightPanel.querySelectorAll('.muscle-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedMuscle = btn.dataset.mcode;
        renderEyeLabMode();
        const isoMap = { LR: [-1, 0], MR: [1, 0], SR: [-1, 1], IR: [-1, -1], SO: [1, -1], IO: [1, 1] };
        const g = isoMap[state.selectedMuscle];
        if (g) scene3d.setGaze(g[0], g[1], 0);
      });
    });
  }

  function renderMuscleBarSkeleton(side) {
    return ['LR', 'MR', 'SR', 'IR', 'SO', 'IO'].map((c) => `
      <div class="eom-bar-row">
        <strong style="color:${DATA.EOM_MUSCLES[c].color}">${c}</strong>
        <div class="eom-track"><div class="eom-fill" id="bar_${side}_${c}" style="width:15%; background:${DATA.EOM_MUSCLES[c].color};"></div></div>
        <span id="pct_${side}_${c}" style="font-variant-numeric:tabular-nums; color:var(--text-dim);">15%</span>
      </div>
    `).join('');
  }

  function updateEyeLabTelemetry(t) {
    const isHidden = state.eyeLabBlindMystery && !state.eyeLabMysteryRevealed;
    ['right', 'left'].forEach((side) => {
      ['LR', 'MR', 'SR', 'IR', 'SO', 'IO'].forEach((c) => {
        const bar = document.getElementById(`bar_${side}_${c}`);
        const pct = document.getElementById(`pct_${side}_${c}`);
        if (!bar || !pct) return;
        const val = Math.round((t.eomActivity[side][c] || 0) * 100);
        const palsied = !isHidden && scene3d._isMusclePalsied(side, c);
        bar.style.width = `${palsied ? 100 : val}%`;
        bar.style.background = palsied ? '#ef4444' : DATA.EOM_MUSCLES[c].color;
        pct.textContent = palsied ? 'PALSY' : `${val}%`;
        pct.style.color = palsied ? '#fb7185' : 'var(--text-dim)';
      });
    });

    const canvas = document.getElementById('diplopiaCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();

    const a = t.alignment;
    const odX = W / 2 + Math.max(-135, Math.min(135, a.rightErrYaw * 165));
    const odY = H / 2 + Math.max(-40, Math.min(40, -a.rightErrPitch * 165));
    const osX = W / 2 + Math.max(-135, Math.min(135, a.leftErrYaw * 165));
    const osY = H / 2 + Math.max(-40, Math.min(40, -a.leftErrPitch * 165));

    const drawCrosshair = (cx, cy, rot, color, label) => {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.strokeStyle = color; ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.moveTo(0, -20); ctx.lineTo(0, 20); ctx.stroke();
      ctx.fillStyle = color; ctx.font = 'bold 10px sans-serif'; ctx.fillText(label, 15, -10);
      ctx.restore();
    };

    if (t.occludedSide === 'right') {
      drawCrosshair(osX, osY, -a.leftErrRoll * 1.35, '#fb7185', 'OS ONLY');
      ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('OD Covered — Single monocular OS view', 10, 16);
      return;
    }
    if (t.occludedSide === 'left') {
      drawCrosshair(odX, odY, -a.rightErrRoll * 1.35, '#38bdf8', 'OD ONLY');
      ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('OS Covered — Single monocular OD view', 10, 16);
      return;
    }

    if (Math.hypot(odX - osX, odY - osY) <= 7 && Math.abs(a.rightErrRoll - a.leftErrRoll) <= 0.08) {
      drawCrosshair(odX, odY, 0, '#34d399', 'FUSED');
      ctx.fillStyle = '#6ee7b7'; ctx.font = '11px sans-serif'; ctx.fillText('Single fused binocular vision', 10, 16);
    } else {
      drawCrosshair(odX, odY, -a.rightErrRoll * 1.35, '#38bdf8', 'OD');
      drawCrosshair(osX, osY, -a.leftErrRoll * 1.35, '#fb7185', 'OS');
      ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 11px sans-serif';
      ctx.fillText(Math.abs(odY - osY) > Math.abs(odX - osX) ? 'VERTICAL / TORSIONAL DIPLOPIA' : 'HORIZONTAL DIPLOPIA', 10, 16);
    }
  }

  // === MODE 3: ORDER, INTERACTIVE FLOW & SHUFFLED QUIZ ===
  function initSequenceDrill() {
    state.seqNextIndex = 0;
    state.seqMistakes = 0;
    state.seqBank = DATA.CRANIAL_NERVES.slice().sort(() => Math.random() - 0.5);
  }

  function shuffleQuizOptions() {
    const order = [0, 1, 2, 3];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    state.quizOptionOrder = order;
  }

  function renderDrillsMode() {
    hudActiveCasePill.style.display = 'none';
    if (state.seqBank.length === 0) initSequenceDrill();
    if (!state.quizOptionOrder) shuffleQuizOptions();

    rightPanel.innerHTML = `
      <div class="subtab-bar">
        <button class="subtab ${state.drillTab === 'sequence' ? 'active' : ''}" data-dtab="sequence">1. CN Order</button>
        <button class="subtab ${state.drillTab === 'flow' ? 'active' : ''}" data-dtab="flow">2. Bedside Flow</button>
        <button class="subtab ${state.drillTab === 'quiz' ? 'active' : ''}" data-dtab="quiz">3. 18-Q Quiz</button>
      </div>
      <div id="drillBody"></div>
    `;

    rightPanel.querySelectorAll('.subtab').forEach((btn) => {
      btn.addEventListener('click', () => { state.drillTab = btn.dataset.dtab; renderDrillsMode(); });
    });

    const body = document.getElementById('drillBody');
    if (state.drillTab === 'sequence') renderSequenceDrill(body);
    else if (state.drillTab === 'flow') renderBedsideFlow(body);
    else renderRapidQuiz(body);
  }

  function renderSequenceDrill(container) {
    const done = state.seqNextIndex >= 12;
    container.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>Assemble CN I → XII</span>
          <span>Mistakes: <strong style="color:${state.seqMistakes ? 'var(--rose)' : 'var(--emerald)'}">${state.seqMistakes}</strong></span>
        </div>
        <div class="seq-slots">
          ${DATA.CRANIAL_NERVES.map((cn, idx) => {
            const filled = idx < state.seqNextIndex, isNext = idx === state.seqNextIndex;
            return `<div class="seq-slot ${filled ? 'filled' : ''} ${isNext ? 'next-slot' : ''}">
              <span style="font-size:9.5px; color:var(--text-muted); font-weight:700;">CN ${cn.roman}</span>
              <strong>${filled ? `${cn.name} (${cn.modality})` : (isNext ? 'Tap next...' : '—')}</strong>
            </div>`;
          }).join('')}
        </div>
        ${done ? `
          <div class="callout callout-tip"><strong>Complete!</strong> Assembled all 12 Cranial Nerves with ${state.seqMistakes} mistake(s).</div>
          <div class="btn-row"><button class="btn btn-primary" id="btnRestartSeq">Shuffle Again</button></div>
        ` : `
          <div class="seq-bank">
            ${state.seqBank.map((cn) => `<button class="bank-chip" data-pick="${cn.num}">${cn.name}</button>`).join('')}
          </div>
        `}
      </div>

      <div class="card" style="margin-top:11px;">
        <div class="card-title">Core Mnemonics</div>
        <p style="font-size:12px; color:#e2e8f0; margin-bottom:5px;"><strong style="color:var(--cyan);">EOMs:</strong> <b>LR<sub>6</sub> SO<sub>4</sub> R<sub>3</sub></b> · <b>SIN</b> (Superiors INtort) · <b>RAD</b> (Recti ADduct)</p>
        <p style="font-size:12px; color:#e2e8f0;"><strong style="color:var(--rose);">HINTS Stroke:</strong> <b>INFARCT</b> = Impulse Normal, Fast-phase Alternating, Refixation on Cover Test</p>
      </div>
    `;

    container.querySelectorAll('.bank-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const picked = Number(chip.dataset.pick);
        if (picked === DATA.CRANIAL_NERVES[state.seqNextIndex].num) {
          state.seqBank = state.seqBank.filter((c) => c.num !== picked);
          state.seqNextIndex++;
        } else {
          state.seqMistakes++;
        }
        renderSequenceDrill(container);
      });
    });
    document.getElementById('btnRestartSeq')?.addEventListener('click', () => { initSequenceDrill(); renderSequenceDrill(container); });
  }

  function renderBedsideFlow(container) {
    container.innerHTML = `
      <div class="card">
        <div class="card-title"><span>8-Step Spatial Sequence</span><span style="color:var(--cyan);">Click to demo</span></div>
        ${DATA.BEDSIDE_FLOW.map((s) => `
          <div class="flow-step" data-flowdemo="${s.demoAction}">
            <div class="flow-num">${s.step}</div>
            <div>
              <div style="font-weight:700; font-size:12.5px;">${s.title} <span style="color:var(--cyan); font-size:11px;">(${s.nerves})</span></div>
              <div style="font-size:11.8px; color:#cbd5e1; margin-top:2px;">${s.detail}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    container.querySelectorAll('[data-flowdemo]').forEach((row) => {
      row.addEventListener('click', () => runPracticeManeuver(row.dataset.flowdemo));
    });
  }

  function renderRapidQuiz(container) {
    const q = DATA.RAPID_FIRE_QUESTIONS[state.quizIndex];
    const total = DATA.RAPID_FIRE_QUESTIONS.length;
    const order = state.quizOptionOrder || [0, 1, 2, 3];

    container.innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>Question ${state.quizIndex + 1} / ${total}</span>
          <span>Score: <strong style="color:var(--emerald)">${state.quizScore}/${total}</strong></span>
        </div>
        <p style="font-size:13px; font-weight:600; color:#f8fafc; margin-bottom:8px;">${escapeHtml(q.q)}</p>
        ${order.map((origIdx) => {
          let cls = 'quiz-opt';
          if (state.quizAnswered !== null) {
            if (origIdx === q.answer) cls += ' correct';
            else if (origIdx === state.quizAnswered) cls += ' incorrect';
          }
          return `<button class="${cls}" data-origopt="${origIdx}" ${state.quizAnswered !== null ? 'disabled' : ''}>${escapeHtml(q.options[origIdx])}</button>`;
        }).join('')}
        ${state.quizAnswered !== null ? `
          <div class="callout ${state.quizAnswered === q.answer ? 'callout-tip' : 'callout-warn'}">
            <strong>${state.quizAnswered === q.answer ? '✓ Correct' : '✕ Explanation'}</strong>
            ${escapeHtml(q.why)}
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" id="btnNextQuiz">${state.quizIndex + 1 < total ? 'Next Question →' : 'Restart Quiz'}</button>
          </div>
        ` : ''}
      </div>
    `;

    container.querySelectorAll('[data-origopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const origIdx = Number(btn.dataset.origopt);
        state.quizAnswered = origIdx;
        if (origIdx === q.answer) state.quizScore++;
        renderRapidQuiz(container);
      });
    });
    document.getElementById('btnNextQuiz')?.addEventListener('click', () => {
      if (state.quizIndex + 1 < total) state.quizIndex++;
      else { state.quizIndex = 0; state.quizScore = 0; }
      state.quizAnswered = null;
      shuffleQuizOptions();
      renderRapidQuiz(container);
    });
  }

  // === MODE 4: 15 CLINICAL CASES WITH CLEAN DROPDOWN & 5-TAB EXAM KIT ===
  function loadClinicalCase(index) {
    state.activeCaseIndex = index;
    state.caseFindingsLog = [];
    state.casePerformedActions = new Set();
    state.caseSelectedNerves = new Set();
    state.caseSelectedDiagnosis = null;
    state.caseSubmitted = false;
    cn2ScopeModal.classList.add('hidden');

    const c = DATA.CLINICAL_CASES[index];
    scene3d.setPathology(c.pathology);
    scene3d.setXRay(false);
    scene3d.setCameraPreset('front');
    scene3d.setTool('finger');
    syncHudButtons();

    hudActiveCasePill.style.display = 'flex';
    hudActiveStatus.textContent = `Case ${c.number}/15 · Blind`;
    renderCasesMode();
  }

  function checkExactNerveMatch(selectedSet, expectedArr) {
    if (selectedSet.size !== expectedArr.length) return false;
    return expectedArr.every((code) => selectedSet.has(code));
  }

  function renderCasesMode() {
    const c = DATA.CLINICAL_CASES[state.activeCaseIndex];

    rightPanel.innerHTML = `
      <div class="selector-bar">
        <button class="btn btn-sm" id="btnPrevCaseNav" title="Previous Case">←</button>
        <select id="selClinicalCase" class="select-input" aria-label="Select Clinical Case">
          ${DATA.CLINICAL_CASES.map((item, idx) => `
            <option value="${idx}" ${idx === state.activeCaseIndex ? 'selected' : ''}>
              ${state.solvedCases.has(item.id) ? '✓ ' : ''}Case #${item.number}: ${escapeHtml(item.title)}
            </option>
          `).join('')}
        </select>
        <button class="btn btn-sm" id="btnNextCaseNav" title="Next Case">→</button>
      </div>

      <div class="card">
        <div class="card-title">
          <span>${escapeHtml(c.patient)}</span>
          <span style="color:var(--amber);">${escapeHtml(c.difficulty)}</span>
        </div>
        <p style="font-size:12.6px; color:#f1f5f9; font-style:italic; margin-bottom:6px;">${escapeHtml(c.chiefComplaint)}</p>
        <div style="font-size:11.3px; color:var(--text-dim);"><strong>Vitals:</strong> ${escapeHtml(c.vitals)}</div>
      </div>

      ${!state.caseSubmitted ? renderBedsideExamKit() : ''}

      <div class="card">
        <div class="card-title">
          <span>Objective Exam Log</span>
          <span style="color:var(--cyan);">${state.casePerformedActions.size} tested</span>
        </div>
        <ul class="findings-log" id="caseFindingsList">
          ${state.caseFindingsLog.length === 0
            ? '<li style="color:var(--text-muted);">Use the Bedside Exam Maneuvers above or 3D tools on the stage to examine the patient.</li>'
            : state.caseFindingsLog.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
        </ul>
      </div>

      ${!state.caseSubmitted ? renderCaseDiagnosisForm(c) : renderCaseDebrief(c)}
    `;

    if (!state.caseSubmitted) bindBedsideExamKit(renderCasesMode);

    document.getElementById('selClinicalCase')?.addEventListener('change', (e) => loadClinicalCase(Number(e.target.value)));
    document.getElementById('btnPrevCaseNav')?.addEventListener('click', () => {
      loadClinicalCase((state.activeCaseIndex - 1 + DATA.CLINICAL_CASES.length) % DATA.CLINICAL_CASES.length);
    });
    document.getElementById('btnNextCaseNav')?.addEventListener('click', () => {
      loadClinicalCase((state.activeCaseIndex + 1) % DATA.CLINICAL_CASES.length);
    });

    if (!state.caseSubmitted) {
      rightPanel.querySelectorAll('.nerve-pick-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const code = btn.dataset.roman;
          if (state.caseSelectedNerves.has(code)) state.caseSelectedNerves.delete(code);
          else state.caseSelectedNerves.add(code);
          renderCasesMode();
        });
      });
      rightPanel.querySelectorAll('[data-diag]').forEach((btn) => {
        btn.addEventListener('click', () => { state.caseSelectedDiagnosis = btn.dataset.diag; renderCasesMode(); });
      });
      document.getElementById('btnSubmitCase')?.addEventListener('click', () => {
        if (state.caseSelectedNerves.size === 0) {
          showToast('Select Pathway (Step 1)', 'Pick at least one affected Cranial Nerve or Pathway in Step 1.');
          return;
        }
        if (!state.caseSelectedDiagnosis) {
          showToast('Select Diagnosis (Step 2)', 'Choose the primary localization & diagnosis in Step 2.');
          return;
        }
        state.caseSubmitted = true;
        const chosen = c.diagnosisOptions.find((o) => o.id === state.caseSelectedDiagnosis);
        if (chosen && chosen.correct && checkExactNerveMatch(state.caseSelectedNerves, c.correctNerves)) {
          state.solvedCases.add(c.id);
          localStorage.setItem('neurosim_solved_cases_v2', JSON.stringify(Array.from(state.solvedCases)));
          updateSolvedBadge();
        }
        hudActiveStatus.textContent = `Case ${c.number}/15 · Debrief`;
        renderCasesMode();
      });
    } else {
      document.getElementById('btnDebriefXray')?.addEventListener('click', () => { scene3d.setCameraPreset('xray'); syncHudButtons(); });
      document.getElementById('btnNextCase')?.addEventListener('click', () => loadClinicalCase((state.activeCaseIndex + 1) % DATA.CLINICAL_CASES.length));
      document.getElementById('btnRetryCase')?.addEventListener('click', () => loadClinicalCase(state.activeCaseIndex));
    }
  }

  function renderCaseDiagnosisForm(c) {
    return `
      <div class="card">
        <div class="card-title">Step 1: Abnormal CN(s) / Pathway(s)</div>
        <div class="nerve-pick-grid">
          ${DATA.CRANIAL_NERVES.map((cn) => `
            <button class="nerve-pick-btn ${state.caseSelectedNerves.has(cn.roman) ? 'selected' : ''}" data-roman="${cn.roman}">${cn.roman}</button>
          `).join('')}
        </div>
        <div class="pathway-pick-grid">
          ${DATA.EXTRA_PATHWAYS.map((pw) => `
            <button class="nerve-pick-btn ${state.caseSelectedNerves.has(pw.code) ? 'selected' : ''}" data-roman="${pw.code}">${pw.label}</button>
          `).join('')}
        </div>

        <div class="card-title" style="margin-top:6px;">Step 2: Primary Diagnosis</div>
        ${c.diagnosisOptions.map((opt) => `
          <button class="quiz-opt ${state.caseSelectedDiagnosis === opt.id ? 'selected' : ''}" data-diag="${opt.id}">${escapeHtml(opt.label)}</button>
        `).join('')}

        <div class="btn-row" style="margin-top:10px;">
          <button class="btn btn-primary" id="btnSubmitCase" style="width:100%;">Submit &amp; Grade Exam</button>
        </div>
      </div>
    `;
  }

  function renderCaseDebrief(c) {
    const chosen = c.diagnosisOptions.find((o) => o.id === state.caseSelectedDiagnosis);
    const diagOk = !!(chosen && chosen.correct);
    const nervesOk = checkExactNerveMatch(state.caseSelectedNerves, c.correctNerves);
    const fullPass = diagOk && nervesOk;

    const pickedNerves = Array.from(state.caseSelectedNerves).join(', ') || 'None';
    const expectedNerves = c.correctNerves.join(', ');
    const crits = c.criticalManeuvers || [];
    const doneCount = crits.filter((m) => state.casePerformedActions.has(m.key)).length;

    return `
      <div class="card">
        <div class="callout ${fullPass ? 'callout-tip' : (diagOk ? 'callout-info' : 'callout-warn')}" style="margin-top:0;">
          <strong>${fullPass ? '✓ Full Mastery!' : (diagOk ? '⚠ Correct Diagnosis, Check Step 1 Pathway' : '✕ Attending Review')}</strong>
          ${c.explanation.summary.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}
        </div>

        <div class="meta-grid">
          <div class="meta-item">
            <span>Your Step 1 ${nervesOk ? '✓' : '✕'}</span>
            <strong style="color:${nervesOk ? 'var(--emerald)' : 'var(--rose)'};">${escapeHtml(pickedNerves)}</strong>
          </div>
          <div class="meta-item">
            <span>Expected Pathway</span>
            <strong style="color:var(--emerald);">${escapeHtml(expectedNerves)} (${c.correctSide.toUpperCase()})</strong>
          </div>
        </div>

        <div class="card-title" style="margin-top:8px;">
          <span>Exam Thoroughness</span>
          <span style="color:${doneCount === crits.length ? 'var(--emerald)' : 'var(--amber)'};">${doneCount}/${crits.length} Critical</span>
        </div>
        <ul class="thoroughness-list">
          ${crits.map((m) => {
            const did = state.casePerformedActions.has(m.key);
            return `<li class="${did ? 'th-done' : 'th-missed'}"><strong>${did ? '✓' : '⚠ Missed:'}</strong> ${escapeHtml(m.label)}</li>`;
          }).join('')}
        </ul>

        <div class="callout callout-info">
          <strong>Neuroanatomy</strong>
          ${c.explanation.anatomy.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br/>')}
        </div>

        <div class="callout callout-tip">
          <strong>Next Step</strong>
          ${escapeHtml(c.explanation.nextStep)}
        </div>

        <div class="btn-row">
          <button class="btn btn-sm" id="btnDebriefXray">⚡ X-Ray</button>
          <button class="btn btn-sm" id="btnRetryCase">Retry</button>
          <button class="btn btn-sm btn-primary" id="btnNextCase">Next Case →</button>
        </div>
      </div>
    `;
  }

  // === OCULAR QUICK-ACTION HELPERS ===
  function toggleSmartLiftLid() {
    const p = scene3d.pathology || {};
    const side = (p.leftPtosis && !p.rightPtosis) ? 'left' : 'right';
    const cur = side === 'left' ? scene3d.liftLeftLid : scene3d.liftRightLid;
    scene3d.setLiftLid(side, !cur);
    if (!cur) recordAction('lift_lid');
    syncHudButtons();
  }

  function triggerConvergenceWithFeedback() {
    recordAction('convergence');
    scene3d.setCameraPreset('eyes');
    scene3d.triggerConvergence();
    syncHudButtons();
    const p = scene3d.pathology;
    if (p.leftINO || p.rightINO || p.leftOneAndHalf || p.rightOneAndHalf) {
      emitExamResult('Convergence Test', 'Both eyes adduct smoothly to the nose with near miosis!', 'Intact convergence proves Medial Rectus works -> localizes lesion to MLF!', 'Convergence', true);
    } else if (p.rightCN3 || p.leftCN3) {
      const s = p.rightCN3 ? 'Right (OD)' : 'Left (OS)';
      emitExamResult('Convergence Test', `${s} eye fails to adduct; opposite eye converges.`, `${s} CN III medial rectus palsy.`, 'Convergence');
    } else {
      emitExamResult('Convergence Test', 'Smooth bilateral adduction with symmetric near pupillary miosis.', 'Intact midbrain vergence.', 'Convergence');
    }
  }

  function triggerSwingLightWithFeedback() {
    recordAction('penlight');
    recordAction('swing_light');
    scene3d.startSwingingFlashlight();
    syncHudButtons();
    const p = scene3d.pathology;
    let obj = 'Swinging OD ↔ OS: Both pupils constrict briskly (~2.1 mm) with no dilation.';
    let interp = 'No RAPD.';
    if (p.leftRAPD) { obj = 'Light in OD constricts both pupils; swinging to OS causes BOTH pupils to DILATE!'; interp = 'LEFT RAPD (Marcus Gunn) -> Left CN II afferent defect!'; }
    else if (p.rightRAPD) { obj = 'Light in OS constricts both pupils; swinging to OD causes BOTH pupils to DILATE!'; interp = 'RIGHT RAPD (Marcus Gunn) -> Right CN II afferent defect!'; }
    else if (p.rightPupilBlown) { obj = 'Right pupil remains fixed at 6.6 mm; left pupil constricts directly & consensually.'; interp = 'Right efferent CN III palsy.'; }
    else if (p.leftPupilBlown) { obj = 'Left pupil remains fixed at 6.6 mm; right pupil constricts directly & consensually.'; interp = 'Left efferent CN III palsy.'; }
    emitExamResult('Swinging Flashlight', obj, interp, 'Swinging Flashlight', true);
  }

  function triggerAltCoverWithFeedback() {
    recordAction('cover_test');
    const started = scene3d.startAlternateCover();
    syncHudButtons();
    if (!started) return;
    const p = scene3d.pathology;
    let obj = 'Alternating cover OD ↔ OS: Eyes remain steady with zero refixation shift.';
    let interp = 'Orthophoric; negative Test of Skew.';
    if (p.rightSkew || p.leftSkew) {
      const hi = p.rightSkew ? 'Right (OD)' : 'Left (OS)';
      obj = `Alternating cover OD ↔ OS: Brisk VERTICAL refixation saccade (${hi} shifts downward when uncovered)!`;
      interp = 'POSITIVE Test of Skew -> Central HINTS "INFARCT" sign!';
    } else if (p.rightCN4 || p.leftCN4) {
      const hi = p.rightCN4 ? 'Right (OD)' : 'Left (OS)';
      obj = `Alternating cover OD ↔ OS: ${hi} shifts downward to fixate when sound eye is occluded.`;
      interp = `${hi} hypertropia.`;
    } else if (p.leftCN6 || p.rightCN6) {
      const es = p.leftCN6 ? 'Left (OS)' : 'Right (OD)';
      obj = `Alternating cover OD ↔ OS: Outward horizontal refixation of ${es}.`;
      interp = `${es} esotropia.`;
    }
    emitExamResult('Alternate Cover Test', obj, interp, 'Alternate Cover', true);
  }

  function triggerSustainedUpgazeWithFeedback() {
    recordAction('sustained_upgaze');
    scene3d.startSustainedUpgazeTest();
    syncHudButtons();
    const p = scene3d.pathology;
    if (p.myastheniaGravis) {
      emitExamResult('Sustained Upgaze (4s)', 'Upper lids droop progressively during upgaze, followed by an upward lid twitch on returning to primary gaze!', 'Fatigable ptosis + Cogan lid twitch -> Ocular Myasthenia Gravis!', 'Sustained Upgaze', true);
    } else {
      emitExamResult('Sustained Upgaze (4s)', 'Lids maintain steady elevation with no droop or lid twitch.', 'No NMJ fatigability.', 'Sustained Upgaze');
    }
  }

  // === GLOBAL DOCK & KEYBOARD CONTROLS ===
  function syncCamButtons(activeCam) {
    const cam = activeCam || (scene3d && scene3d.activeCamPreset) || 'front';
    document.querySelectorAll('[data-cam]').forEach((b) => b.classList.toggle('active', b.dataset.cam === cam));
  }

  function syncHudButtons() {
    if (!scene3d) return;
    document.getElementById('btnToggleXray').classList.toggle('active', scene3d.xrayMode);
    document.querySelectorAll('.tool-btn').forEach((b) => b.classList.toggle('active', b.dataset.tool === scene3d.activeTool));

    // Contextual stage dock disclosure: show ONLY the 1-2 quick pills matching the active hand tool!
    const tool = scene3d.activeTool;
    const isMouthCam = scene3d.activeCamPreset === 'mouth';
    const p = scene3d.pathology || {};
    const hasPtosis = !!(p.rightPtosis || p.leftPtosis || scene3d.liftRightLid || scene3d.liftLeftLid);

    const btnAutoH = document.getElementById('btnAutoH');
    const btnConv = document.getElementById('btnConvergence');
    const btnSwing = document.getElementById('btnSwingLight');
    const btnAlt = document.getElementById('btnAltCover');
    const btnDockAhh = document.getElementById('btnDockSayAhh');
    const btnDockTongue = document.getElementById('btnDockTongue');
    const btnLift = document.getElementById('btnLiftLidToggle');

    btnAutoH.style.display = (!isMouthCam && tool === 'finger') ? '' : 'none';
    btnConv.style.display = (!isMouthCam && tool === 'finger') ? '' : 'none';
    btnSwing.style.display = (tool === 'penlight') ? '' : 'none';
    btnAlt.style.display = (tool === 'occluder') ? '' : 'none';
    btnDockAhh.style.display = isMouthCam ? '' : 'none';
    btnDockTongue.style.display = isMouthCam ? '' : 'none';
    btnLift.style.display = (!isMouthCam && hasPtosis) ? '' : 'none';

    btnAutoH.classList.toggle('active', scene3d.autoHActive);
    btnAlt.classList.toggle('active', scene3d.altCoverActive);
    btnDockAhh.classList.toggle('active', scene3d.maneuver.sayAhh > 0.5);
    btnDockTongue.classList.toggle('active', scene3d.maneuver.tongueOut > 0.5);
    btnLift.classList.toggle('active', scene3d.liftRightLid || scene3d.liftLeftLid);
    syncCamButtons(scene3d.activeCamPreset);
  }

  function switchMode(mode) {
    state.mode = mode;
    cn2ScopeModal.classList.add('hidden');
    document.querySelectorAll('.mode-tab').forEach((t) => {
      const isAct = t.dataset.mode === mode;
      t.classList.toggle('active', isAct);
      t.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });

    if (mode === 'guided') {
      applySandboxDeficits();
      scene3d.setXRay(false);
      scene3d.setCameraPreset('front');
      syncHudButtons();
      renderGuidedMode();
    } else if (mode === 'eyelab') {
      state.eyeLabBlindMystery = null;
      state.eyeLabMysteryRevealed = false;
      const preset = DATA.PATHOLOGY_PRESETS[state.eyeLabPreset] || DATA.PATHOLOGY_PRESETS.normal;
      scene3d.setPathology(preset.state);
      scene3d.setCameraPreset('eyes');
      scene3d.setXRay(false);
      syncHudButtons();
      renderEyeLabMode();
    } else if (mode === 'drills') {
      scene3d.setPathology({});
      scene3d.setXRay(false);
      scene3d.setCameraPreset('front');
      syncHudButtons();
      renderDrillsMode();
    } else if (mode === 'cases') {
      loadClinicalCase(state.activeCaseIndex);
    }
  }

  function bindGlobalControls() {
    document.querySelectorAll('.mode-tab[data-mode]').forEach((tab) => {
      tab.addEventListener('click', () => switchMode(tab.dataset.mode));
    });

    document.querySelectorAll('[data-cam]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cam = btn.dataset.cam;
        scene3d.setCameraPreset(cam);
        if (cam === 'mouth') {
          scene3d.maneuver.jawOpen = 1.05;
          scene3d.maneuver.sayAhh = 0;
          scene3d.maneuver.tongueOut = 0;
        } else {
          scene3d.maneuver.jawOpen = 0;
          scene3d.maneuver.sayAhh = 0;
          scene3d.maneuver.tongueOut = 0;
        }
        syncHudButtons();
      });
    });

    document.getElementById('btnDockSayAhh').addEventListener('click', () => {
      if (scene3d.maneuver.sayAhh > 0.5) {
        scene3d.maneuver.sayAhh = 0;
        scene3d.maneuver.jawOpen = 1.05;
      } else {
        scene3d.maneuver.tongueOut = 0;
        performManeuver('say_ahh');
      }
      syncHudButtons();
    });

    document.getElementById('btnDockTongue').addEventListener('click', () => {
      if (scene3d.maneuver.tongueOut > 0.5) {
        scene3d.maneuver.tongueOut = 0;
        scene3d.maneuver.jawOpen = 1.05;
      } else {
        scene3d.maneuver.sayAhh = 0;
        performManeuver('tongue_out');
      }
      syncHudButtons();
    });

    document.getElementById('btnToggleXray').addEventListener('click', () => {
      if (isBlindExamActive() && !scene3d.xrayMode) {
        showToast('X-Ray Locked in Blind Exam', 'Submit your diagnosis (or click Reveal) before opening the 3D Orbital Muscle X-Ray.');
        return;
      }
      scene3d.setXRay(!scene3d.xrayMode);
      if (scene3d.xrayMode) scene3d.setCameraPreset('xray');
      syncHudButtons();
    });

    document.querySelectorAll('.tool-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        scene3d.setTool(btn.dataset.tool);
        if (btn.dataset.tool === 'occluder') recordAction('cover_test');
        if (btn.dataset.tool === 'penlight') recordAction('penlight');
        syncHudButtons();
      });
    });

    document.getElementById('btnAutoH').addEventListener('click', () => {
      if (scene3d.autoHActive) scene3d.stopAutoHTest();
      else {
        scene3d.setCameraPreset('eyes');
        scene3d.startAutoHTest();
        recordAction('h_test');
        logCaseFinding('H-Test: Tracked target across all 6 cardinal gazes.');
      }
      syncHudButtons();
    });

    document.getElementById('btnConvergence').addEventListener('click', triggerConvergenceWithFeedback);
    document.getElementById('btnSwingLight').addEventListener('click', triggerSwingLightWithFeedback);
    document.getElementById('btnAltCover').addEventListener('click', triggerAltCoverWithFeedback);
    document.getElementById('btnLiftLidToggle').addEventListener('click', toggleSmartLiftLid);

    document.getElementById('toastClose').addEventListener('click', () => findingToast.classList.add('hidden'));
    document.getElementById('btnCloseScope').addEventListener('click', () => cn2ScopeModal.classList.add('hidden'));

    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape') { cn2ScopeModal.classList.add('hidden'); findingToast.classList.add('hidden'); return; }
      if (e.key === '1') switchMode('guided');
      else if (e.key === '2') switchMode('eyelab');
      else if (e.key === '3') switchMode('drills');
      else if (e.key === '4') switchMode('cases');
      else if (e.key === 'x' || e.key === 'X') document.getElementById('btnToggleXray').click();
      else if (e.key === 'p' || e.key === 'P') { scene3d.setTool('penlight'); recordAction('penlight'); syncHudButtons(); }
      else if (e.key === 'o' || e.key === 'O') {
        if (scene3d.activeTool !== 'occluder') scene3d.setOccludedEye('right');
        else if (scene3d.occludedSide === 'right') scene3d.setOccludedEye('left');
        else scene3d.setTool('finger');
        recordAction('cover_test');
        syncHudButtons();
      } else if (e.key === ' ') { e.preventDefault(); document.getElementById('btnAutoH').click(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); scene3d.setGaze(-1, scene3d.targetGaze.y, 0); recordAction('h_test'); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); scene3d.setGaze(1, scene3d.targetGaze.y, 0); recordAction('h_test'); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); scene3d.setGaze(scene3d.targetGaze.x, 1, 0); recordAction('h_test'); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); scene3d.setGaze(scene3d.targetGaze.x, -1, 0); recordAction('h_test'); }
      else if (e.key === '0' || e.key === '.') scene3d.setGaze(0, 0, 0);
    });
  }

  function initPWA() {
    const canSW = 'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' ||
       window.location.hostname === 'localhost' ||
       window.location.hostname === '127.0.0.1');
    if (canSW) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    let deferredPrompt = null;
    const btnInstall = document.getElementById('btnInstallPwa');
    if (!btnInstall) return;

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      btnInstall.style.display = '';
    });

    btnInstall.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      btnInstall.style.display = 'none';
    });

    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      btnInstall.style.display = 'none';
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    updateSolvedBadge();
    init3D();
    bindGlobalControls();
    initPWA();
    switchMode('guided');
  });
})();
