// Clinical reference data for Cranial Nerves I–XII, Extraocular Muscle Biomechanics,
// HINTS & Cover-Uncover Neuro-Ophthalmology, Bilateral Sandbox, Drills, and 15 Clinical Cases.

window.CN_DATA = (function () {
  const CRANIAL_NERVES = [
    {
      num: 1,
      roman: 'I',
      name: 'Olfactory',
      modality: 'S',
      modalityLabel: 'Special Sensory (Smell)',
      brainstem: 'Cerebrum (Olfactory Bulb)',
      foramen: 'Cribriform plate of ethmoid',
      bedsideGroup: 'Smell & Vision',
      camera: 'front',
      primaryAction: 'Smell',
      bedsideTest: 'Confirm nasal airway patency; occlude one nostril at a time and present a non-irritating odorant (coffee, vanilla, cloves) with eyes closed.',
      commonMistake: 'Using ammonia salts or alcohol swabs—those stimulate CN V1/V2 trigeminal nociceptors even in complete anosmia!',
      clinicalPearls: [
        'Unilateral anosmia + ipsilateral optic atrophy + contralateral papilledema = Foster Kennedy syndrome (olfactory groove meningioma).',
        'Post-traumatic anosmia follows coup-contrecoup shearing of olfactory fila across the cribriform plate; hyposmia is also an early prodrome of Parkinson and Alzheimer disease.'
      ],
      maneuvers: ['smell_test']
    },
    {
      num: 2,
      roman: 'II',
      name: 'Optic',
      modality: 'S',
      modalityLabel: 'Special Sensory (Vision)',
      brainstem: 'Diencephalon (LGN)',
      foramen: 'Optic canal',
      bedsideGroup: 'Smell & Vision',
      camera: 'eyes',
      primaryAction: 'Visual acuity, visual fields, color vision, afferent pupillary light reflex',
      bedsideTest: 'Test best-corrected acuity per eye, red desaturation, 4-quadrant confrontation visual fields, swinging flashlight test (RAPD), and direct ophthalmoscopy (fundus).',
      commonMistake: 'Skipping the swinging flashlight test or pausing too long in ambient light, missing a subtle Relative Afferent Pupillary Defect (Marcus Gunn pupil).',
      clinicalPearls: [
        'A unilateral CN II lesion NEVER causes resting anisocoria because pretectal pupillary projections are bilateral.',
        'RAPD localizes to unilateral/asymmetric pre-chiasmal optic nerve or severe retinal disease.',
        'Bitemporal hemianopia = optic chiasm (pituitary adenoma); Homonymous hemianopia = retrochiasmal (optic tract, Meyer loop/parietal radiation, or calcarine cortex).'
      ],
      maneuvers: ['visual_fields', 'penlight_swing', 'fundoscopy']
    },
    {
      num: 3,
      roman: 'III',
      name: 'Oculomotor',
      modality: 'M',
      modalityLabel: 'Somatic Motor + Parasympathetic',
      brainstem: 'Midbrain (Superior colliculus)',
      foramen: 'Superior orbital fissure',
      bedsideGroup: 'Ocular Motility & Pupils',
      camera: 'eyes',
      primaryAction: 'SR, IR, MR, IO + Levator palpebrae + Pupillary sphincter (Edinger-Westphal)',
      bedsideTest: 'Inspect lid height (ptosis) & resting pupil size; lift ptotic lid if needed; test H-pattern, convergence, cover-uncover, and direct/consensual light reflexes.',
      commonMistake: 'Missing a surgical PCom aneurysm by failing to check pupil reactivity closely or failing to lift a completely ptotic eyelid to unmask "down-and-out" deviation.',
      clinicalPearls: [
        'Complete CN III palsy: severe ptosis + eye "down and out" (unopposed LR [VI] and SO [IV]) +/- dilated unreactive pupil.',
        'Parasympathetic pupillomotor fibers travel superficially along the dorsomedial nerve -> compressed early by PCom aneurysm or uncal herniation.',
        'Microvascular ischemia (diabetes/HTN) affects central vasa nervorum, typically sparing outer pial-supplied pupillomotor fibers.'
      ],
      maneuvers: ['h_test', 'convergence', 'penlight_swing', 'ptosis_check']
    },
    {
      num: 4,
      roman: 'IV',
      name: 'Trochlear',
      modality: 'M',
      modalityLabel: 'Somatic Motor',
      brainstem: 'Midbrain (Dorsal exit! Inferior colliculus)',
      foramen: 'Superior orbital fissure',
      bedsideGroup: 'Ocular Motility & Pupils',
      camera: 'eyes',
      primaryAction: 'Superior Oblique (Intorsion + Depression in adduction)',
      bedsideTest: 'Test depression in adduction ("down and in"), perform Cover/Alternate Cover for hypertropia, and run Parks-Bielschowsky 3-step head-tilt test.',
      commonMistake: 'Testing depression in abduction (which isolates Inferior Rectus [III]) instead of adduction, or overlooking a subtle chronic contralateral head tilt.',
      clinicalPearls: [
        'Only cranial nerve that exits dorsally from the brainstem and completely decussates in the superior medullary velum.',
        'Parks-Bielschowsky 3-step: Ipsilateral hypertropia worsens on CONTRALATERAL gaze (adduction) and IPSILATERAL head tilt.',
        'Patients complain of vertical/tilted diplopia walking downstairs or reading, relieved by tilting the head AWAY from the paretic side.'
      ],
      maneuvers: ['h_test', 'head_tilt', 'cover_test']
    },
    {
      num: 5,
      roman: 'V',
      name: 'Trigeminal',
      modality: 'B',
      modalityLabel: 'General Sensory (V1–V3) + Motor (V3 Mastication)',
      brainstem: 'Pons (Lateral)',
      foramen: 'V1: SOF | V2: F. rotundum | V3: F. ovale',
      bedsideGroup: 'Face & Cornea',
      camera: 'front',
      primaryAction: 'Facial sensation (V1/V2/V3), corneal reflex afferent, mastication',
      bedsideTest: 'Compare light touch & pinprick across V1 (forehead), V2 (cheek), V3 (chin—sparing angle of mandible = C2/C3). Test corneal blink reflex (V1). Palpate masseters & open jaw.',
      commonMistake: 'Testing the angle of the mandible as V3 (innervated by C2/C3 great auricular nerve!) or touching conjunctiva/sclera in the patient\'s line of sight.',
      clinicalPearls: [
        'Lateral pterygoids protrude and open the mandible; unilateral V3 motor weakness deviates the open jaw TOWARD the lesion.',
        'Loss of direct AND consensual corneal blink when touching one eye localizes to ipsilateral CN V1 afferent loss.'
      ],
      maneuvers: ['v_sensory', 'corneal_reflex', 'jaw_open']
    },
    {
      num: 6,
      roman: 'VI',
      name: 'Abducens',
      modality: 'M',
      modalityLabel: 'Somatic Motor',
      brainstem: 'Pontomedullary junction (Medial)',
      foramen: 'Superior orbital fissure',
      bedsideGroup: 'Ocular Motility & Pupils',
      camera: 'eyes',
      primaryAction: 'Lateral Rectus (Abduction)',
      bedsideTest: 'Check primary alignment (esotropia), full lateral abduction ("buried lateral sclera"), and Cover-Uncover refixation.',
      commonMistake: 'Confusing a peripheral/fascicular CN VI palsy (isolated ipsilateral abduction deficit) with a CN VI nuclear/PPRF lesion (ipsilateral conjugate gaze palsy of BOTH eyes!).',
      clinicalPearls: [
        'Classic "false localizing sign" of elevated ICP due to downward traction over the petrous apex in Dorello canal—always check fundoscopy for papilledema!',
        'Causes uncrossed horizontal diplopia worse at distance and on gaze toward the paretic lateral rectus.'
      ],
      maneuvers: ['h_test', 'cover_test']
    },
    {
      num: 7,
      roman: 'VII',
      name: 'Facial',
      modality: 'B',
      modalityLabel: 'Motor (Facial expression, stapedius) + Taste (ant 2/3) + Parasympathetic',
      brainstem: 'Pontomedullary junction (CPA)',
      foramen: 'Internal acoustic meatus -> Stylomastoid foramen',
      bedsideGroup: 'Face & Cornea',
      camera: 'front',
      primaryAction: 'Forehead wrinkle, orbicularis oculi closure, smile, corneal efferent',
      bedsideTest: 'Inspect nasolabial folds and blink symmetry. Ask patient to raise eyebrows high, squeeze eyes tightly shut against resistance, puff cheeks, and show teeth/smile.',
      commonMistake: 'Skipping the forehead! Cortical/subcortical UMN stroke spares the forehead (bilateral corticobulbar innervation), whereas LMN Bell palsy paralyzes upper AND lower ipsilateral face.',
      clinicalPearls: [
        'Corneal reflex dissociation in LMN CN VII palsy: touching ipsilateral cornea fails to blink ipsilaterally, but briskly blinks the CONTRALATERAL eye.',
        'Associated stapedius paralysis causes hyperacusis; chorda tympani involvement impairs anterior 2/3 tongue taste.'
      ],
      maneuvers: ['raise_brows', 'close_eyes', 'smile_test', 'corneal_reflex']
    },
    {
      num: 8,
      roman: 'VIII',
      name: 'Vestibulocochlear',
      modality: 'S',
      modalityLabel: 'Special Sensory (Hearing & Vestibular VOR)',
      brainstem: 'Pontomedullary junction (CPA)',
      foramen: 'Internal acoustic meatus',
      bedsideGroup: 'Hearing & Balance',
      camera: 'front',
      primaryAction: 'Audition (cochlear) & Vestibulo-Ocular Reflex / Balance (vestibular)',
      bedsideTest: 'Screen whispered voice/finger rub; perform 512 Hz Weber & Rinne tests. In acute vertigo, perform HINTS: Head Impulse Test (VOR), Gaze Nystagmus, and Test of Skew (Alt Cover).',
      commonMistake: 'Using a 128 Hz vibration fork instead of 512 Hz, or misinterpreting a NORMAL Head Impulse Test in acute continuous vertigo as benign—a normal HIT in AVS strongly suggests central stroke!',
      clinicalPearls: [
        'SNHL: Weber lateralizes to NORMAL ear, Rinne positive (AC > BC). Conductive HL: Weber lateralizes to AFFECTED ear, Rinne negative (BC >= AC).',
        'HINTS "INFARCT" signs (any 1 = central stroke until proven otherwise): Impulse Normal, Fast-phase Alternating (direction-changing nystagmus), Refixation on Cover Test (Skew).'
      ],
      maneuvers: ['weber_rinne', 'head_impulse', 'cover_test']
    },
    {
      num: 9,
      roman: 'IX',
      name: 'Glossopharyngeal',
      modality: 'B',
      modalityLabel: 'Sensory (post 1/3 tongue, pharynx, carotid sinus) + Motor (stylopharyngeus) + Parotid',
      brainstem: 'Medulla (Postolivary sulcus)',
      foramen: 'Jugular foramen',
      bedsideGroup: 'Oropharynx & Bulbar',
      camera: 'mouth',
      primaryAction: 'Afferent gag reflex, posterior pharyngeal sensation, posterior 1/3 taste',
      bedsideTest: 'Assess alongside CN X: compare left vs. right posterior pharyngeal wall/tonsillar pillar sensation and gag reflex symmetry.',
      commonMistake: 'Over-interpreting bilaterally reduced gag in healthy adults; unilateral absence + palatal asymmetry is the true localizing finding.',
      clinicalPearls: [
        'Afferent limb of the gag reflex is CN IX; efferent motor elevation is CN X.',
        'Traverses the jugular foramen with CN X and CN XI (Vernet syndrome).'
      ],
      maneuvers: ['say_ahh']
    },
    {
      num: 10,
      roman: 'X',
      name: 'Vagus',
      modality: 'B',
      modalityLabel: 'Motor (palate, pharynx, larynx) + Visceral Parasympathetic + Sensory',
      brainstem: 'Medulla (Postolivary sulcus)',
      foramen: 'Jugular foramen',
      bedsideGroup: 'Oropharynx & Bulbar',
      camera: 'mouth',
      primaryAction: 'Soft palate elevation, vocal fold abduction/phonation, efferent gag',
      bedsideTest: 'Listen for hoarseness, nasal dysarthria, or weak cough. Inspect open oropharynx during "Ahh" for symmetric palatal arch rise and midline uvula.',
      commonMistake: 'Reversing uvula direction: intact levator veli palatini pulls the uvula UP and AWAY from a unilateral CN X lesion.',
      clinicalPearls: [
        'Curtain sign: paralyzed hemipalate hangs low while uvula swings toward the healthy side.',
        'Lateral medullary (Wallenberg) syndrome damages nucleus ambiguus (CN IX/X) -> dysphagia, hoarseness, ipsilateral decreased gag, plus ipsilateral Horner & V sensory loss.'
      ],
      maneuvers: ['say_ahh']
    },
    {
      num: 11,
      roman: 'XI',
      name: 'Spinal Accessory',
      modality: 'M',
      modalityLabel: 'Somatic Motor',
      brainstem: 'Cervical cord C1–C5 (ascends foramen magnum, exits jugular foramen)',
      foramen: 'Jugular foramen',
      bedsideGroup: 'Neck & Tongue',
      camera: 'neck',
      primaryAction: 'Sternocleidomastoid (contralateral head rotation) & Trapezius (ipsilateral shrug)',
      bedsideTest: 'Have patient turn chin LEFT against resistance while inspecting/palpating RIGHT SCM; turn RIGHT for LEFT SCM. Shrug both shoulders against downward resistance.',
      commonMistake: 'Forgetting SCM contralateral mechanics: the RIGHT SCM pulls the right mastoid forward to turn the chin to the LEFT!',
      clinicalPearls: [
        'Rule: Turn AWAY from the SCM being tested; shrug IPSILATERAL for Trapezius.',
        'Vulnerable to iatrogenic injury in the posterior cervical triangle.'
      ],
      maneuvers: ['head_turn_left', 'head_turn_right', 'shrug_shoulders']
    },
    {
      num: 12,
      roman: 'XII',
      name: 'Hypoglossal',
      modality: 'M',
      modalityLabel: 'Somatic Motor',
      brainstem: 'Medulla (Preolivary sulcus)',
      foramen: 'Hypoglossal canal',
      bedsideGroup: 'Neck & Tongue',
      camera: 'mouth',
      primaryAction: 'Intrinsic & extrinsic tongue muscles (genioglossus protrudes contralaterally)',
      bedsideTest: 'First inspect tongue AT REST on floor of mouth for atrophy & fasciculations. Then ask patient to protrude tongue straight out and press into each cheek.',
      commonMistake: 'Calling normal tremor of a protruded tongue "fasciculations"—true fasciculations must be assessed with the tongue resting relaxed inside the mouth.',
      clinicalPearls: [
        'Tongue "licks the lesion": unopposed healthy genioglossus pushes the protruded tongue TOWARD the weak LMN side.',
        'Directional triad: Jaw (V3) & Tongue (XII) deviate TOWARD the lesion; Uvula (X) deviates AWAY from the lesion.'
      ],
      maneuvers: ['tongue_out']
    }
  ];

  const EOM_MUSCLES = {
    LR: {
      code: 'LR',
      name: 'Lateral Rectus',
      nerve: 'CN VI (Abducens)',
      primary: 'Abduction',
      secondary: 'None',
      tertiary: 'None',
      clinicalTest: 'Look straight LATERALLY (outward)',
      yoke: 'Contralateral Medial Rectus',
      axisNote: 'Pulls strictly in the horizontal plane along the temporal globe equator.',
      color: '#38bdf8'
    },
    MR: {
      code: 'MR',
      name: 'Medial Rectus',
      nerve: 'CN III (Oculomotor)',
      primary: 'Adduction',
      secondary: 'None',
      tertiary: 'None',
      clinicalTest: 'Look straight MEDIALLY (inward) + test Convergence',
      yoke: 'Contralateral Lateral Rectus',
      axisNote: 'Strongest rectus muscle; driven via MLF during conjugate gaze and directly via midbrain vergence neurons during convergence.',
      color: '#22d3ee'
    },
    SR: {
      code: 'SR',
      name: 'Superior Rectus',
      nerve: 'CN III (Oculomotor)',
      primary: 'Elevation (maximal in abduction)',
      secondary: 'Intorsion',
      tertiary: 'Adduction',
      clinicalTest: 'ABDUCT eye first (23°), then look UP ("up and out")',
      yoke: 'Contralateral Inferior Oblique',
      axisNote: 'Orbital apex sits 23° nasal to the optical axis -> 23° abduction aligns visual axis directly with SR pull for pure elevation.',
      color: '#34d399'
    },
    IR: {
      code: 'IR',
      name: 'Inferior Rectus',
      nerve: 'CN III (Oculomotor)',
      primary: 'Depression (maximal in abduction)',
      secondary: 'Extorsion',
      tertiary: 'Adduction',
      clinicalTest: 'ABDUCT eye first (23°), then look DOWN ("down and out")',
      yoke: 'Contralateral Superior Oblique',
      axisNote: 'Aligns with visual axis in 23° abduction -> pure depressor in abducted gaze.',
      color: '#fbbf24'
    },
    SO: {
      code: 'SO',
      name: 'Superior Oblique',
      nerve: 'CN IV (Trochlear)',
      primary: 'Intorsion (in primary/abducted gaze)',
      secondary: 'Depression (maximal in adduction!)',
      tertiary: 'Abduction',
      clinicalTest: 'ADDUCT eye first, then look DOWN ("down and in") + Bielschowsky Head Tilt',
      yoke: 'Contralateral Inferior Rectus',
      axisNote: 'Loops through the superomedial trochlea pulley and inserts posterolaterally behind the equator at 51°. Adduction turns SO into a pure depressor.',
      color: '#f472b6'
    },
    IO: {
      code: 'IO',
      name: 'Inferior Oblique',
      nerve: 'CN III (Oculomotor)',
      primary: 'Extorsion',
      secondary: 'Elevation (maximal in adduction!)',
      tertiary: 'Abduction',
      clinicalTest: 'ADDUCT eye first, then look UP ("up and in")',
      yoke: 'Contralateral Superior Rectus',
      axisNote: 'Originates at anteromedial orbital floor and courses 51° posterolaterally beneath IR. Adduction aligns IO as a pure elevator.',
      color: '#a78bfa'
    }
  };

  // Eye Muscle & Vestibular Mastery Lab Presets
  const PATHOLOGY_PRESETS = {
    normal: {
      id: 'normal',
      title: 'Normal Ocular Motility & Vestibular Exam',
      shortLabel: '✓ Normal',
      eyeLab: true,
      description: 'Conjugate 9-gaze tracking, orthophoric on Cover/Alternate Cover, intact convergence, brisk symmetric 3.5 mm pupils, intact VOR on Head Impulse.',
      keyMechanism: 'Balanced Hering & Sherrington innervation across CN II, III, IV, VI, MLF, PPRF, sympathetic chain, and bilateral semicircular canal VOR pathways.',
      diplopiaNote: 'Single fused binocular vision in all fields of gaze.',
      state: {}
    },
    cn3_surgical_right: {
      id: 'cn3_surgical_right',
      title: 'Right CN III Palsy (Pupil-Involving / Compressive)',
      shortLabel: 'R CN III (Pupil+)',
      eyeLab: true,
      side: 'right',
      description: 'Severe right ptosis, right eye "down and out", impaired adduction/elevation/depression, and fixed dilated 6.6 mm right pupil.',
      keyMechanism: 'Compressive aneurysm (PCom) damages superficial dorsomedial parasympathetic pupillomotor fibers plus somatic motor axons.',
      diplopiaNote: 'Crossed horizontal + vertical diplopia unmasked when right ptotic lid is lifted; resolves when either eye is occluded.',
      state: { rightCN3: true, rightPupilBlown: true, rightPtosis: 0.85 }
    },
    cn3_microvascular_left: {
      id: 'cn3_microvascular_left',
      title: 'Left CN III Palsy (Pupil-Sparing / Microvascular)',
      shortLabel: 'L CN III (Pupil-Sparing)',
      eyeLab: true,
      side: 'left',
      description: 'Left ptosis and "down and out" deviation with paralyzed MR/SR/IR/IO, while left pupil stays 3.5 mm and briskly reactive.',
      keyMechanism: 'Endoneurial vasa nervorum ischemia infarcts central motor fibers while sparing pial-nourished peripheral parasympathetic fibers.',
      diplopiaNote: 'Crossed oblique diplopia on lifting left lid; intact pupillary constriction.',
      state: { leftCN3: true, leftPupilBlown: false, leftPtosis: 0.78 }
    },
    cn4_right: {
      id: 'cn4_right',
      title: 'Right CN IV (Trochlear) Palsy',
      shortLabel: 'R CN IV (SO)',
      eyeLab: true,
      side: 'right',
      description: 'Right hypertropia (worse in left gaze and RIGHT head tilt), impaired right depression in adduction, extorted right globe, compensatory LEFT head tilt.',
      keyMechanism: 'Right SO paralysis leaves IO unopposed (hypertropia + extorsion). Right head tilt recruits right intorters (SO + SR); unopposed SR elevates OD further!',
      diplopiaNote: 'Vertical & torsional diplopia: higher right eye projects the LOWER, tilted false image—worst looking down-and-left or tilting head right.',
      state: { rightCN4: true, defaultHeadTilt: -14 }
    },
    cn6_left: {
      id: 'cn6_left',
      title: 'Left CN VI (Abducens) Palsy',
      shortLabel: 'L CN VI (LR)',
      eyeLab: true,
      side: 'left',
      description: 'Left esotropia in primary gaze with inability to abduct OS past midline on leftward gaze; Cover-Uncover of OD forces OS lateral refixation.',
      keyMechanism: 'Left Lateral Rectus paralysis leaves Left Medial Rectus unopposed -> resting esotropia and abduction failure.',
      diplopiaNote: 'Uncrossed horizontal diplopia maximal on LEFT gaze and at distance.',
      state: { leftCN6: true }
    },
    ino_left: {
      id: 'ino_left',
      title: 'Left Internuclear Ophthalmoplegia (INO)',
      shortLabel: 'Left INO (MLF)',
      eyeLab: true,
      side: 'left',
      description: 'Rightward gaze shows failed LEFT adduction + RIGHT abducting nystagmus, whereas CONVERGENCE adducts both eyes smoothly!',
      keyMechanism: 'Left MLF lesion disconnects right CN VI interneurons from left CN III MR subnucleus; midbrain vergence fibers bypass MLF.',
      diplopiaNote: 'Horizontal diplopia on RIGHT gaze; single fused vision on near convergence.',
      state: { leftINO: true }
    },
    one_and_half_left: {
      id: 'one_and_half_left',
      title: 'Left One-and-a-Half Syndrome (PPRF + MLF)',
      shortLabel: 'One-and-a-Half (L)',
      eyeLab: true,
      side: 'left',
      description: 'Complete paralysis of LEFT conjugate gaze (neither eye moves left) + Left INO on RIGHT gaze (only RIGHT eye abducts, with nystagmus!). Convergence preserved.',
      keyMechanism: 'Dorsal pontine tegmentum lesion (stroke/MS) damages Left PPRF/CN VI nucleus ("one" gaze) + ipsilateral Left MLF ("half" gaze).',
      diplopiaNote: 'Exotropic/horizontal diplopia on rightward gaze; vertical movements and convergence remain intact.',
      state: { leftOneAndHalf: true }
    },
    myasthenia: {
      id: 'myasthenia',
      title: 'Ocular Myasthenia Gravis (NMJ Fatigability)',
      shortLabel: 'Myasthenia Gravis',
      eyeLab: true,
      side: 'bilateral',
      description: 'Asymmetric ptosis that worsens visibly during sustained upgaze (↑) + Cogan lid twitch on returning to primary gaze + variable gaze drift; pupils 100% normal.',
      keyMechanism: 'Postsynaptic AChR autoantibodies deplete safety factor during sustained firing; brief rest in downgaze restores ACh release -> transient Cogan lid overshoot.',
      diplopiaNote: 'Variable binocular diplopia that worsens with sustained eccentric/upward gaze.',
      state: { myastheniaGravis: true, rightPtosis: 0.30, leftPtosis: 0.14 }
    },
    skew_right: {
      id: 'skew_right',
      title: 'Right Skew Deviation (Supranuclear Vertical Strabismus)',
      shortLabel: 'Skew Deviation (R)',
      eyeLab: true,
      side: 'right',
      description: 'Comitant vertical misalignment (Right hypertropia) unmasked by crisp vertical refixation jumps on Alternate Cover Test (⇄ Alt Cover).',
      keyMechanism: 'Asymmetric utricular-ocular / brainstem-cerebellar graviceptive input via MLF—a cardinal "HINTS+" sign of posterior circulation stroke.',
      diplopiaNote: 'Vertical diplopia across gazes; unlike CN IV palsy, typically comitant and often accompanied by ocular tilt reaction (in-torsion of hypertropic eye).',
      state: { rightSkew: true }
    },
    vestibular_neuritis_right: {
      id: 'vestibular_neuritis_right',
      title: 'Right Vestibular Neuritis (Peripheral HINTS)',
      shortLabel: 'Vestib Neuritis (R)',
      eyeLab: true,
      side: 'right',
      description: 'Unidirectional left-beating jerk nystagmus (worse on left gaze) + POSITIVE Right Head Impulse Test (catch-up saccade!) + NO Skew on Alt Cover.',
      keyMechanism: 'Acute right CN VIII vestibular hypofunction creates tonic imbalance (eyes drift right, beat left) and breaks right horizontal canal VOR on rightward head thrust.',
      diplopiaNote: 'Illusion of environmental spinning (oscillopsia/vertigo), but NO vertical skew diplopia.',
      state: { rightVestibularNeuritis: true }
    },
    central_hints_stroke: {
      id: 'central_hints_stroke',
      title: 'Central Acute Vestibular Syndrome (Central HINTS+)',
      shortLabel: 'Central HINTS Stroke',
      eyeLab: true,
      side: 'right',
      description: 'NORMAL Head Impulse Test bilaterally + Direction-Changing Gaze-Evoked Nystagmus + POSITIVE Vertical Skew on Alternate Cover ("INFARCT"!).',
      keyMechanism: 'Brainstem/cerebellar (AICA/PICA) stroke spares the 3-neuron peripheral VOR reflex arc (HIT looks "normal"!) while damaging gaze-holding integrator (NPH/flocculus) and otolith skew pathways.',
      diplopiaNote: 'Vertical diplopia from skew deviation + gaze-evoked oscillopsia.',
      state: { centralNystagmus: true, rightSkew: true }
    },
    horner_right: {
      id: 'horner_right',
      title: 'Right Horner Syndrome (Oculosympathetic Palsy)',
      shortLabel: 'Horner (R)',
      eyeLab: true,
      side: 'right',
      description: 'Mild right ptosis (1–2 mm Müller muscle) + right miosis (2.1 mm pupil, worse in dark) with FULL extraocular motility.',
      keyMechanism: '3-neuron sympathetic disruption (hypothalamus -> C8-T2 -> superior cervical ganglion -> internal carotid plexus).',
      diplopiaNote: 'Single binocular vision (no EOM weakness).',
      state: { rightHorner: true, rightPtosis: 0.28 }
    },
    rapd_left: {
      id: 'rapd_left',
      title: 'Left Optic Neuropathy (Left RAPD / Marcus Gunn)',
      shortLabel: 'Left CN II (RAPD)',
      eyeLab: true,
      side: 'left',
      description: 'Equal resting pupils; swinging penlight from OD to OS causes paradoxical bilateral pupillary DILATION! Central scotoma & red desaturation OS.',
      keyMechanism: 'Reduced left CN II afferent signal to bilateral pretectal olivary nuclei produces relative release dilation when illuminated after healthy OD.',
      diplopiaNote: 'Monocular central blur/scotoma OS; no binocular diplopia.',
      state: {
        leftRAPD: true,
        acuityLeft: '20/200',
        colorLeft: '2/14 Ishihara (red washed out)',
        fieldLeft: 'central_scotoma',
        fundusLeft: 'temporal_pallor'
      }
    }
  };

  // Compact Bilateral Sandbox Catalog (20 items -> generates full bilateral NERVE_DEFICITS)
  const SANDBOX_ITEMS = [
    {
      groupKey: 'cn1_anosmia',
      cn: 'I',
      label: 'CN I: Anosmia',
      sides: ['R', 'L'],
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Olfactory Loss (Anosmia — CN I)`,
        howToTest: 'Click "CN I Smell" to test each occluded nostril with non-irritating coffee odorant.',
        explanation: `Unilateral ${s === 'R' ? 'right' : 'left'} cribriform plate / olfactory bulb lesion abolishes odor identification in that nostril while sparing trigeminal irritation.`,
        state: s === 'R' ? { rightAnosmia: true } : { leftAnosmia: true }
      })
    },
    {
      groupKey: 'cn2_rapd',
      cn: 'II',
      label: 'CN II: Optic Neuritis (RAPD)',
      sides: ['R', 'L'],
      exclusiveGroup: 'cn2',
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Optic Neuropathy / RAPD (Marcus Gunn Pupil)`,
        howToTest: 'Click "↔ Swing Light" (watch pupils dilate on affected eye) and open "CN II Fields & Fundus".',
        explanation: `Unilateral ${s === 'R' ? 'OD' : 'OS'} pre-chiasmal CN II lesion causes NO resting anisocoria, paradoxical bilateral dilation on swinging flashlight, central scotoma, and red desaturation.`,
        state: s === 'R'
          ? { rightRAPD: true, acuityRight: '20/200', colorRight: '2/14 Ishihara (red desaturation)', fieldRight: 'central_scotoma', fundusRight: 'temporal_pallor' }
          : { leftRAPD: true, acuityLeft: '20/200', colorLeft: '2/14 Ishihara (red desaturation)', fieldLeft: 'central_scotoma', fundusLeft: 'temporal_pallor' }
      })
    },
    {
      groupKey: 'cn2_chiasm',
      cn: 'II',
      label: 'CN II: Bitemporal (Chiasm)',
      sides: ['Bilat'],
      exclusiveGroup: 'cn2',
      build: () => ({
        title: 'Optic Chiasm Compression — Bitemporal Hemianopia',
        howToTest: 'Click "CN II Fields & Fundus" to inspect OD & OS visual fields and optic discs; verify no unilateral RAPD on Swing Light.',
        explanation: 'Compression of crossing nasal retinal fibers at the optic chiasm (pituitary macroadenoma) knocks out both temporal visual hemifields.',
        state: { visualFieldType: 'bitemporal', acuityRight: '20/30', acuityLeft: '20/30', fundusRight: 'temporal_pallor', fundusLeft: 'temporal_pallor' }
      })
    },
    {
      groupKey: 'cn2_homonymous',
      cn: 'II',
      label: 'CN II: Homonymous Hemianopia',
      sides: ['R', 'L'],
      exclusiveGroup: 'cn2',
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Homonymous Hemianopia (${s === 'R' ? 'Left' : 'Right'} Retrochiasmal Tract/Cortex)`,
        howToTest: 'Click "CN II Fields & Fundus" to compare OD and OS confrontation perimetry maps.',
        explanation: `A ${s === 'R' ? 'left' : 'right'} retrochiasmal lesion (optic radiation / occipital cortex) causes ${s === 'R' ? 'right' : 'left'} hemifield loss in BOTH eyes with intact pupillary reflexes.`,
        state: { visualFieldType: s === 'R' ? 'right_homonymous' : 'left_homonymous' }
      })
    },
    {
      groupKey: 'parietal_neglect',
      cn: 'II',
      label: 'Parietal: Visual Neglect (Extinction)',
      sides: ['R', 'L'],
      exclusiveGroup: 'cn2',
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Parietal Lesion — ${s === 'R' ? 'Left' : 'Right'} Hemispace Visual Neglect`,
        howToTest: 'Click "👐 Extinction" in Vision tab: patient detects single unilateral stimuli on both sides, but extinguishes the contralesional side on bilateral simultaneous stimulation!',
        explanation: `Non-dominant (typically right) parietal lobe injury impairs contralesional spatial attention despite intact primary visual pathways (CN II/V1).`,
        state: s === 'R' ? { rightParietalNeglect: true } : { leftParietalNeglect: true }
      })
    },
    {
      groupKey: 'cn3_surgical',
      cn: 'III',
      label: 'CN III: Surgical (Pupil+)',
      sides: ['R', 'L'],
      exclusiveGroup: 'cn3',
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Pupil-Involving CN III Palsy (PCom Compression)`,
        howToTest: `Inspect severe ptosis, click "Lift ${s} Lid", run Auto H-Test, and check fixed 6.6 mm pupil with Penlight.`,
        explanation: 'External compression damages outer dorsomedial parasympathetic fibers (blown unreactive pupil) + somatic motor fibers ("down and out" + severe ptosis).',
        state: s === 'R'
          ? { rightCN3: true, rightPupilBlown: true, rightPtosis: 0.85 }
          : { leftCN3: true, leftPupilBlown: true, leftPtosis: 0.85 }
      })
    },
    {
      groupKey: 'cn3_micro',
      cn: 'III',
      label: 'CN III: Microvascular (Pupil−)',
      sides: ['R', 'L'],
      exclusiveGroup: 'cn3',
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Pupil-Sparing CN III Palsy (Microvascular Ischemia)`,
        howToTest: `Click "Lift ${s} Lid", run Auto H-Test, and shine Penlight to confirm brisk 3.5 mm pupil constriction.`,
        explanation: 'Central vasa nervorum ischemia paralyzes SR/IR/MR/IO + levator ("down and out" + ptosis) while sparing pial-supplied outer pupillomotor fibers.',
        state: s === 'R'
          ? { rightCN3: true, rightPupilBlown: false, rightPtosis: 0.78 }
          : { leftCN3: true, leftPupilBlown: false, leftPtosis: 0.78 }
      })
    },
    {
      groupKey: 'cn4_palsy',
      cn: 'IV',
      label: 'CN IV: Trochlear (SO)',
      sides: ['R', 'L'],
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} CN IV (Trochlear) Palsy — Superior Oblique`,
        howToTest: `Test depression in adduction (${s === 'R' ? '↘ Down-Left' : '↙ Down-Right'}), Cover-Uncover, and Bielschowsky Head Tilt toward ${s === 'R' ? 'Right' : 'Left'} shoulder.`,
        explanation: `${s === 'R' ? 'Right' : 'Left'} SO palsy causes ipsilateral hypertropia worse in contralateral gaze and worse on IPSILATERAL (${s === 'R' ? 'Right' : 'Left'}) head tilt.`,
        state: s === 'R'
          ? { rightCN4: true, defaultHeadTilt: -14 }
          : { leftCN4: true, defaultHeadTilt: 14 }
      })
    },
    {
      groupKey: 'cn5_sensory',
      cn: 'V',
      label: 'CN V: Sensory & Corneal',
      sides: ['R', 'L'],
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Trigeminal Sensory Loss (V1–V3 + Absent Corneal Afferent)`,
        howToTest: `Click "CN V Touch" and compare "Corneal ${s}" vs "Corneal ${s === 'R' ? 'L' : 'R'}".`,
        explanation: `${s === 'R' ? 'Right' : 'Left'} CN V1 afferent loss abolishes BOTH direct and consensual blinks when touching the ${s === 'R' ? 'right' : 'left'} cornea.`,
        state: s === 'R' ? { rightCN5_sensory: true } : { leftCN5_sensory: true }
      })
    },
    {
      groupKey: 'cn5_motor',
      cn: 'V3',
      label: 'CN V3: Jaw Deviation & Clench',
      sides: ['R', 'L'],
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Trigeminal Motor Palsy (CN V3 Lateral Pterygoid & Masseter)`,
        howToTest: 'Click "Open Jaw" (mandible deviates toward lesion) and "Jaw Clench" (asymmetric masseter bulk).',
        explanation: `Unopposed contralateral lateral pterygoid pushes the open mandible TOWARD the weak ${s === 'R' ? 'right' : 'left'} side, with diminished ipsilateral masseter/temporalis contraction.`,
        state: s === 'R' ? { rightCN5_motor: true } : { leftCN5_motor: true }
      })
    },
    {
      groupKey: 'jaw_jerk_umn',
      cn: 'V3',
      label: 'CN V3: Hyperactive Jaw Jerk (UMN)',
      sides: ['Bilat'],
      build: () => ({
        title: 'Bilateral Corticobulbar / Pseudobulbar Lesion — Hyperactive Jaw Jerk Reflex',
        howToTest: 'Click "🔨 Jaw Jerk" in Face tab to tap the slightly opened chin with the reflex hammer.',
        explanation: 'Loss of bilateral UMN corticobulbar inhibition disinhibits the trigeminal mesencephalic-motor reflex arc, producing a brisk upward mandibular snap.',
        state: { hyperactiveJawJerk: true }
      })
    },
    {
      groupKey: 'cn6_palsy',
      cn: 'VI',
      label: 'CN VI: Abducens (LR)',
      sides: ['R', 'L'],
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} CN VI (Abducens) Palsy — Lateral Rectus`,
        howToTest: `Test lateral gaze (${s === 'R' ? '← Right' : '→ Left'}) and Cover-Uncover with 🥄 Occluder.`,
        explanation: `${s === 'R' ? 'Right' : 'Left'} Lateral Rectus paralysis causes resting esotropia and failure to abduct past midline.`,
        state: s === 'R' ? { rightCN6: true } : { leftCN6: true }
      })
    },
    {
      groupKey: 'mlf_ino',
      cn: 'MLF',
      label: 'MLF: INO (Adduction−)',
      sides: ['R', 'L'],
      exclusiveGroup: 'pons_gaze',
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Internuclear Ophthalmoplegia (${s === 'R' ? 'Right' : 'Left'} MLF)`,
        howToTest: `Look ${s === 'R' ? '→ Left' : '← Right'} (watch failed ${s === 'R' ? 'OD' : 'OS'} adduction + contralateral nystagmus), then click "◎ Converge"!`,
        explanation: `${s === 'R' ? 'Right' : 'Left'} MLF lesion blocks conjugate adduction on contralateral gaze while sparing near convergence.`,
        state: s === 'R' ? { rightINO: true } : { leftINO: true }
      })
    },
    {
      groupKey: 'pons_one_half',
      cn: 'Pons',
      label: 'One-and-a-Half Syndrome',
      sides: ['R', 'L'],
      exclusiveGroup: 'pons_gaze',
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} One-and-a-Half Syndrome (PPRF + MLF)`,
        howToTest: 'Run Auto H-Test across right and left horizontal gazes, then test "◎ Converge".',
        explanation: `Ipsilateral ${s === 'R' ? 'right' : 'left'} conjugate gaze palsy ("one") + ipsilateral INO ("half") leaves ONLY ${s === 'R' ? 'left' : 'right'} eye abduction intact horizontally!`,
        state: s === 'R' ? { rightOneAndHalf: true } : { leftOneAndHalf: true }
      })
    },
    {
      groupKey: 'horner',
      cn: 'Symp',
      label: 'Horner (Miosis + Ptosis)',
      sides: ['R', 'L'],
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Horner Syndrome (Oculosympathetic Palsy)`,
        howToTest: 'Inspect mild ptosis + 2.1 mm miotic pupil on HUD; run Auto H-Test to confirm full EOM.',
        explanation: 'Loss of sympathetic innervation to Müller muscle (mild ptosis) and iris dilator (miosis) with completely full extraocular movements.',
        state: s === 'R' ? { rightHorner: true, rightPtosis: 0.28 } : { leftHorner: true, leftPtosis: 0.28 }
      })
    },
    {
      groupKey: 'myasthenia',
      cn: 'NMJ',
      label: 'Ocular Myasthenia Gravis',
      sides: ['Bilat'],
      build: () => ({
        title: 'Ocular Myasthenia Gravis (Fatigable Ptosis & Cogan Lid Twitch)',
        howToTest: 'Click "⏱ Upgaze Fatigue" (or hold ↑ upgaze 4s) to watch lids droop progressively, then click ● Primary Gaze to see Cogan lid twitch!',
        explanation: 'AChR antibody-mediated neuromuscular junction fatigue causes progressive ptosis on sustained upgaze, transient Cogan lid overshoot after downgaze, and normal pupils.',
        state: { myastheniaGravis: true, rightPtosis: 0.30, leftPtosis: 0.14 }
      })
    },
    {
      groupKey: 'cn7_lmn',
      cn: 'VII',
      label: 'CN VII: Bell Palsy (LMN)',
      sides: ['R', 'L'],
      exclusiveGroup: 'cn7',
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Lower Motor Neuron CN VII Palsy (Bell Palsy)`,
        howToTest: 'Test "CN VII Brows", "CN VII Close Eyes", "CN VII Smile", and Corneal Reflex.',
        explanation: `Peripheral CN VII lesion paralyzes BOTH upper (absent forehead wrinkling, lagophthalmos) and lower ${s === 'R' ? 'right' : 'left'} face.`,
        state: s === 'R' ? { rightCN7_LMN: true } : { leftCN7_LMN: true }
      })
    },
    {
      groupKey: 'cn7_umn',
      cn: 'VII',
      label: 'CN VII: Central Stroke (UMN)',
      sides: ['R', 'L'],
      exclusiveGroup: 'cn7',
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Upper Motor Neuron Facial Weakness (${s === 'R' ? 'Left' : 'Right'} MCA Stroke)`,
        howToTest: 'Test "CN VII Brows" (forehead spared!) and "CN VII Smile" (contralateral lower droop).',
        explanation: `Bilateral corticobulbar input spares the ${s === 'R' ? 'right' : 'left'} forehead and eye closure while drooping the lower face.`,
        state: s === 'R' ? { rightCN7_UMN: true } : { leftCN7_UMN: true }
      })
    },
    {
      groupKey: 'cn8_snhl',
      cn: 'VIII',
      label: 'CN VIII: Sensorineural HL',
      sides: ['R', 'L'],
      exclusiveGroup: 'cn8',
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Sensorineural Hearing Loss (CN VIII Cochlear)`,
        howToTest: 'Click "CN VIII Weber/Rinne" to animate 512 Hz tuning fork.',
        explanation: `Weber lateralizes AWAY to the healthy ${s === 'R' ? 'LEFT' : 'RIGHT'} ear; Rinne stays positive (AC > BC) bilaterally.`,
        state: s === 'R' ? { rightCN8_SNHL: true } : { leftCN8_SNHL: true }
      })
    },
    {
      groupKey: 'cn8_chl',
      cn: 'VIII',
      label: 'CN VIII: Conductive HL',
      sides: ['R', 'L'],
      exclusiveGroup: 'cn8',
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Conductive Hearing Loss (Middle Ear / Canal)`,
        howToTest: 'Click "CN VIII Weber/Rinne" to compare Weber lateralization and Rinne BC vs AC.',
        explanation: `Bone conduction bypasses middle-ear obstruction -> Weber lateralizes TOWARD the affected ${s === 'R' ? 'RIGHT' : 'LEFT'} ear and Rinne flips NEGATIVE (BC > AC)!`,
        state: s === 'R' ? { rightCN8_CHL: true } : { leftCN8_CHL: true }
      })
    },
    {
      groupKey: 'vestib_neuritis',
      cn: 'AVS',
      label: 'HINTS: Vestibular Neuritis',
      sides: ['R', 'L'],
      exclusiveGroup: 'avs',
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Acute Vestibular Neuritis (Benign Peripheral HINTS)`,
        howToTest: `Run "HIT ${s}" vs "HIT ${s === 'R' ? 'L' : 'R'}", check lateral gaze nystagmus, and run "⇄ Alt Cover" (no skew).`,
        explanation: `Unidirectional ${s === 'R' ? 'left' : 'right'}-beating nystagmus + POSITIVE ${s === 'R' ? 'Right' : 'Left'} Head Impulse catch-up saccade + absent skew = peripheral CN VIII neuritis.`,
        state: s === 'R' ? { rightVestibularNeuritis: true } : { leftVestibularNeuritis: true }
      })
    },
    {
      groupKey: 'central_hints',
      cn: 'AVS',
      label: 'HINTS+: Central Stroke (Skew)',
      sides: ['Bilat'],
      exclusiveGroup: 'avs',
      build: () => ({
        title: 'Posterior Circulation Stroke — Central HINTS ("INFARCT")',
        howToTest: 'Test "HIT R" & "HIT L" (normal VOR!), check Right vs Left gaze (direction-changing nystagmus!), and click "⇄ Alt Cover" (vertical skew refixation!).',
        explanation: 'Impulse Normal + Fast-phase Alternating + Refixation on Cover Test (Skew) = acute brainstem/cerebellar stroke.',
        state: { centralNystagmus: true, rightSkew: true }
      })
    },
    {
      groupKey: 'bppv_psc',
      cn: 'AVS',
      label: 'CN VIII: BPPV (Dix-Hallpike)',
      sides: ['R', 'L'],
      exclusiveGroup: 'avs',
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Posterior Semicircular Canal BPPV`,
        howToTest: `Click "🌀 Dix-Hallpike ${s}" in HINTS tab and watch for a ~1.8s latency followed by upbeating-torsional nystagmus!`,
        explanation: `Displaced otoconia in the ${s === 'R' ? 'right' : 'left'} posterior canal trigger transient, fatigable upbeating-torsional nystagmus with brief latency on ipsilateral Dix-Hallpike positioning.`,
        state: s === 'R' ? { rightBPPV: true } : { leftBPPV: true }
      })
    },
    {
      groupKey: 'cn9_afferent',
      cn: 'IX/X',
      label: 'CN IX: Afferent Gag Loss',
      sides: ['R', 'L'],
      exclusiveGroup: 'bulbar',
      build: (s) => ({
        title: `Isolated ${s === 'R' ? 'Right' : 'Left'} Glossopharyngeal (CN IX) Afferent Lesion`,
        howToTest: `Test "Gag ${s}" (absent) vs "Gag ${s === 'R' ? 'L' : 'R'}" (normal bilateral palatal rise!), and "Say Ahh" (normal symmetric volitional rise).`,
        explanation: `Because CN IX is strictly the sensory afferent limb of the gag reflex while bilateral CN X motor fibers remain intact, touching the intact side produces symmetric bilateral elevation.`,
        state: s === 'R' ? { rightCN9_aff: true } : { leftCN9_aff: true }
      })
    },
    {
      groupKey: 'cn9_10',
      cn: 'IX/X',
      label: 'CN IX/X: Palate & Uvula',
      sides: ['R', 'L'],
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Vagal / Bulbar Palsy (CN IX & X)`,
        howToTest: 'Click "CN IX/X \'Ahh\'" to inspect palatal arch elevation and uvula deviation.',
        explanation: `${s === 'R' ? 'Right' : 'Left'} soft palate fails to elevate and uvula pulls AWAY toward the intact ${s === 'R' ? 'LEFT' : 'RIGHT'} side.`,
        state: s === 'R' ? { rightCN9_10: true } : { leftCN9_10: true }
      })
    },
    {
      groupKey: 'cn11',
      cn: 'XI',
      label: 'CN XI: SCM & Trapezius',
      sides: ['R', 'L'],
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Spinal Accessory Palsy (CN XI)`,
        howToTest: `Test "CN XI Turn ${s === 'R' ? 'L (R SCM)' : 'R (L SCM)'}" and "CN XI Shrug".`,
        explanation: `${s === 'R' ? 'Right' : 'Left'} SCM weakness impairs head rotation to the CONTRALATERAL (${s === 'R' ? 'left' : 'right'}) side, with ipsilateral (${s === 'R' ? 'right' : 'left'}) shoulder droop.`,
        state: s === 'R' ? { rightCN11: true } : { leftCN11: true }
      })
    },
    {
      groupKey: 'cn12',
      cn: 'XII',
      label: 'CN XII: Tongue Deviation',
      sides: ['R', 'L'],
      build: (s) => ({
        title: `${s === 'R' ? 'Right' : 'Left'} Hypoglossal Palsy (CN XII)`,
        howToTest: 'Open mouth to inspect resting fasciculations, then click "CN XII Tongue".',
        explanation: `Unopposed healthy genioglossus pushes the protruded tongue TOWARD the lesion (${s === 'R' ? 'right' : 'left'}, "licks the lesion").`,
        state: s === 'R' ? { rightCN12: true } : { leftCN12: true }
      })
    }
  ];

  // Expand SANDBOX_ITEMS into flat NERVE_DEFICITS array for Mystery Randomizer & active lookup
  const NERVE_DEFICITS = [];
  SANDBOX_ITEMS.forEach((item) => {
    item.sides.forEach((s) => {
      const built = item.build(s);
      const sideWord = s === 'R' ? 'right' : (s === 'L' ? 'left' : 'bilateral');
      const id = `${item.groupKey}_${s.toLowerCase()}`;
      NERVE_DEFICITS.push({
        id,
        groupKey: item.groupKey,
        exclusiveGroup: item.exclusiveGroup ? `${item.exclusiveGroup}_${s}` : null,
        cn: item.cn,
        sideCode: s,
        side: sideWord,
        short: s === 'Bilat' ? item.label : `${item.label} (${s})`,
        title: built.title,
        howToTest: built.howToTest,
        explanation: built.explanation,
        state: built.state
      });
    });
  });

  // Extra localization pathway pills for Step 1 of Clinical Cases alongside CN I–XII
  const EXTRA_PATHWAYS = [
    { code: 'MLF', label: 'MLF' },
    { code: 'PPRF', label: 'PPRF' },
    { code: 'Symp', label: 'Symp' },
    { code: 'NMJ', label: 'NMJ' },
    { code: 'Brainstem', label: 'Brainstem' }
  ];

  // 15 Diagnostic Clinical Cases
  const CLINICAL_CASES = [
    {
      id: 'case_1',
      number: 1,
      difficulty: 'High-Yield Emergency',
      title: 'Sudden Diplopia & Worst Headache',
      patient: '54-year-old woman',
      chiefComplaint: '"My right eyelid suddenly drooped after a severe headache behind my right eye this morning. When I lift my lid, everything is double."',
      vitals: 'BP 168/94 | HR 92 | Alert, photophobic',
      pathology: {
        rightCN3: true,
        rightPupilBlown: true,
        rightPtosis: 0.85
      },
      correctNerves: ['III'],
      correctSide: 'right',
      criticalManeuvers: [
        { key: 'lift_lid', label: 'Lift Ptotic Eyelid (unmask globe deviation)' },
        { key: 'penlight', label: 'Pupillary Light Reflex (check for surgical blown pupil)' },
        { key: 'h_test', label: '6-Cardinal Gaze H-Test' }
      ],
      expectedFindings: [
        'Severe right ptosis concealing globe position at rest',
        'Right eye deviated "down and out" with impaired adduction, elevation, and depression',
        'Fixed dilated 6.6 mm right pupil (absent direct & consensual constriction OD)'
      ],
      diagnosisOptions: [
        { id: 'pcom', label: 'Right Posterior Communicating (PCom) Artery Aneurysm (Compressive CN III Palsy)', correct: true },
        { id: 'dm3', label: 'Microvascular Diabetic Right CN III Palsy', correct: false },
        { id: 'horner', label: 'Right Horner Syndrome from Carotid Dissection', correct: false },
        { id: 'myasthenia', label: 'Ocular Myasthenia Gravis', correct: false }
      ],
      explanation: {
        summary: 'Classic **pupil-involving (surgical) Right CN III palsy** from a **Posterior Communicating (PCom) artery aneurysm**—a neurosurgical emergency.',
        anatomy: 'Parasympathetic pupillomotor fibers from the Edinger-Westphal nucleus travel superficially along the dorsomedial perimeter of CN III. An expanding PCom aneurysm compresses these outer fibers (6.6 mm unreactive pupil) alongside somatic fibers to levator palpebrae and SR/IR/MR/IO.',
        whyNotOthers: [
          'Microvascular CN III ischemia spares the superficial pial-supplied pupillomotor fibers.',
          'Horner syndrome causes miosis (small pupil) and mild ptosis with full EOM.',
          'Myasthenia gravis never dilates or paralyzes the pupil.'
        ],
        nextStep: 'Immediate stat CTA/MRA head and urgent neurosurgical consultation.'
      }
    },
    {
      id: 'case_2',
      number: 2,
      difficulty: 'Core Ocular Motility',
      title: 'Double Vision Walking Downstairs',
      patient: '39-year-old man',
      chiefComplaint: '"Ever since I hit my forehead in a bicycle fall last week, I see two stacked images whenever I walk downstairs or read a book. Tilting my head helps."',
      vitals: 'BP 124/76 | HR 70 | Resting head tilted slightly to his LEFT',
      pathology: {
        rightCN4: true,
        defaultHeadTilt: -14
      },
      correctNerves: ['IV'],
      correctSide: 'right',
      criticalManeuvers: [
        { key: 'h_test', label: 'H-Test (specifically depression in adduction: down & left)' },
        { key: 'head_tilt', label: 'Parks-Bielschowsky Head Tilt (Right vs Left)' },
        { key: 'cover_test', label: 'Cover / Alternate Cover Test (confirm right hypertropia)' }
      ],
      expectedFindings: [
        'Right hypertropia on Cover-Uncover test',
        'Impaired right eye depression when adducted (looking down and left)',
        'Right hypertropia worsens on RIGHT head tilt and improves on LEFT head tilt'
      ],
      diagnosisOptions: [
        { id: 'cn4_trauma', label: 'Traumatic Right CN IV (Trochlear) Palsy (Right Superior Oblique)', correct: true },
        { id: 'cn3_ir', label: 'Isolated Right Inferior Rectus Palsy (CN III)', correct: false },
        { id: 'skew', label: 'Brainstem Skew Deviation', correct: false },
        { id: 'ino', label: 'Right Internuclear Ophthalmoplegia', correct: false }
      ],
      explanation: {
        summary: '**Traumatic Right CN IV (Trochlear) palsy**—the most frequent cause of isolated vertical diplopia after minor head trauma.',
        anatomy: 'CN IV exits dorsally from the midbrain, decussates completely, and has the longest, thinnest intracranial course. Loss of Right Superior Oblique impairs depression in adduction and intorsion; tilting the head RIGHT demands right intorsion, recruiting unopposed Right Superior Rectus and worsening right hypertropia (Parks-Bielschowsky positive).',
        whyNotOthers: [
          'Right Inferior Rectus palsy worsens looking down and RIGHT (abducted).',
          'Skew deviation is typically comitant across gazes with brainstem/HINTS signs and intorsion (not extorsion) of the hypertropic eye.'
        ],
        nextStep: 'Ophthalmic prism fitting or temporary occlusion while monitoring over 3–6 months for spontaneous recovery; neuroimaging if non-traumatic or progressive.'
      }
    },
    {
      id: 'case_3',
      number: 3,
      difficulty: 'Board Classic',
      title: 'Horizontal Diplopia While Driving',
      patient: '28-year-old woman',
      chiefComplaint: '"For 3 weeks I have had daily morning headaches, brief graying out of vision when I bend over, whooshing in my ears, and double vision looking left."',
      vitals: 'BP 132/82 | HR 78 | BMI 34',
      pathology: {
        leftCN6: true,
        visualFieldType: 'enlarged_blind_spot',
        acuityRight: '20/25',
        acuityLeft: '20/25',
        fundusRight: 'papilledema',
        fundusLeft: 'papilledema'
      },
      correctNerves: ['II', 'VI'],
      correctSide: 'left',
      criticalManeuvers: [
        { key: 'h_test', label: 'Horizontal Gaze / H-Test (check left abduction)' },
        { key: 'fields', label: 'CN II Visual Fields & Fundoscopy (check for papilledema!)' },
        { key: 'penlight', label: 'Pupil Check (rule out CN III)' }
      ],
      expectedFindings: [
        'Left esotropia at rest with failure to abduct OS past midline',
        'Bilateral Frisén Grade 3 papilledema & enlarged blind spots on CN II Scope',
        'Normal equal reactive pupils and intact eyelids'
      ],
      diagnosisOptions: [
        { id: 'iih_cn6', label: 'Idiopathic Intracranial Hypertension causing Left CN VI Palsy & Papilledema', correct: true },
        { id: 'left_ino', label: 'Left Internuclear Ophthalmoplegia (MLF lesion)', correct: false },
        { id: 'cn3_left', label: 'Left CN III Palsy', correct: false },
        { id: 'gaze_palsy', label: 'Left Pontine Conjugate Gaze Palsy (PPRF)', correct: false }
      ],
      explanation: {
        summary: '**Left CN VI (Abducens) palsy** as a false localizing sign of elevated ICP with **bilateral papilledema** (Idiopathic Intracranial Hypertension).',
        anatomy: 'Downward brainstem traction from raised intracranial pressure stretches CN VI over the petrous ridge beneath the petrosphenoidal ligament (Dorello canal), while elevated CSF pressure in the optic nerve sheath produces bilateral optic disc edema and enlarged blind spots.',
        whyNotOthers: [
          'Left PPRF/nuclear VI lesion paralyzes conjugate leftward gaze in BOTH eyes; here OD adducts normally.',
          'INO impairs adduction, not abduction.'
        ],
        nextStep: 'Urgent MRI/MRV brain (exclude mass or dural venous sinus thrombosis), then lumbar puncture with opening pressure and acetazolamide.'
      }
    },
    {
      id: 'case_4',
      number: 4,
      difficulty: 'Advanced Eye Exam',
      title: 'Double Vision on Right Gaze — Reading Up Close Is Fine',
      patient: '26-year-old woman',
      chiefComplaint: '"For 4 days, whenever I glance to my right I get horizontal double vision and things shimmer. Looking straight ahead or reading my phone up close is fine."',
      vitals: 'BP 116/72 | HR 68 | Episode of painful monocular blur 1 year ago',
      pathology: {
        leftINO: true,
        acuityRight: '20/20',
        acuityLeft: '20/25',
        fundusLeft: 'temporal_pallor'
      },
      correctNerves: ['MLF'],
      correctSide: 'left',
      criticalManeuvers: [
        { key: 'h_test', label: 'Horizontal Gaze / H-Test (rightward gaze)' },
        { key: 'convergence', label: 'Convergence Test (diagnostic clincher for MLF vs CN III!)' },
        { key: 'fields', label: 'CN II Fundoscopy (prior optic neuritis pallor)' }
      ],
      expectedFindings: [
        'Left eye fails to adduct on rightward gaze while right eye shows abducting nystagmus',
        'Intact bilateral adduction on near Convergence',
        'Mild left temporal optic disc pallor from prior demyelinating optic neuritis'
      ],
      diagnosisOptions: [
        { id: 'left_ino', label: 'Left Internuclear Ophthalmoplegia (Left MLF Demyelination — Multiple Sclerosis)', correct: true },
        { id: 'left_cn3', label: 'Partial Left CN III Medial Rectus Palsy', correct: false },
        { id: 'right_cn6', label: 'Right CN VI Palsy', correct: false },
        { id: 'mg', label: 'Pseudo-INO from Ocular Myasthenia Gravis', correct: false }
      ],
      explanation: {
        summary: '**Left Internuclear Ophthalmoplegia (INO)** due to a demyelinating plaque in the **Left Medial Longitudinal Fasciculus (MLF)**.',
        anatomy: 'Rightward gaze originates in the Right PPRF -> Right CN VI nucleus, which projects interneurons across midline into the LEFT MLF to drive the Left CN III medial rectus subnucleus. Preserved convergence proves the Left Medial Rectus and CN III nucleus are intact because midbrain vergence inputs bypass the MLF.',
        whyNotOthers: [
          'Partial CN III medial rectus palsy impairs adduction during convergence as well.',
          'INO is named for the side of impaired adduction (Left eye = Left MLF).'
        ],
        nextStep: 'MRI brain/orbits/cervical spine with gadolinium and MS workup; high-dose IV corticosteroids for disabling acute relapse.'
      }
    },
    {
      id: 'case_5',
      number: 5,
      difficulty: 'Must-Know Differentiator',
      title: 'Droopy Left Eyelid in Longstanding Diabetes',
      patient: '67-year-old man',
      chiefComplaint: '"I woke up yesterday with my left eyelid closed and double vision underneath. Just a dull ache over my left brow. I have had diabetes and hypertension for 18 years."',
      vitals: 'BP 152/86 | HR 74 | HbA1c 9.4%',
      pathology: {
        leftCN3: true,
        leftPupilBlown: false,
        leftPtosis: 0.78,
        acuityRight: '20/30',
        acuityLeft: '20/30',
        fundusRight: 'diabetic',
        fundusLeft: 'diabetic'
      },
      correctNerves: ['III'],
      correctSide: 'left',
      criticalManeuvers: [
        { key: 'lift_lid', label: 'Lift Left Eyelid' },
        { key: 'penlight', label: 'Pupillary Light Reflex (confirm pupil sparing!)' },
        { key: 'h_test', label: '6-Cardinal Gaze H-Test' }
      ],
      expectedFindings: [
        'Marked left ptosis',
        'Left eye deviated "down and out" with complete adduction/elevation/depression palsy',
        'Left pupil 3.5 mm, equal to OD, and briskly reactive to direct and consensual light'
      ],
      diagnosisOptions: [
        { id: 'microvascular_cn3', label: 'Microvascular (Diabetic Ischemic) Pupil-Sparing Left CN III Palsy', correct: true },
        { id: 'pcom_left', label: 'Compressive Left PCom Aneurysm (Pupil-Involving)', correct: false },
        { id: 'horner_left', label: 'Left Horner Syndrome', correct: false },
        { id: 'cn4_left', label: 'Left CN IV Palsy', correct: false }
      ],
      explanation: {
        summary: '**Pupil-sparing Left CN III palsy** secondary to **diabetic microvascular nerve infarction**.',
        anatomy: 'Ischemia of endoneurial vasa nervorum infarcts the central somatic core of CN III while sparing superficial parasympathetic fibers nourished by pial vessels.',
        whyNotOthers: [
          'Compressive PCom aneurysms typically dilate the pupil (though partial motor CN III palsies or evolving lesions still warrant CTA/MRA!).',
          'Horner syndrome produces miosis and completely intact EOM.'
        ],
        nextStep: 'Vascular risk factor optimization and close pupil re-checks over 5–7 days (obtain CTA/MRA immediately if any pupil involvement or partial motor pattern).'
      }
    },
    {
      id: 'case_6',
      number: 6,
      difficulty: 'Swinging Flashlight Mastery',
      title: 'Painful Washed-Out Vision in One Eye',
      patient: '31-year-old woman',
      chiefComplaint: '"Over 3 days my left eye became foggy—red traffic lights look faded orange—and it hurts behind my left eye whenever I move my eyes."',
      vitals: 'BP 118/74 | HR 72 | Afebrile',
      pathology: {
        leftRAPD: true,
        acuityRight: '20/20',
        acuityLeft: '20/200',
        colorLeft: '2/14 Ishihara (marked red desaturation)',
        fieldLeft: 'central_scotoma',
        fundusLeft: 'retrobulbar_normal'
      },
      correctNerves: ['II'],
      correctSide: 'left',
      criticalManeuvers: [
        { key: 'swing_light', label: 'Swinging Flashlight Test (detect RAPD)' },
        { key: 'fields', label: 'CN II Visual Fields, Acuity/Color & Fundoscopy' },
        { key: 'h_test', label: 'EOM Check (confirm full motility)' }
      ],
      expectedFindings: [
        'Equal 3.5 mm pupils in ambient light (no anisocoria)',
        'Paradoxical dilation of both pupils when swinging penlight from OD to OS (Left RAPD)',
        'OS acuity 20/200, red desaturation, dense central scotoma, and normal retrobulbar optic disc'
      ],
      diagnosisOptions: [
        { id: 'optic_neuritis', label: 'Left Retrobulbar Optic Neuritis (Left CN II Afferent Defect / RAPD)', correct: true },
        { id: 'cn3_eff', label: 'Left CN III Parasympathetic Efferent Defect', correct: false },
        { id: 'chiasm', label: 'Optic Chiasm Pituitary Compression', correct: false },
        { id: 'macular', label: 'Right Optic Neuropathy', correct: false }
      ],
      explanation: {
        summary: '**Left Retrobulbar Optic Neuritis (CN II)** objectively confirmed by a **Left Marcus Gunn Pupil (RAPD)**.',
        anatomy: 'Two-thirds of acute optic neuritis is retrobulbar ("the patient sees nothing and the doctor sees nothing" on fundoscopy). Swinging the penlight from healthy OD to demyelinated OS drops total pretectal luminance drive, causing both pupils to dilate.',
        whyNotOthers: [
          'CN III efferent lesions cause resting anisocoria with a fixed large pupil regardless of which eye is lit.',
          'Chiasmal compression causes bitemporal hemianopia rather than a monocular central scotoma with painful eye movement.'
        ],
        nextStep: 'Contrast MRI of brain and orbits (evaluate MS / MOGAD / NMOSD) and high-dose IV methylprednisolone (never oral prednisone monotherapy!).'
      }
    },
    {
      id: 'case_7',
      number: 7,
      difficulty: 'Forehead Rule Classic',
      title: 'Unable to Wrinkle Forehead or Close Right Eye',
      patient: '42-year-old man',
      chiefComplaint: '"This morning water dribbled out the right side of my mouth while brushing my teeth, my right eye feels dry, and clanking dishes sound painfully loud in my right ear."',
      vitals: 'BP 128/78 | HR 76 | Normal limb strength',
      pathology: {
        rightCN7_LMN: true,
        hearing: { right: 'Intact (hyperacusis to loud tones)', left: 'Normal', weber: 'Midline', rinneR: 'AC > BC', rinneL: 'AC > BC' }
      },
      correctNerves: ['VII'],
      correctSide: 'right',
      criticalManeuvers: [
        { key: 'raise_brows', label: 'CN VII Forehead / Eyebrow Raise (UMN vs LMN)' },
        { key: 'close_eyes', label: 'CN VII Forced Eye Closure (check lagophthalmos)' },
        { key: 'smile_test', label: 'CN VII Smile' },
        { key: 'corneal', label: 'Corneal Reflex (check V1 vs VII dissociation)' }
      ],
      expectedFindings: [
        'Smooth right forehead unable to elevate right brow',
        'Incomplete right eye closure (lagophthalmos) + right lower facial droop',
        'Touching right cornea triggers brisk LEFT consensual blink but NO right direct blink'
      ],
      diagnosisOptions: [
        { id: 'bells', label: 'Right Bell Palsy (Peripheral Lower Motor Neuron CN VII Palsy)', correct: true },
        { id: 'left_mca', label: 'Left MCA Cortical Stroke (UMN CN VII)', correct: false },
        { id: 'cn5', label: 'Right Trigeminal Neuropathy (CN V)', correct: false },
        { id: 'cpa', label: 'Right CPA Tumor (CN V + VII + VIII)', correct: false }
      ],
      explanation: {
        summary: '**Right Lower Motor Neuron CN VII Palsy (Bell Palsy)** involving both upper and lower facial divisions.',
        anatomy: 'Once motor axons exit the pontine facial nucleus, a single ipsilateral peripheral CN VII lesion paralyzes frontalis, orbicularis oculi, lower facial muscles, and stapedius (hyperacusis). Preserved consensual left blink on right corneal stimulation proves CN V1 is intact.',
        whyNotOthers: [
          'Left MCA stroke spares the right forehead and orbicularis oculi.',
          'Facial touch and Weber/Rinne hearing are intact, arguing against a CPA mass.'
        ],
        nextStep: 'Check ear canal for zoster vesicles (Ramsay Hunt), start oral corticosteroids within 72 hours, and prescribe lubricating drops + nighttime eye taping.'
      }
    },
    {
      id: 'case_8',
      number: 8,
      difficulty: 'Stroke Localization',
      title: 'Sudden Right Facial Droop With Symmetric Forehead',
      patient: '71-year-old man',
      chiefComplaint: '"Ninety minutes ago my wife noticed the right corner of my mouth drooping and mild slurring. My eyes blink fine."',
      vitals: 'BP 178/96 | HR 88 (irregularly irregular — AFib)',
      pathology: {
        rightCN7_UMN: true
      },
      correctNerves: ['VII'],
      correctSide: 'right',
      criticalManeuvers: [
        { key: 'raise_brows', label: 'CN VII Forehead Test (prove forehead sparing!)' },
        { key: 'close_eyes', label: 'CN VII Eye Closure' },
        { key: 'smile_test', label: 'CN VII Smile' }
      ],
      expectedFindings: [
        'Marked right lower facial droop and flattened right nasolabial fold',
        'Symmetric bilateral eyebrow elevation and forehead wrinkling',
        'Intact bilateral eye closure and symmetric tongue/palate'
      ],
      diagnosisOptions: [
        { id: 'umn_stroke', label: 'Left Cerebral Hemisphere (MCA) Stroke causing Right UMN CN VII Weakness', correct: true },
        { id: 'bells_right', label: 'Right Bell Palsy (Peripheral LMN CN VII)', correct: false },
        { id: 'right_stroke', label: 'Right MCA Stroke causing Ipsilateral Facial Weakness', correct: false },
        { id: 'cn12', label: 'Right Hypoglossal Nerve Palsy', correct: false }
      ],
      explanation: {
        summary: '**Right Upper Motor Neuron (Central) CN VII Palsy** from an acute **Left MCA ischemic stroke**.',
        anatomy: 'Dorsal facial subnuclei supplying the forehead receive bilateral corticobulbar input, whereas ventral subnuclei for the lower face receive strictly contralateral cortical projections.',
        whyNotOthers: [
          'Misdiagnosing UMN facial droop as Bell palsy misses the acute thrombolysis/thrombectomy stroke window!',
          'Lower facial corticobulbar fibers decussate above the pons, localizing right droop to the LEFT hemisphere.'
        ],
        nextStep: 'Activate Code Stroke immediately: stat non-contrast Head CT + CTA head/neck and evaluate for IV tenecteplase/alteplase and thrombectomy.'
      }
    },
    {
      id: 'case_9',
      number: 9,
      difficulty: 'Multi-Nerve Localization',
      title: 'Progressive Unilateral Tinnitus & Cheek Numbness',
      patient: '58-year-old woman',
      chiefComplaint: '"Over the past year I switched the phone to my left ear because my right ear rings and sounds muffled. Lately my right cheek feels numb."',
      vitals: 'BP 126/78 | HR 70 | Mildly unsteady tandem gait',
      pathology: {
        rightCN8_SNHL: true,
        rightCN5_sensory: true,
        rightCN7_mild: true
      },
      correctNerves: ['V', 'VII', 'VIII'],
      correctSide: 'right',
      criticalManeuvers: [
        { key: 'weber_rinne', label: 'CN VIII 512 Hz Weber & Rinne' },
        { key: 'corneal', label: 'Right Corneal Reflex (earliest CPA V1 sign!)' },
        { key: 'v_sensory', label: 'CN V Facial Touch' },
        { key: 'smile_test', label: 'CN VII Facial Symmetry' }
      ],
      expectedFindings: [
        'Right sensorineural hearing loss (Weber to LEFT ear; Rinne AC > BC)',
        'Absent direct AND consensual blink on right corneal stimulation + reduced right V1/V2 touch',
        'Mild right facial weakness'
      ],
      diagnosisOptions: [
        { id: 'cpa_schwannoma', label: 'Right Cerebellopontine Angle (CPA) Vestibular Schwannoma (CN VIII + V + VII)', correct: true },
        { id: 'conductive_otitis', label: 'Right Middle Ear Cholesteatoma (Conductive HL)', correct: false },
        { id: 'bells', label: 'Isolated Right Bell Palsy', correct: false },
        { id: 'jugular', label: 'Right Jugular Foramen Syndrome (CN IX, X, XI)', correct: false }
      ],
      explanation: {
        summary: '**Right Cerebellopontine Angle (CPA) Syndrome** from a **Vestibular Schwannoma** compressing CN VIII, V, and VII.',
        anatomy: 'Expanding from the internal acoustic meatus into the CPA cistern, the schwannoma causes right cochlear SNHL (Weber left), stretches trigeminal root fibers superiorly (loss of right corneal afferent), and compresses CN VII.',
        whyNotOthers: [
          'Conductive hearing loss lateralizes Weber TOWARD the right ear with Rinne BC > AC.',
          'Jugular foramen lesions involve CN IX, X, XI rather than V, VII, VIII.'
        ],
        nextStep: 'Formal audiogram and gadolinium-enhanced MRI of the brain / internal auditory canals.'
      }
    },
    {
      id: 'case_10',
      number: 10,
      difficulty: 'Lower Cranial Nerves',
      title: 'Hoarseness, Dysphagia, Shoulder Droop & Crooked Tongue',
      patient: '61-year-old man',
      chiefComplaint: '"After worsening deep right neck pain, my voice turned breathy, water makes me cough, my right coat strap slips off my shoulder, and my tongue feels clumsy."',
      vitals: 'BP 134/80 | HR 78 | Hoarse voice',
      pathology: {
        rightCN9_10: true,
        rightCN11: true,
        rightCN12: true
      },
      correctNerves: ['IX', 'X', 'XI', 'XII'],
      correctSide: 'right',
      criticalManeuvers: [
        { key: 'say_ahh', label: 'CN IX/X Palate & Uvula ("Say Ahh")' },
        { key: 'head_turn', label: 'CN XI Head Turn (SCM)' },
        { key: 'shrug_shoulders', label: 'CN XI Shoulder Shrug (Trapezius)' },
        { key: 'tongue_out', label: 'CN XII Tongue Rest & Protrusion' }
      ],
      expectedFindings: [
        'Right palatal arch droops; uvula deviates to the LEFT',
        'Weak head rotation to the LEFT (right SCM) & weak RIGHT shoulder shrug (right trapezius)',
        'Right resting tongue fasciculations + tongue deviates to the RIGHT on protrusion'
      ],
      diagnosisOptions: [
        { id: 'collet_sicard', label: 'Right Collet-Sicard Syndrome (Skull Base / Carotid Space: CN IX, X, XI, XII)', correct: true },
        { id: 'left_bulbar', label: 'Left Collet-Sicard Syndrome (Left CN IX, X, XI, XII)', correct: false },
        { id: 'cpa_right', label: 'Right CPA Tumor (CN V, VII, VIII)', correct: false },
        { id: 'als', label: 'Bulbar Myasthenia Gravis', correct: false }
      ],
      explanation: {
        summary: '**Right Collet-Sicard Syndrome** affecting **Right CN IX, X, XI, and XII** at the jugular foramen + hypoglossal canal.',
        anatomy: 'Master the directional rules: Right CN X palsy -> uvula pulls **LEFT** (away); Right CN XI palsy -> weak chin turn **LEFT** + weak **RIGHT** shrug; Right CN XII palsy -> tongue deviates **RIGHT** (toward lesion).',
        whyNotOthers: [
          'Leftward uvula deviation and weak leftward head turn both localize to the RIGHT side!',
          'Unilateral resting tongue fasciculations prove LMN axonal denervation, ruling out myasthenia.'
        ],
        nextStep: 'Urgent MRI/CTA skull base and neck (evaluate glomus tumor, skull base metastasis, or internal carotid dissection) + NPO/swallow evaluation.'
      }
    },
    {
      id: 'case_11',
      number: 11,
      difficulty: 'Neuromuscular Classic',
      title: 'Evening Eyelid Droop & Shifting Double Vision',
      patient: '34-year-old woman',
      chiefComplaint: '"My eyelids look normal when I wake up, but by dinner my right lid droops over my pupil and I get double vision watching TV."',
      vitals: 'BP 118/72 | HR 70 | Normal limb reflexes & sensation',
      pathology: {
        myastheniaGravis: true,
        rightPtosis: 0.30,
        leftPtosis: 0.14
      },
      correctNerves: ['NMJ'],
      correctSide: 'bilateral',
      criticalManeuvers: [
        { key: 'sustained_upgaze', label: 'Sustained Upgaze Fatigue + Cogan Lid Twitch' },
        { key: 'penlight', label: 'Pupil Check (confirm 100% normal pupils!)' },
        { key: 'close_eyes', label: 'CN VII Orbicularis Oculi Strength' }
      ],
      expectedFindings: [
        'Asymmetric ptosis that worsens markedly over several seconds of sustained upgaze',
        'Positive Cogan lid twitch (brief upward lid overshoot when returning gaze to primary)',
        'Strictly equal, briskly reactive 3.5 mm pupils'
      ],
      diagnosisOptions: [
        { id: 'omg', label: 'Ocular Myasthenia Gravis (Postsynaptic Neuromuscular Junction Autoimmunity)', correct: true },
        { id: 'cn3_right', label: 'Compressive Right CN III Palsy', correct: false },
        { id: 'horner_right', label: 'Right Horner Syndrome', correct: false },
        { id: 'ino', label: 'Bilateral Internuclear Ophthalmoplegia', correct: false }
      ],
      explanation: {
        summary: '**Ocular Myasthenia Gravis** demonstrated at the bedside by **fatigable ptosis** on sustained upgaze, **Cogan lid twitch**, and **completely spared pupils**.',
        anatomy: 'Autoantibodies against nicotinic AChRs (or MuSK) at the skeletal neuromuscular junction cause activity-dependent endplate potential rundown in levator palpebrae and extraocular muscles while sparing muscarinic autonomic iris sphincters.',
        whyNotOthers: [
          'CN III palsy does not exhibit Cogan lid twitch or rapid second-by-second upgaze fatigability with recovery at rest.',
          'Horner syndrome has miosis; here pupils are symmetric at 3.5 mm.'
        ],
        nextStep: 'Serum anti-AChR (binding/blocking/modulating) & anti-MuSK antibodies, ice-pack test, chest CT to rule out thymoma, and pyridostigmine.'
      }
    },
    {
      id: 'case_12',
      number: 12,
      difficulty: 'HINTS Vertigo Mastery',
      title: 'Continuous Room-Spinning Vertigo After Viral Illness',
      patient: '45-year-old man',
      chiefComplaint: '"I woke up 8 hours ago with violent non-stop spinning vertigo, nausea, and vomiting. Turning my head makes it worse, but I have no hearing loss or weakness."',
      vitals: 'BP 136/82 | HR 86 | Unsteady gait, prefers eyes closed',
      pathology: {
        rightVestibularNeuritis: true
      },
      correctNerves: ['VIII'],
      correctSide: 'right',
      criticalManeuvers: [
        { key: 'head_impulse', label: 'Head Impulse Test (HIT Right & Left)' },
        { key: 'h_test', label: 'Eccentric Gaze Check (Nystagmus direction)' },
        { key: 'cover_test', label: 'Alternate Cover Test (rule out Skew Deviation)' },
        { key: 'weber_rinne', label: 'CN VIII Hearing Check (spared in vestibular neuritis)' }
      ],
      expectedFindings: [
        'Unidirectional left-beating horizontal jerk nystagmus (increases on left gaze, never reverses)',
        'ABNORMAL / POSITIVE Right Head Impulse Test (eyes drag right with head, then make a left catch-up saccade!)',
        'Negative Alternate Cover Test (NO vertical skew refixation) & intact hearing'
      ],
      diagnosisOptions: [
        { id: 'vn_right', label: 'Right Acute Vestibular Neuritis (Benign Peripheral HINTS Pattern)', correct: true },
        { id: 'pica_stroke', label: 'Right Cerebellar (PICA) Ischemic Stroke (Central HINTS)', correct: false },
        { id: 'labyrinthitis', label: 'Left Vestibular Neuritis', correct: false },
        { id: 'bppv', label: 'Posterior Canal BPPV', correct: false }
      ],
      explanation: {
        summary: '**Right Acute Vestibular Neuritis** confirmed by a reassuring **benign peripheral HINTS exam** (Abnormal ipsilateral HIT + unidirectional nystagmus + absent skew).',
        anatomy: 'Loss of tonic firing from the right superior vestibular nerve tricks the brain into sensing leftward rotation -> slow ocular drift to the RIGHT with fast corrective beats to the LEFT. Thrusting the head rapidly to the RIGHT exposes the dead right horizontal canal VOR, forcing a visible catch-up saccade.',
        whyNotOthers: [
          'In acute continuous vertigo (AVS), a three-part peripheral HINTS exam (+HIT, unidirectional nystagmus, −Skew, intact hearing) is MORE sensitive than early 24h diffusion MRI for ruling out stroke!',
          'BPPV causes brief (<60s) positional vertigo, not hours of spontaneous continuous nystagmus.'
        ],
        nextStep: 'Short-term vestibular suppressants (<48h), early vestibular rehabilitation, and oral corticosteroid taper.'
      }
    },
    {
      id: 'case_13',
      number: 13,
      difficulty: 'HINTS Stroke Emergency',
      title: 'Acute Vertigo With "Normal" Head Impulse!',
      patient: '64-year-old man',
      chiefComplaint: '"Sudden severe spinning dizziness, nausea, and slight vertical blur started 3 hours ago while gardening. I smoke and take blood pressure pills."',
      vitals: 'BP 184/102 | HR 80 | Mild truncal ataxia',
      pathology: {
        centralNystagmus: true,
        rightSkew: true
      },
      correctNerves: ['Brainstem'],
      correctSide: 'right',
      criticalManeuvers: [
        { key: 'head_impulse', label: 'Head Impulse Test (HIT R & L — detect intact VOR!)' },
        { key: 'h_test', label: 'Right & Left Gaze Check (detect direction-changing nystagmus)' },
        { key: 'cover_test', label: 'Alternate Cover Test (detect vertical Skew refixation!)' }
      ],
      expectedFindings: [
        'NORMAL bilateral Head Impulse Test (eyes stay locked on target during rapid thrusts!)',
        'Direction-changing gaze-evoked nystagmus (beats right on right gaze, beats left on left gaze)',
        'POSITIVE Skew Deviation on Alternate Cover Test (vertical refixation jump!)'
      ],
      diagnosisOptions: [
        { id: 'post_stroke', label: 'Acute Posterior Circulation (Brainstem / Cerebellar) Stroke — Central HINTS ("INFARCT")', correct: true },
        { id: 'vn_peripheral', label: 'Benign Peripheral Vestibular Neuritis', correct: false },
        { id: 'cn4_right', label: 'Isolated Microvascular Right CN IV Palsy', correct: false },
        { id: 'meniere', label: 'Acute Ménière Disease Attack', correct: false }
      ],
      explanation: {
        summary: '**Acute Posterior Circulation Stroke** caught at the bedside by **HINTS "INFARCT"**: **I**mpulse **N**ormal, **F**ast-phase **A**lternating, **R**efixation on **C**over **T**est (Skew)!',
        anatomy: 'PICA/brainstem strokes commonly spare the primary vestibular nerve entry zone andCN VIII-VI VOR arc (so the Head Impulse Test looks deceptively "normal"!) while damaging the neural integrator (direction-changing nystagmus) and central graviceptive otolith pathways (vertical skew deviation).',
        whyNotOthers: [
          'In acute continuous vertigo, a NORMAL Head Impulse Test is a RED FLAG for central stroke, NOT reassurance!',
          'Early brain MRI DWI misses up to 15–20% of posterior fossa strokes in the first 24–48 hours—HINTS outperforms early MRI.'
        ],
        nextStep: 'Emergent Code Stroke activation, CTA head/neck (vertebrobasilar occlusion), MRI brain, and neurocritical monitoring for cerebellar edema.'
      }
    },
    {
      id: 'case_14',
      number: 14,
      difficulty: 'Brainstem Localization',
      title: 'Frozen Left Gaze & Isolated Right Eye Abduction',
      patient: '59-year-old man',
      chiefComplaint: '"An hour ago my vision split horizontally—it feels like my eyes are stuck and won\'t look left at all."',
      vitals: 'BP 166/94 | HR 78 | History of hypertension & diabetes',
      pathology: {
        leftOneAndHalf: true
      },
      correctNerves: ['PPRF', 'MLF'],
      correctSide: 'left',
      criticalManeuvers: [
        { key: 'h_test', label: 'Horizontal & Vertical H-Test' },
        { key: 'convergence', label: 'Convergence Test (verify midbrain CN III integrity)' },
        { key: 'raise_brows', label: 'CN VII Check (rule out Eight-and-a-Half syndrome)' }
      ],
      expectedFindings: [
        'Complete Left Conjugate Gaze Palsy (neither OD nor OS moves left past midline)',
        'On Rightward Gaze: Left eye fails to adduct while Right eye abducts with nystagmus',
        'Intact vertical gaze and intact bilateral Convergence'
      ],
      diagnosisOptions: [
        { id: 'one_half_left', label: 'Left Pontine One-and-a-Half Syndrome (Left PPRF/VI Nucleus + Ipsilateral Left MLF)', correct: true },
        { id: 'bilat_cn6', label: 'Bilateral CN VI Nerve Palsies', correct: false },
        { id: 'right_one_half', label: 'Right Pontine One-and-a-Half Syndrome', correct: false },
        { id: 'bilat_ino', label: 'Wall-Eyed Bilateral INO (WEBINO)', correct: false }
      ],
      explanation: {
        summary: '**Left One-and-a-Half Syndrome** localizing precisely to the **left dorsal paramedian pontine tegmentum** (lacunar stroke or MS plaque).',
        anatomy: 'A single unilateral dorsal pontine lesion knocks out the **Left PPRF / CN VI nucleus** ("one" = complete loss of leftward gaze in both eyes) plus the adjacent **Left MLF** crossing from the right VI nucleus ("half" = loss of left eye adduction on rightward gaze). The sole remaining horizontal movement is right eye abduction!',
        whyNotOthers: [
          'Bilateral CN VI palsy spares adduction in both eyes.',
          'WEBINO impairs adduction bilaterally while sparing abduction bilaterally.'
        ],
        nextStep: 'Urgent Brain MRI (pontine paramedian perforator infarct vs demyelination) and stroke secondary prevention.'
      }
    },
    {
      id: 'case_15',
      number: 15,
      difficulty: 'Neuro-Ophthalmology Classic',
      title: 'Sideswiping Cars & Missing Outer Peripheral Vision',
      patient: '49-year-old man',
      chiefComplaint: '"Over 6 months I\'ve bumped into people approaching from either side, clipped my garage doorframe twice, and noticed dull frontal headaches."',
      vitals: 'BP 126/80 | HR 64 | Mild fatigue & cold intolerance',
      pathology: {
        visualFieldType: 'bitemporal',
        acuityRight: '20/30',
        acuityLeft: '20/30',
        fundusRight: 'temporal_pallor',
        fundusLeft: 'temporal_pallor'
      },
      correctNerves: ['II'],
      correctSide: 'bilateral',
      criticalManeuvers: [
        { key: 'fields', label: 'CN II Visual Fields & Fundoscopy (detect bitemporal hemianopia)' },
        { key: 'swing_light', label: 'Swinging Flashlight Test (check symmetry)' },
        { key: 'h_test', label: 'Ocular Motility Check (rule out cavernous sinus extension)' }
      ],
      expectedFindings: [
        'Bitemporal hemianopia respecting the vertical meridian on OD & OS perimetry maps',
        'Mild bilateral temporal/bow-tie optic disc pallor',
        'Symmetric pupils with no unilateral RAPD and full EOM'
      ],
      diagnosisOptions: [
        { id: 'pituitary_chiasm', label: 'Pituitary Macroadenoma Compressing the Optic Chiasm (Bitemporal Hemianopia)', correct: true },
        { id: 'occipital_stroke', label: 'Left Occipital Cortex Stroke (Homonymous Hemianopia)', correct: false },
        { id: 'glaucoma', label: 'Bilateral Optic Neuritis', correct: false },
        { id: 'iih', label: 'Idiopathic Intracranial Hypertension', correct: false }
      ],
      explanation: {
        summary: '**Optic Chiasm Compression (Bitemporal Hemianopia)** classically caused by a suprasellar **Pituitary Macroadenoma** (or craniopharyngioma/meningioma).',
        anatomy: 'Decussating nasal retinal fibers (which view the temporal visual fields of both eyes) cross in the central optic chiasm directly above the sella turcica, whereas uncrossed temporal retinal fibers (nasal visual fields) travel laterally and are spared.',
        whyNotOthers: [
          'Retrochiasmal occipital/tract strokes produce homonymous (same side in both eyes) hemianopia, not bitemporal.',
          'IIH presents with papilledema and enlarged blind spots rather than vertical-meridian bitemporal defects.'
        ],
        nextStep: 'Dedicated pituitary-protocol MRI with gadolinium, formal Humphrey visual fields, and morning endocrine panel (prolactin, cortisol, free T4, IGF-1).'
      }
    }
  ];

  // 18 Rapid-Fire Questions (options shuffled dynamically by UI controller!)
  const RAPID_FIRE_QUESTIONS = [
    {
      q: 'To isolate the Superior Oblique (CN IV) as a pure depressor, which direction must the eye move FIRST?',
      options: ['Adduct (look inward), then look down', 'Abduct (look outward), then look down', 'Look straight down in primary gaze', 'Abduct, then look up'],
      answer: 0,
      why: 'The SO tendon courses 51° posterolaterally from the nasal trochlea. Adduction aligns the visual axis with the SO tendon, making it a pure depressor ("down and in").'
    },
    {
      q: 'To isolate the Superior Rectus (CN III) as a pure elevator, which direction must the patient look?',
      options: ['Up and OUT (abducted)', 'Up and IN (adducted)', 'Down and OUT (abducted)', 'Straight up only'],
      answer: 0,
      why: 'The orbital axis sits 23° temporal to primary gaze. Abducting aligns the globe directly with the SR/IR muscle plane.'
    },
    {
      q: 'In a RIGHT CN IV palsy (right hypertropia), which image is seen LOWER by the patient, and which head tilt WORSENS it?',
      options: ['Right eye image is LOWER; RIGHT head tilt worsens it', 'Right eye image is HIGHER; LEFT head tilt worsens it', 'Left eye image is LOWER; RIGHT head tilt improves it', 'Images are horizontal only'],
      answer: 0,
      why: 'In right hypertropia, the target hits the superior right retina, projecting INFERIORLY (lower image = higher eye). Right head tilt recruits right intorters (SO + SR), worsening right elevation.'
    },
    {
      q: 'During the Swinging Flashlight Test, swinging from OD to OS causes BOTH pupils to dilate. Where is the lesion?',
      options: ['Left CN II (Optic nerve — afferent defect)', 'Left CN III (Oculomotor — efferent defect)', 'Right CN II (Optic nerve)', 'Left sympathetic chain (Horner)'],
      answer: 0,
      why: 'Paradoxical bilateral dilation on illuminating OS is a Left RAPD (Marcus Gunn pupil), proving reduced afferent luminance input in Left CN II.'
    },
    {
      q: 'On rightward gaze, the LEFT eye fails to adduct while the RIGHT eye has abducting nystagmus. Convergence is INTACT. Localization?',
      options: ['Left MLF (Left INO)', 'Right MLF (Right INO)', 'Left CN III medial rectus subnucleus', 'Right PPRF'],
      answer: 0,
      why: 'INO is named for the eye that fails to adduct (Left MLF). Intact convergence proves the Left Medial Rectus and CN III nucleus work normally.'
    },
    {
      q: 'In a patient with continuous acute vertigo and nystagmus, which HINTS finding is a RED FLAG for central brainstem/cerebellar stroke?',
      options: ['A NORMAL (intact) Head Impulse Test', 'An abnormal Head Impulse Test with catch-up saccade', 'Unidirectional horizontal nystagmus only', 'Absent skew on alternate cover'],
      answer: 0,
      why: 'Remember INFARCT: Impulse Normal, Fast-phase Alternating, or Refixation on Cover Test (Skew) points to a posterior circulation stroke sparing the peripheral VOR.'
    },
    {
      q: 'During the Alternate Cover Test in acute vertigo, uncovering each eye triggers a brisk VERTICAL refixation saccade. What is this sign?',
      options: ['Skew deviation (central brainstem/cerebellar lesion)', 'Benign peripheral vestibular neuritis', 'Latent horizontal exophoria', 'Normal physiologic Bell phenomenon'],
      answer: 0,
      why: 'Vertical refixation on alternate cover demonstrates Skew Deviation—supranuclear vertical misalignment from asymmetric central otolith pathways.'
    },
    {
      q: 'Ptosis worsens after 5 seconds of sustained upgaze, shows a brief upward twitch when returning to primary gaze, and pupils are 3.5 mm reactive. Diagnosis?',
      options: ['Ocular Myasthenia Gravis (Cogan lid twitch)', 'Compressive PCom CN III Palsy', 'Horner Syndrome', 'Microvascular CN III Palsy'],
      answer: 0,
      why: 'Fatigable ptosis on sustained upgaze + Cogan lid twitch + completely normal pupils is classic for neuromuscular junction fatigue in Ocular Myasthenia Gravis.'
    },
    {
      q: 'Neither eye moves left on leftward gaze, and only the RIGHT eye abducts on rightward gaze. Convergence is intact. What is this syndrome?',
      options: ['Left One-and-a-Half Syndrome (Left PPRF/VI + Left MLF)', 'Right One-and-a-Half Syndrome', 'Bilateral CN VI Palsy', 'Webino Syndrome'],
      answer: 0,
      why: 'Left PPRF/VI nuclear lesion causes complete left gaze palsy ("one"), and ipsilateral Left MLF lesion blocks left adduction on right gaze ("half").'
    },
    {
      q: '512 Hz Weber lateralizes to the RIGHT ear, and Right Rinne shows Bone Conduction > Air Conduction (BC > AC). What does the patient have?',
      options: ['Right Conductive Hearing Loss', 'Right Sensorineural Hearing Loss', 'Left Conductive Hearing Loss', 'Left Sensorineural Hearing Loss'],
      answer: 0,
      why: 'In conductive hearing loss, ambient masking noise is blocked so Weber lateralizes TOWARD the affected right ear, and Rinne flips negative (BC > AC).'
    },
    {
      q: 'Touching the RIGHT cornea produces NO right blink, but a brisk LEFT consensual blink. Which nerve is lesioned?',
      options: ['Right CN VII (efferent facial palsy)', 'Right CN V1 (afferent trigeminal loss)', 'Left CN VII', 'Right CN III'],
      answer: 0,
      why: 'Because the left eye blinked consensually, the Right CN V1 afferent signal reached the brainstem! Failure of the right eye alone to blink localizes to Right CN VII efferent.'
    },
    {
      q: 'Which visual field defect localizes specifically to compression of the central Optic Chiasm?',
      options: ['Bitemporal hemianopia', 'Right homonymous hemianopia', 'Monocular central scotoma', 'Binasal quadrantanopia'],
      answer: 0,
      why: 'Crossing nasal retinal fibers (carrying both temporal visual hemifields) decussate in the central optic chiasm directly above the pituitary gland.'
    },
    {
      q: 'Which cranial nerve exits DORSALLY from the midbrain and completely decussates?',
      options: ['CN IV (Trochlear)', 'CN VI (Abducens)', 'CN III (Oculomotor)', 'CN XII (Hypoglossal)'],
      answer: 0,
      why: 'CN IV exits dorsally below the inferior colliculi and crosses 100% in the superior medullary velum.'
    },
    {
      q: 'To test the RIGHT Sternocleidomastoid (CN XI), you ask the patient to rotate their chin against resistance to the:',
      options: ['LEFT', 'RIGHT', 'Ceiling', 'Right shoulder tilt'],
      answer: 0,
      why: 'Right SCM pulls the right mastoid process anteriorly toward the sternum, turning the chin to the CONTRALATERAL (left) side.'
    },
    {
      q: 'In a unilateral RIGHT CN X (Vagus) lesion, saying "Ahh" causes the uvula to pull:',
      options: ['To the LEFT (away from the lesion)', 'To the RIGHT (toward the lesion)', 'Straight down without movement', 'Forward onto tongue'],
      answer: 0,
      why: 'Unopposed healthy left levator veli palatini elevates the left arch and pulls the uvula AWAY from the weak right side.'
    },
    {
      q: 'In a unilateral RIGHT LMN CN XII lesion, protruding the tongue causes it to deviate:',
      options: ['To the RIGHT (toward the lesion)', 'To the LEFT (away from the lesion)', 'Midline only', 'Upward'],
      answer: 0,
      why: 'Unopposed left genioglossus pushes the tongue forward and rightward ("licks the lesion").'
    },
    {
      q: 'Which cranial nerve palsy is the classic "false localizing sign" of elevated intracranial pressure?',
      options: ['CN VI (Abducens)', 'CN IV (Trochlear)', 'CN V (Trigeminal)', 'CN VII (Facial)'],
      answer: 0,
      why: 'Downward brainstem displacement stretches CN VI over the petrous ridge in Dorello canal.'
    },
    {
      q: 'Which muscle is the conjugate YOKE pair of the Right Superior Oblique?',
      options: ['Left Inferior Rectus', 'Left Superior Rectus', 'Left Inferior Oblique', 'Left Medial Rectus'],
      answer: 0,
      why: 'Looking down and left couples Right adduction-depression (Right SO) with Left abduction-depression (Left IR).'
    }
  ];

  // Interactive 8-Step Spatial Bedside Flow (clickable in Mode 3!)
  const BEDSIDE_FLOW = [
    { step: 1, demoAction: 'cam_front', title: 'Inspection at Rest', nerves: 'CN III, IV, VII, XI', detail: 'Observe resting head tilt, palpebral fissures (ptosis), pupil symmetry (anisocoria), primary eye alignment, and nasolabial folds before touching a tool.' },
    { step: 2, demoAction: 'fields', title: 'Vision, Fields, Fundus & RAPD (II, III)', nerves: 'CN II, III', detail: 'Check corrected acuity, color plates, 4-quadrant confrontation fields, fundoscopy, direct/consensual pupil reaction, and Swinging Flashlight (RAPD).' },
    { step: 3, demoAction: 'auto_h', title: 'Ocular Motility, Cover & HINTS (III, IV, VI, VIII)', nerves: 'CN III, IV, VI, MLF, VIII', detail: 'Trace wide H-pattern, check sustained upgaze (Myasthenia), Convergence (MLF), Cover/Alt-Cover (tropia/Skew), Head Tilt (IV), and Head Impulse if vertiginous.' },
    { step: 4, demoAction: 'v_sensory', title: 'Facial Touch, Cornea & Jaw (V)', nerves: 'CN V', detail: 'Compare V1–V2–V3 touch/pinprick (sparing jaw angle), test corneal blink reflex, palpate masseters, and open jaw.' },
    { step: 5, demoAction: 'raise_brows', title: 'Facial Expression — Forehead First! (VII)', nerves: 'CN VII', detail: 'Raise eyebrows high (forehead sparing = central stroke!), squeeze eyes tightly shut, puff cheeks, and smile.' },
    { step: 6, demoAction: 'weber_rinne', title: 'Audition & 512 Hz Tuning Fork (VIII)', nerves: 'CN VIII', detail: 'Finger rub screening per ear, followed by 512 Hz Weber (midline forehead) and Rinne (mastoid BC vs canal AC).' },
    { step: 7, demoAction: 'say_ahh', title: 'Palate, Pharynx & Tongue (IX, X, XII)', nerves: 'CN IX, X, XII', detail: 'Listen to voice/cough; say "Ahh" for palatal elevation & uvula; inspect resting tongue for fasciculations BEFORE protruding.' },
    { step: 8, demoAction: 'shrug_shoulders', title: 'SCM, Trapezius & Olfaction (XI, I)', nerves: 'CN XI (+ CN I)', detail: 'Turn chin left/right against resistance (contralateral SCM), shrug shoulders (ipsilateral trapezius), and test CN I smell per nostril when indicated.' }
  ];

  return {
    CRANIAL_NERVES,
    EOM_MUSCLES,
    PATHOLOGY_PRESETS,
    SANDBOX_ITEMS,
    NERVE_DEFICITS,
    EXTRA_PATHWAYS,
    CLINICAL_CASES,
    RAPID_FIRE_QUESTIONS,
    BEDSIDE_FLOW
  };
})();
