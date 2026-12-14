const PostureEngine = (() => {
  const POSE_CATALOG = [
    {
      key: "adho_mukha_svanasana",
      sanskrit: "Adho Mukha Svanasana",
      hindi: "अधो मुख श्वानासन",
      english: "Downward-Facing Dog Pose",
      howTo: "Start on hands and knees, tuck toes, lift hips up and back into an inverted V, press palms firmly, and relax your head between your arms.",
      check: (m) => {
        const tips = [];
        let ok = true;
        const hip = Math.min(m.leftHip ?? 180, m.rightHip ?? 180);
        if (hip > 115) {
          tips.push("Press through your hands and lift your hips higher into an inverted V.");
          ok = false;
        }
        if ((m.leftElbow && m.leftElbow < 155) || (m.rightElbow && m.rightElbow < 155)) {
          tips.push("Straighten your elbows and lengthen your spine.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Strong Downward-Facing Dog! Relax your head and neck."] };
      },
    },
    {
      key: "adho_mukha_vrksasana",
      sanskrit: "Adho Mukha Vrksasana",
      hindi: "अधो मुख वृक्षासन",
      english: "Handstand Pose",
      howTo: "Place hands shoulder-width apart, engage your core, kick up smoothly with control, and stack shoulders over wrists and hips over shoulders.",
      check: (m) => {
        const tips = [];
        let ok = true;
        if ((m.leftElbow && m.leftElbow < 155) || (m.rightElbow && m.rightElbow < 155)) {
          tips.push("Lock out your elbows gently and stack shoulders over wrists.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Steady Handstand! Engage your core and keep your gaze steady."] };
      },
    },
    {
      key: "alanasana",
      sanskrit: "Alanasana",
      hindi: "आलानासन / उच्च आंजनेयासन",
      english: "Crescent High Lunge Pose",
      howTo: "Step one foot forward into a deep lunge with back heel lifted, square your hips forward, and reach arms straight overhead.",
      check: (m) => {
        const tips = [];
        let ok = true;
        const frontKnee = Math.min(m.leftKnee ?? 180, m.rightKnee ?? 180);
        if (frontKnee > 120) {
          tips.push("Bend your front knee deeper into a high crescent lunge.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Tall Crescent Lunge! Lift through the back heel and ribcage."] };
      },
    },
    {
      key: "anjaneyasana",
      sanskrit: "Anjaneyasana",
      hindi: "आंजनेयासन",
      english: "Low Lunge Pose",
      howTo: "Lower your back knee onto the mat, sink hips gently forward, lengthen your spine, and lift arms upward with a soft chest opening.",
      check: (m) => {
        const tips = [];
        let ok = true;
        if ((m.leftShoulder && m.leftShoulder < 120) || (m.rightShoulder && m.rightShoulder < 120)) {
          tips.push("Sweep your arms upward and open your chest softly.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Grounded Low Lunge! Keep hips level and breathe smoothly."] };
      },
    },
    {
      key: "ardha_chandrasana",
      sanskrit: "Ardha Chandrasana",
      hindi: "अर्ध चन्द्रासन",
      english: "Half Moon Pose",
      howTo: "Balance on one standing leg, hinge torso parallel to the floor, lift your back leg flex-footed, and open top arm and chest upward.",
      check: () => ({ ok: true, tips: ["Balanced Half Moon! Flex your lifted foot and stack hip over standing ankle."] }),
    },
    {
      key: "ardha_matsyendrasana",
      sanskrit: "Ardha Matsyendrasana",
      hindi: "अर्ध मत्स्येन्द्रासन",
      english: "Half Lord of the Fishes Twist",
      howTo: "Sit with one leg bent in and opposite foot stepped across, sit tall, and twist your torso gently toward the bent knee.",
      check: () => ({ ok: true, tips: ["Seated Half Lord of the Fishes! Lengthen on inhales and twist gently on exhales."] }),
    },
    {
      key: "ardha_navasana",
      sanskrit: "Ardha Navasana",
      hindi: "अर्ध नावासन",
      english: "Half Boat Pose",
      howTo: "Balance on your sit bones with torso reclined slightly back, legs hovering low, and arms reaching forward parallel to the floor.",
      check: () => ({ ok: true, tips: ["Half Boat Pose! Keep your lower back supported and core braced."] }),
    },
    {
      key: "ardha_pincha_mayurasana",
      sanskrit: "Ardha Pincha Mayurasana",
      hindi: "अर्ध पिंच मयूरासन / डॉल्फिन पोज",
      english: "Dolphin Pose",
      howTo: "Come onto forearms with elbows under shoulders, walk feet in slightly, lift hips high, and press through the forearms.",
      check: () => ({ ok: true, tips: ["Dolphin Pose! Press forearms firmly down and lift your hips high."] }),
    },
    {
      key: "ashta_chandrasana",
      sanskrit: "Ashta Chandrasana",
      hindi: "अष्ट चन्द्रासन",
      english: "High Lunge Pose",
      howTo: "Step into a deep lunge with front knee tracking over ankle, back leg strong, and arms reaching straight up.",
      check: (m) => {
        const tips = [];
        let ok = true;
        const frontKnee = Math.min(m.leftKnee ?? 180, m.rightKnee ?? 180);
        if (frontKnee > 120) {
          tips.push("Sink a little deeper into your front lunge knee.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Strong High Lunge! Reach evenly through both hands."] };
      },
    },
    {
      key: "baddha_konasana",
      sanskrit: "Baddha Konasana",
      hindi: "बद्ध कोणासन / तितली आसन",
      english: "Bound Angle / Butterfly Pose",
      howTo: "Sit tall, bring the soles of your feet together, let knees open outward toward the mat, and hold feet or ankles with a long spine.",
      check: () => ({ ok: true, tips: ["Bound Angle Pose! Sit tall on your sit bones and let knees soften outward."] }),
    },
    {
      key: "bakasana",
      sanskrit: "Bakasana",
      hindi: "बकासन / क्रो पोज",
      english: "Crow Pose",
      howTo: "Squat down, place hands shoulder-width apart, rest shins/knees near upper arms, shift weight forward, and lift feet off the floor.",
      check: () => ({ ok: true, tips: ["Crow Pose! Shift weight slightly forward into your palms and hug knees toward your arms."] }),
    },
    {
      key: "balasana",
      sanskrit: "Balasana",
      hindi: "बालासन",
      english: "Child's Pose",
      howTo: "Kneel on the mat, sit hips back toward heels, fold your torso forward, and rest forehead and arms comfortably.",
      check: () => ({ ok: true, tips: ["Child's Pose! Rest your forehead softly and let your shoulders release."] }),
    },
    {
      key: "bitilasana",
      sanskrit: "Bitilasana",
      hindi: "बिटिलासन / गाय मुद्रा",
      english: "Cow Pose",
      howTo: "On hands and knees, inhale as you drop your belly gently, lift chest and tailbone, and look slightly forward.",
      check: () => ({ ok: true, tips: ["Cow Pose! Drop your belly softly, lift your chest, and keep shoulders away from ears."] }),
    },
    {
      key: "camatkarasana",
      sanskrit: "Camatkarasana",
      hindi: "चमत्कारासन / वाइल्ड थिंग",
      english: "Wild Thing Pose",
      howTo: "From side plank, step top foot back onto the floor, lift hips toward the ceiling, and arc your top arm overhead.",
      check: () => ({ ok: true, tips: ["Wild Thing! Lift through the hips and open the front of your chest smoothly."] }),
    },
    {
      key: "dhanurasana",
      sanskrit: "Dhanurasana",
      hindi: "धनुरासन",
      english: "Bow Pose",
      howTo: "Lie face down, bend knees and hold ankles, then inhale to lift chest and thighs off the mat into a bow shape.",
      check: () => ({ ok: true, tips: ["Bow Pose! Lift chest and thighs evenly while keeping neck comfortable."] }),
    },
    {
      key: "eka_pada_rajakapotasana",
      sanskrit: "Eka Pada Rajakapotasana",
      hindi: "एक पाद राजकपोतासन",
      english: "One-Legged King Pigeon Pose",
      howTo: "Bring one shin forward toward the front of the mat and extend the back leg straight behind with hips squared.",
      check: () => ({ ok: true, tips: ["Pigeon Pose! Square your hips gently and breathe into any hip tightness."] }),
    },
    {
      key: "garudasana",
      sanskrit: "Garudasana",
      hindi: "गरुड़ासन",
      english: "Eagle Pose",
      howTo: "Soften your standing knee, cross one thigh over the other, wrap arms in front of your chest, and sit hips slightly back.",
      check: () => ({ ok: true, tips: ["Eagle Pose! Sink slightly into your standing leg and lift elbows to shoulder height."] }),
    },
    {
      key: "halasana",
      sanskrit: "Halasana",
      hindi: "हलासन",
      english: "Plow Pose",
      howTo: "Lie on your back, lift legs overhead and bring toes toward or onto the floor behind your head while supporting your back.",
      check: () => ({ ok: true, tips: ["Plow Pose! Keep your neck still—avoid turning your head while inverted."] }),
    },
    {
      key: "hanumanasana",
      sanskrit: "Hanumanasana",
      hindi: "हनुमानासन",
      english: "Monkey / Front Split Pose",
      howTo: "Slide your front heel forward and back leg backward along the floor, keeping hips squared and torso upright or gently lifted.",
      check: () => ({ ok: true, tips: ["Monkey Split! Square your hips and move only into a comfortable, pain-free stretch."] }),
    },
    {
      key: "malasana",
      sanskrit: "Malasana",
      hindi: "मालासन",
      english: "Garland / Yogic Squat Pose",
      howTo: "Turn toes slightly out, squat down between your heels, bring palms to heart center, and gently press elbows inside knees.",
      check: (m) => {
        const tips = [];
        let ok = true;
        const knee = Math.min(m.leftKnee ?? 180, m.rightKnee ?? 180);
        if (knee > 115) {
          tips.push("Lower your hips closer to the floor into a deep yogic squat.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Garland Pose! Lift your chest and press elbows gently against inner knees."] };
      },
    },
    {
      key: "marjaryasana",
      sanskrit: "Marjaryasana",
      hindi: "मार्जर्यासन / मार्जरी मुद्रा",
      english: "Cat Pose",
      howTo: "On hands and knees, exhale as you round your spine toward the ceiling, tuck tailbone, and let head release down.",
      check: () => ({ ok: true, tips: ["Cat Pose! Round your upper back smoothly and press the floor away with your hands."] }),
    },
    {
      key: "navasana",
      sanskrit: "Navasana",
      hindi: "नावासन",
      english: "Boat Pose",
      howTo: "Balance on your sit bones, lift chest and legs off the floor into a V-shape, and extend arms forward at shoulder height.",
      check: (m) => {
        const tips = [];
        let ok = true;
        const hip = Math.min(m.leftHip ?? 180, m.rightHip ?? 180);
        if (hip > 135) {
          tips.push("Engage your core and lift chest and legs into a balanced V-shape.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Boat Pose! Keep your collarbones wide and breath steady."] };
      },
    },
    {
      key: "padmasana",
      sanskrit: "Padmasana",
      hindi: "पद्मासन",
      english: "Lotus Pose",
      howTo: "Sit tall with spine straight, rest each foot lightly on the opposite thigh/crease, and place hands on knees or in chin mudra.",
      check: () => ({ ok: true, tips: ["Lotus Pose! Sit tall with a neutral spine and relaxed shoulders."] }),
    },
    {
      key: "parsva_virabhadrasana",
      sanskrit: "Parsva Virabhadrasana",
      hindi: "पार्श्व वीरभद्रासन / रिवर्स वॉरियर",
      english: "Reverse Warrior Pose",
      howTo: "Keep front knee bent in a lunge, slide back hand lightly down back leg, and reach front arm up and slightly back.",
      check: () => ({ ok: true, tips: ["Reverse Warrior! Keep your front knee bent and reach up and slightly back without collapsing."] }),
    },
    {
      key: "parsvottanasana",
      sanskrit: "Parsvottanasana",
      hindi: "पार्श्वोत्तानासन",
      english: "Pyramid Pose",
      howTo: "Step feet into a shorter stance with hips squared forward, hinge at the hips, and lower hands to shins, blocks, or floor.",
      check: () => ({ ok: true, tips: ["Pyramid Pose! Keep your front leg gently micro-bent and hinge from your hips."] }),
    },
    {
      key: "paschimottanasana",
      sanskrit: "Paschimottanasana",
      hindi: "पश्चिमोत्तानासन",
      english: "Seated Forward Bend",
      howTo: "Sit with legs extended straight in front of you, inhale to lengthen your spine, and hinge forward from your hips.",
      check: (m) => {
        const tips = [];
        let ok = true;
        const hip = Math.min(m.leftHip ?? 180, m.rightHip ?? 180);
        if (hip > 135) {
          tips.push("Hinge forward from your hips while keeping your spine long.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Seated Forward Bend! Breathe smoothly into the back of your legs."] };
      },
    },
    {
      key: "phalakasana",
      sanskrit: "Phalakasana",
      hindi: "फलाकासन / प्लैंक",
      english: "Plank Pose",
      howTo: "Align shoulders over wrists, keep legs extended and glutes engaged, and hold your body in one straight line from head to heels.",
      check: (m) => {
        const tips = [];
        let ok = true;
        if ((m.leftElbow && m.leftElbow < 155) || (m.rightElbow && m.rightElbow < 155)) {
          tips.push("Keep arms strong and straight under your shoulders.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Plank Pose! Keep hips level with shoulders and glutes engaged."] };
      },
    },
    {
      key: "pincha_mayurasana",
      sanskrit: "Pincha Mayurasana",
      hindi: "पिंच मयूरासन",
      english: "Forearm Stand Pose",
      howTo: "Press forearms and palms down with elbows shoulder-width apart, engage core, and lift legs upward into a forearm balance.",
      check: () => ({ ok: true, tips: ["Forearm Stand! Press evenly through forearms and draw ribs in toward your core."] }),
    },
    {
      key: "salamba_bhujangasana",
      sanskrit: "Salamba Bhujangasana",
      hindi: "सलम्ब भुजंगासन / स्फिंक्स पोज",
      english: "Supported Cobra / Sphinx Pose",
      howTo: "Rest on your belly and forearms with elbows under shoulders, lift your chest gently, and keep your gaze soft forward.",
      check: () => ({ ok: true, tips: ["Sphinx / Supported Cobra! Lift through the chest while keeping shoulders relaxed."] }),
    },
    {
      key: "salamba_sarvangasana",
      sanskrit: "Salamba Sarvangasana",
      hindi: "सलम्ब सर्वांगासन",
      english: "Supported Shoulder Stand",
      howTo: "Lie on your back, lift legs and hips straight up, support your upper back with your hands, and keep your neck still.",
      check: () => ({ ok: true, tips: ["Shoulder Stand! Keep weight on shoulders/upper arms and avoid turning your head."] }),
    },
    {
      key: "setu_bandha_sarvangasana",
      sanskrit: "Setu Bandha Sarvangasana",
      hindi: "सेतु बन्ध सर्वांगासन / ब्रिज पोज",
      english: "Bridge Pose",
      howTo: "Lie on your back with knees bent and feet hip-width apart, press through feet, and lift hips smoothly toward the ceiling.",
      check: () => ({ ok: true, tips: ["Bridge Pose! Press through feet and lift hips smoothly without squeezing glutes excessively."] }),
    },
    {
      key: "sivasana",
      sanskrit: "Sivasana / Savasana",
      hindi: "शवासन",
      english: "Corpse Pose",
      howTo: "Lie flat on your back with legs slightly apart, arms resting comfortably away from your sides with palms up, and relax completely.",
      check: () => ({ ok: true, tips: ["Savasana! Unclench your jaw, soften your face, and let your body rest completely."] }),
    },
    {
      key: "supta_kapotasana",
      sanskrit: "Supta Kapotasana",
      hindi: "सुप्त कपोतासन",
      english: "Reclined Pigeon Pose",
      howTo: "Lie on your back, cross one ankle over the opposite thigh, and gently draw the supporting leg toward you for a hip stretch.",
      check: () => ({ ok: true, tips: ["Reclined Pigeon! Keep shoulders relaxed on the floor and breathe deeply."] }),
    },
    {
      key: "trikonasana",
      sanskrit: "Trikonasana",
      hindi: "त्रिकोणासन",
      english: "Triangle Pose",
      howTo: "Step feet wide with legs straight, hinge sideways at the hip, rest lower hand on shin/ankle/block, and reach top arm straight up.",
      check: (m) => {
        const tips = [];
        let ok = true;
        if ((m.leftKnee && m.leftKnee < 160) || (m.rightKnee && m.rightKnee < 160)) {
          tips.push("Keep both legs straight with a slight micro-bend in the knees.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Triangle Pose! Lengthen both sides of your torso evenly."] };
      },
    },
    {
      key: "upavistha_konasana",
      sanskrit: "Upavistha Konasana",
      hindi: "उपविष्ट कोणासन",
      english: "Wide-Angle Seated Forward Bend",
      howTo: "Sit tall with legs spread wide and toes pointing up, then hinge gently forward from your hips while keeping your back long.",
      check: () => ({ ok: true, tips: ["Wide-Angle Seated Forward Bend! Keep toes pointing upward and spine long."] }),
    },
    {
      key: "urdhva_dhanurasana",
      sanskrit: "Urdhva Dhanurasana",
      hindi: "ऊर्ध्व धनुरासन / चक्रासन",
      english: "Wheel / Upward Bow Pose",
      howTo: "Lie on your back with knees bent and hands beside ears, press through hands and feet, and lift hips and chest into an arch.",
      check: () => ({ ok: true, tips: ["Wheel Pose! Press evenly through hands and feet and lift through the heart center."] }),
    },
    {
      key: "urdhva_mukha_svanasana",
      sanskrit: "Urdhva Mukha Svanasana",
      hindi: "ऊर्ध्व मुख श्वानासन",
      english: "Upward-Facing Dog Pose",
      howTo: "Press palms and tops of feet into the mat, lift chest and thighs slightly off the floor, and roll shoulders back and down.",
      check: () => ({ ok: true, tips: ["Upward-Facing Dog! Lift thighs slightly off the mat and draw shoulders back."] }),
    },
    {
      key: "ustrasana",
      sanskrit: "Ustrasana",
      hindi: "उष्ट्रासन",
      english: "Camel Pose",
      howTo: "Kneel with knees hip-width apart, press hips gently forward, lift through your chest, and reach hands toward your heels or lower back.",
      check: () => ({ ok: true, tips: ["Camel Pose! Lift through the chest and keep hips stacked over knees."] }),
    },
    {
      key: "utkatasana",
      sanskrit: "Utkatasana",
      hindi: "उत्कटासन / कुर्सी आसन",
      english: "Chair Pose",
      howTo: "Stand with feet together or hip-width, sit your hips back as if sitting in a chair, and raise both arms alongside your ears.",
      check: (m) => {
        const tips = [];
        let ok = true;
        const knee = Math.min(m.leftKnee ?? 180, m.rightKnee ?? 180);
        if (knee > 145) {
          tips.push("Sit your hips back and bend your knees deeper into Chair Pose.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Chair Pose! Keep weight balanced toward your heels and chest lifted."] };
      },
    },
    {
      key: "uttanasana",
      sanskrit: "Uttanasana",
      hindi: "उत्तानासन",
      english: "Standing Forward Bend",
      howTo: "Exhale and hinge forward from your hip creases, letting your torso hang long and relaxing your neck and shoulders.",
      check: (m) => {
        const tips = [];
        let ok = true;
        const hip = Math.min(m.leftHip ?? 180, m.rightHip ?? 180);
        if (hip > 125) {
          tips.push("Fold deeper from the hip creases and let your head hang heavy.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Standing Forward Bend! Soften knees as needed for hamstrings."] };
      },
    },
    {
      key: "utthita_hasta_padangusthasana",
      sanskrit: "Utthita Hasta Padangusthasana",
      hindi: "उत्थित हस्त पादांगुष्ठासन",
      english: "Extended Hand-to-Big-Toe Pose",
      howTo: "Stand tall on one leg, lift the opposite knee or extended leg forward, and hold your big toe or shin while keeping torso upright.",
      check: () => ({ ok: true, tips: ["Extended Hand-to-Big-Toe Pose! Keep standing leg strong and spine upright."] }),
    },
    {
      key: "utthita_parsvakonasana",
      sanskrit: "Utthita Parsvakonasana",
      hindi: "उत्थित पार्श्वकोणासन",
      english: "Extended Side Angle Pose",
      howTo: "Bend your front knee into a wide side lunge, rest front forearm on thigh or hand near floor, and reach top arm diagonally overhead.",
      check: (m) => {
        const tips = [];
        let ok = true;
        const frontKnee = Math.min(m.leftKnee ?? 180, m.rightKnee ?? 180);
        if (frontKnee > 118) {
          tips.push("Bend your front knee deeper into a strong side angle.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Extended Side Angle! Reach long from back heel through top fingertips."] };
      },
    },
    {
      key: "vasisthasana",
      sanskrit: "Vasisthasana",
      hindi: "वसिष्ठासन / साइड प्लैंक",
      english: "Side Plank Pose",
      howTo: "Stack shoulders over one supporting hand, stack or stagger your feet, lift your hips high, and reach top arm upward.",
      check: () => ({ ok: true, tips: ["Side Plank! Lift your bottom hip away from the floor and stack shoulders."] }),
    },
    {
      key: "virabhadrasana_one",
      sanskrit: "Virabhadrasana One",
      hindi: "वीरभद्रासन प्रथम (वॉरियर I)",
      english: "Warrior I Pose",
      howTo: "Step one foot forward and back foot anchored, bend front knee, square hips and chest forward, and reach arms overhead.",
      check: (m) => {
        const tips = [];
        let ok = true;
        const frontKnee = Math.min(m.leftKnee ?? 180, m.rightKnee ?? 180);
        if (frontKnee > 120) {
          tips.push("Bend your front knee deeper into Warrior I.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Warrior I! Square hips forward and reach evenly overhead."] };
      },
    },
    {
      key: "virabhadrasana_three",
      sanskrit: "Virabhadrasana Three",
      hindi: "वीरभद्रासन तृतीय (वॉरियर III)",
      english: "Warrior III Pose",
      howTo: "Balance on one standing leg, hinge torso forward parallel to the floor, extend back leg straight, and reach arms forward.",
      check: () => ({ ok: true, tips: ["Warrior III! Level your back hip and keep torso, back leg, and arms in a long line."] }),
    },
    {
      key: "virabhadrasana_two",
      sanskrit: "Virabhadrasana Two",
      hindi: "वीरभद्रासन द्वितीय (वॉरियर II)",
      english: "Warrior II Pose",
      howTo: "Take a wide stance, bend front knee toward 90°, keep back leg straight, and extend both arms parallel to the floor.",
      check: (m) => {
        const tips = [];
        let ok = true;
        const frontKnee = Math.min(m.leftKnee ?? 180, m.rightKnee ?? 180);
        if (frontKnee > 118) {
          tips.push("Bend your front knee deeper toward a 90° angle.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Warrior II! Keep both arms level and shoulders relaxed."] };
      },
    },
    {
      key: "vrksasana",
      sanskrit: "Vrksasana",
      hindi: "वृक्षासन",
      english: "Tree Pose",
      howTo: "Stand tall on one leg, place your other foot on your inner calf or upper thigh (avoiding the knee), and bring hands to heart or overhead.",
      check: (m) => {
        const tips = [];
        let ok = true;
        const standingKnee = Math.max(m.leftKnee ?? 0, m.rightKnee ?? 0);
        if (standingKnee && standingKnee < 165) {
          tips.push("Keep your standing leg strong and straight.");
          ok = false;
        }
        return { ok, tips: tips.length ? tips : ["Tree Pose! Fix your gaze on one steady point and breathe."] };
      },
    },
  ];

  const NEUTRAL_INFO = {
    key: "neutral",
    sanskrit: "Neutral",
    hindi: "तटस्थ मुद्रा",
    english: "Neutral Stance",
    howTo: "Stand or rest naturally in your neutral position while waiting between poses.",
  };

  const BY_KEY = Object.fromEntries(POSE_CATALOG.map((p) => [p.key, p]));

  function normalizeKey(rawLabel) {
    const s = (rawLabel || "").toLowerCase().trim();
    if (!s || s === "neutral" || s.includes("no pose") || s.includes("idle")) {
      return "neutral";
    }
    if (s.includes("svsnssana") || (s.includes("urdhva") && s.includes("svanasana"))) {
      return "urdhva_mukha_svanasana";
    }
    return s.replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  }

  function getPoseInfo(rawLabel) {
    const key = normalizeKey(rawLabel);
    if (key === "neutral") return NEUTRAL_INFO;
    return (
      BY_KEY[key] || {
        key,
        sanskrit: rawLabel || "Pose",
        hindi: "आसन",
        english: rawLabel || "Yoga Pose",
        howTo: "Hold steady alignment and breathe smoothly.",
      }
    );
  }

  function getCatalogIndexByKey(key) {
    return POSE_CATALOG.findIndex((p) => p.key === key);
  }

  function mapKeypoints(keypoints, minConfidence = 0.45) {
    const map = {};
    for (const kp of keypoints || []) {
      if (kp.score >= minConfidence) {
        map[kp.part] = kp.position;
      }
    }
    return map;
  }

  function calculateAngle(A, B, C) {
    if (!A || !B || !C) return null;
    const ab = { x: A.x - B.x, y: A.y - B.y };
    const cb = { x: C.x - B.x, y: C.y - B.y };
    const dot = ab.x * cb.x + ab.y * cb.y;
    const magAB = Math.hypot(ab.x, ab.y);
    const magCB = Math.hypot(cb.x, cb.y);
    if (magAB === 0 || magCB === 0) return null;
    const cosVal = Math.min(1, Math.max(-1, dot / (magAB * magCB)));
    return Math.round((Math.acos(cosVal) * 180) / Math.PI);
  }

  function evaluatePose(poseLabel, keypoints) {
    const key = normalizeKey(poseLabel);
    if (key === "neutral") {
      return {
        key: "neutral",
        isAligned: false,
        tips: ["Neutral pose active. Move into a yoga asana to begin coaching."],
      };
    }

    const k = mapKeypoints(keypoints, 0.45);
    const metrics = {
      leftKnee: calculateAngle(k.leftHip, k.leftKnee, k.leftAnkle),
      rightKnee: calculateAngle(k.rightHip, k.rightKnee, k.rightAnkle),
      leftElbow: calculateAngle(k.leftShoulder, k.leftElbow, k.leftWrist),
      rightElbow: calculateAngle(k.rightShoulder, k.rightElbow, k.rightWrist),
      leftShoulder: calculateAngle(k.leftHip, k.leftShoulder, k.leftElbow),
      rightShoulder: calculateAngle(k.rightHip, k.rightShoulder, k.rightElbow),
      leftHip: calculateAngle(k.leftShoulder, k.leftHip, k.leftKnee),
      rightHip: calculateAngle(k.rightShoulder, k.rightHip, k.rightKnee),
    };

    const pose = BY_KEY[key];
    if (pose && pose.check) {
      const result = pose.check(metrics);
      return {
        key,
        isAligned: result.ok,
        tips: result.tips,
      };
    }

    return {
      key,
      isAligned: true,
      tips: [`${poseLabel} detected. Focus on steady breathing and smooth alignment.`],
    };
  }

  return {
    POSE_CATALOG,
    NEUTRAL_INFO,
    normalizeKey,
    getPoseInfo,
    getCatalogIndexByKey,
    evaluatePose,
  };
})();