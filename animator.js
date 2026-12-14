const YogaAnimator = (() => {
  const W = 420;
  const H = 320;
  const MAT_Y = 272;

  const ENTRY_POSES = {
    standing: {
      head: [210, 68], neck: [210, 96], hip: [210, 164],
      lSh: [194, 102], lElb: [184, 138], lWri: [180, 172],
      rSh: [226, 102], rElb: [236, 138], rWri: [240, 172],
      lKnee: [198, 216], lAnk: [196, 268],
      rKnee: [222, 216], rAnk: [224, 268],
    },
    seated: {
      head: [210, 134], neck: [210, 162], hip: [210, 232],
      lSh: [194, 168], lElb: [182, 204], lWri: [176, 238],
      rSh: [226, 168], rElb: [238, 204], rWri: [244, 238],
      lKnee: [174, 250], lAnk: [194, 266],
      rKnee: [246, 250], rAnk: [226, 266],
    },
    tabletop: {
      head: [130, 164], neck: [154, 176], hip: [246, 178],
      lSh: [158, 180], lElb: [158, 224], lWri: [158, 268],
      rSh: [164, 180], rElb: [164, 224], rWri: [164, 268],
      lKnee: [242, 266], lAnk: [294, 266],
      rKnee: [250, 266], rAnk: [302, 266],
    },
    prone: {
      head: [104, 248], neck: [132, 252], hip: [224, 256],
      lSh: [136, 252], lElb: [122, 264], lWri: [102, 268],
      rSh: [142, 252], rElb: [130, 264], rWri: [110, 268],
      lKnee: [274, 262], lAnk: [328, 266],
      rKnee: [280, 262], rAnk: [334, 266],
    },
    supine: {
      head: [96, 248], neck: [124, 254], hip: [216, 256],
      lSh: [128, 254], lElb: [164, 262], lWri: [200, 266],
      rSh: [134, 254], rElb: [170, 262], rWri: [206, 266],
      lKnee: [272, 260], lAnk: [326, 266],
      rKnee: [278, 260], rAnk: [332, 266],
    },
  };

  const POSES = {
    neutral: { entry: "standing", focus: ["neck", "hip"], ...ENTRY_POSES.standing },
    adho_mukha_svanasana: {
      entry: "tabletop", focus: ["hip", "rElb"],
      head: [152, 184], neck: [166, 166], hip: [222, 108],
      lSh: [162, 166], lElb: [132, 214], lWri: [104, 268],
      rSh: [170, 168], rElb: [140, 216], rWri: [112, 268],
      lKnee: [262, 188], lAnk: [302, 268],
      rKnee: [270, 190], rAnk: [312, 268],
    },
    adho_mukha_vrksasana: {
      entry: "standing", focus: ["rElb", "hip"],
      head: [210, 232], neck: [210, 206], hip: [210, 140],
      lSh: [198, 204], lElb: [196, 236], lWri: [196, 268],
      rSh: [222, 204], rElb: [224, 236], rWri: [224, 268],
      lKnee: [204, 88], lAnk: [202, 38],
      rKnee: [216, 88], rAnk: [218, 38],
    },
    alanasana: {
      entry: "standing", focus: ["rKnee", "rSh"],
      head: [196, 78], neck: [196, 106], hip: [202, 174],
      lSh: [190, 108], lElb: [186, 68], lWri: [184, 30],
      rSh: [202, 108], rElb: [206, 68], rWri: [208, 30],
      lKnee: [252, 222], lAnk: [298, 266],
      rKnee: [148, 206], rAnk: [146, 268],
    },
    anjaneyasana: {
      entry: "tabletop", focus: ["hip", "rSh"],
      head: [192, 92], neck: [194, 120], hip: [204, 188],
      lSh: [188, 122], lElb: [194, 82], lWri: [206, 46],
      rSh: [200, 122], rElb: [208, 82], rWri: [220, 46],
      lKnee: [248, 266], lAnk: [304, 266],
      rKnee: [152, 212], rAnk: [150, 268],
    },
    ardha_chandrasana: {
      entry: "standing", focus: ["hip", "lAnk"],
      head: [122, 152], neck: [150, 158], hip: [218, 162],
      lSh: [152, 154], lElb: [152, 114], lWri: [152, 74],
      rSh: [152, 162], rElb: [152, 214], rWri: [152, 268],
      lKnee: [272, 154], lAnk: [326, 146],
      rKnee: [216, 214], rAnk: [216, 268],
    },
    ardha_matsyendrasana: {
      entry: "seated", focus: ["neck", "hip"],
      head: [214, 130], neck: [210, 158], hip: [210, 230],
      lSh: [190, 164], lElb: [164, 206], lWri: [156, 258],
      rSh: [228, 164], rElb: [246, 204], rWri: [224, 240],
      lKnee: [164, 254], lAnk: [228, 264],
      rKnee: [232, 198], rAnk: [188, 266],
    },
    ardha_navasana: {
      entry: "seated", focus: ["hip"],
      head: [124, 192], neck: [148, 206], hip: [212, 248],
      lSh: [150, 206], lElb: [188, 206], lWri: [228, 206],
      rSh: [154, 210], rElb: [194, 210], rWri: [234, 210],
      lKnee: [266, 232], lAnk: [320, 212],
      rKnee: [272, 234], rAnk: [326, 214],
    },
    ardha_pincha_mayurasana: {
      entry: "tabletop", focus: ["hip", "rElb"],
      head: [158, 204], neck: [172, 184], hip: [228, 118],
      lSh: [168, 184], lElb: [146, 264], lWri: [108, 268],
      rSh: [176, 186], rElb: [154, 264], rWri: [116, 268],
      lKnee: [266, 192], lAnk: [302, 268],
      rKnee: [274, 194], rAnk: [312, 268],
    },
    ashta_chandrasana: {
      entry: "standing", focus: ["rKnee", "rSh"],
      head: [198, 76], neck: [198, 104], hip: [204, 174],
      lSh: [192, 106], lElb: [190, 66], lWri: [190, 28],
      rSh: [204, 106], rElb: [206, 66], rWri: [208, 28],
      lKnee: [256, 222], lAnk: [302, 266],
      rKnee: [148, 204], rAnk: [146, 268],
    },
    baddha_konasana: {
      entry: "seated", focus: ["lKnee", "rKnee"],
      head: [210, 130], neck: [210, 158], hip: [210, 232],
      lSh: [194, 166], lElb: [184, 204], lWri: [202, 256],
      rSh: [226, 166], rElb: [236, 204], rWri: [218, 256],
      lKnee: [154, 246], lAnk: [202, 264],
      rKnee: [266, 246], rAnk: [218, 264],
    },
    bakasana: {
      entry: "standing", focus: ["rElb", "hip"],
      head: [146, 174], neck: [172, 172], hip: [236, 146],
      lSh: [172, 174], lElb: [178, 222], lWri: [174, 268],
      rSh: [178, 174], rElb: [184, 222], rWri: [180, 268],
      lKnee: [182, 206], lAnk: [248, 208],
      rKnee: [188, 208], rAnk: [254, 210],
    },
    balasana: {
      entry: "tabletop", focus: ["hip", "neck"],
      head: [132, 252], neck: [158, 238], hip: [234, 226],
      lSh: [158, 238], lElb: [118, 258], lWri: [78, 268],
      rSh: [164, 240], rElb: [124, 260], rWri: [84, 268],
      lKnee: [212, 266], lAnk: [268, 266],
      rKnee: [220, 266], rAnk: [276, 266],
    },
    bitilasana: {
      entry: "tabletop", focus: ["neck", "hip"],
      head: [128, 142], neck: [154, 168], hip: [248, 164],
      lSh: [156, 176], lElb: [156, 222], lWri: [156, 268],
      rSh: [164, 176], rElb: [164, 222], rWri: [164, 268],
      lKnee: [242, 266], lAnk: [294, 266],
      rKnee: [250, 266], rAnk: [302, 266],
    },
    camatkarasana: {
      entry: "tabletop", focus: ["hip", "rSh"],
      head: [146, 144], neck: [172, 140], hip: [234, 148],
      lSh: [174, 142], lElb: [166, 206], lWri: [162, 268],
      rSh: [176, 136], rElb: [142, 108], rWri: [108, 118],
      lKnee: [272, 206], lAnk: [312, 268],
      rKnee: [246, 212], rAnk: [262, 268],
    },
    dhanurasana: {
      entry: "prone", focus: ["hip", "rKnee"],
      head: [134, 182], neck: [154, 202], hip: [212, 250],
      lSh: [156, 202], lElb: [198, 206], lWri: [244, 192],
      rSh: [162, 204], rElb: [204, 208], rWri: [250, 194],
      lKnee: [264, 230], lAnk: [246, 188],
      rKnee: [272, 232], rAnk: [254, 190],
    },
    eka_pada_rajakapotasana: {
      entry: "tabletop", focus: ["hip"],
      head: [182, 134], neck: [184, 162], hip: [200, 232],
      lSh: [178, 166], lElb: [176, 214], lWri: [174, 266],
      rSh: [192, 166], rElb: [194, 214], rWri: [196, 266],
      lKnee: [152, 262], lAnk: [194, 264],
      rKnee: [258, 254], rAnk: [316, 264],
    },
    garudasana: {
      entry: "standing", focus: ["rKnee", "rElb"],
      head: [210, 80], neck: [210, 108], hip: [210, 174],
      lSh: [196, 112], lElb: [212, 136], lWri: [204, 102],
      rSh: [224, 112], rElb: [208, 136], rWri: [216, 102],
      lKnee: [208, 222], lAnk: [210, 268],
      rKnee: [224, 212], rAnk: [204, 246],
    },
    halasana: {
      entry: "supine", focus: ["hip", "neck"],
      head: [284, 252], neck: [258, 252], hip: [232, 164],
      lSh: [254, 252], lElb: [216, 262], lWri: [178, 266],
      rSh: [248, 252], rElb: [210, 262], rWri: [172, 266],
      lKnee: [178, 206], lAnk: [130, 264],
      rKnee: [184, 208], rAnk: [138, 264],
    },
    hanumanasana: {
      entry: "tabletop", focus: ["hip", "lKnee"],
      head: [210, 132], neck: [210, 160], hip: [210, 248],
      lSh: [198, 164], lElb: [194, 120], lWri: [194, 78],
      rSh: [222, 164], rElb: [226, 120], rWri: [226, 78],
      lKnee: [148, 262], lAnk: [90, 266],
      rKnee: [272, 262], rAnk: [330, 266],
    },
    malasana: {
      entry: "standing", focus: ["lKnee", "rKnee"],
      head: [210, 124], neck: [210, 152], hip: [210, 228],
      lSh: [196, 156], lElb: [176, 194], lWri: [206, 176],
      rSh: [224, 156], rElb: [244, 194], rWri: [214, 176],
      lKnee: [164, 214], lAnk: [178, 268],
      rKnee: [256, 214], rAnk: [242, 268],
    },
    marjaryasana: {
      entry: "tabletop", focus: ["neck", "hip"],
      head: [136, 186], neck: [158, 160], hip: [246, 172],
      lSh: [156, 174], lElb: [156, 222], lWri: [156, 268],
      rSh: [164, 174], rElb: [164, 222], rWri: [164, 268],
      lKnee: [242, 266], lAnk: [294, 266],
      rKnee: [250, 266], rAnk: [302, 266],
    },
    navasana: {
      entry: "seated", focus: ["hip"],
      head: [146, 152], neck: [164, 176], hip: [208, 248],
      lSh: [166, 178], lElb: [206, 178], lWri: [244, 178],
      rSh: [172, 180], rElb: [212, 180], rWri: [250, 180],
      lKnee: [248, 202], lAnk: [288, 154],
      rKnee: [254, 204], rAnk: [294, 156],
    },
    padmasana: {
      entry: "seated", focus: ["neck", "hip"],
      head: [210, 128], neck: [210, 156], hip: [210, 234],
      lSh: [192, 164], lElb: [172, 204], lWri: [160, 236],
      rSh: [228, 164], rElb: [248, 204], rWri: [260, 236],
      lKnee: [158, 256], lAnk: [218, 254],
      rKnee: [262, 256], rAnk: [202, 254],
    },
    parsva_virabhadrasana: {
      entry: "standing", focus: ["rKnee", "rSh"],
      head: [224, 82], neck: [218, 110], hip: [202, 176],
      lSh: [224, 114], lElb: [252, 164], lWri: [274, 212],
      rSh: [208, 110], rElb: [218, 66], rWri: [244, 34],
      lKnee: [254, 222], lAnk: [298, 268],
      rKnee: [148, 204], rAnk: [146, 268],
    },
    parsvottanasana: {
      entry: "standing", focus: ["hip", "rKnee"],
      head: [132, 188], neck: [158, 178], hip: [218, 156],
      lSh: [158, 182], lElb: [166, 224], lWri: [168, 266],
      rSh: [164, 182], rElb: [172, 224], rWri: [174, 266],
      lKnee: [248, 212], lAnk: [276, 268],
      rKnee: [196, 212], rAnk: [172, 268],
    },
    paschimottanasana: {
      entry: "seated", focus: ["hip"],
      head: [266, 202], neck: [240, 212], hip: [166, 248],
      lSh: [240, 212], lElb: [276, 232], lWri: [314, 254],
      rSh: [244, 216], rElb: [280, 236], rWri: [318, 256],
      lKnee: [242, 262], lAnk: [316, 266],
      rKnee: [248, 264], rAnk: [322, 266],
    },
    phalakasana: {
      entry: "tabletop", focus: ["hip", "rElb"],
      head: [108, 168], neck: [134, 174], hip: [224, 198],
      lSh: [136, 176], lElb: [136, 222], lWri: [136, 268],
      rSh: [144, 176], rElb: [144, 222], rWri: [144, 268],
      lKnee: [272, 232], lAnk: [320, 268],
      rKnee: [278, 234], rAnk: [326, 268],
    },
    pincha_mayurasana: {
      entry: "tabletop", focus: ["rElb", "hip"],
      head: [194, 228], neck: [204, 204], hip: [212, 138],
      lSh: [200, 204], lElb: [200, 264], lWri: [162, 268],
      rSh: [210, 204], rElb: [210, 264], rWri: [172, 268],
      lKnee: [208, 86], lAnk: [204, 36],
      rKnee: [218, 86], rAnk: [216, 36],
    },
    salamba_bhujangasana: {
      entry: "prone", focus: ["neck", "rElb"],
      head: [130, 176], neck: [148, 200], hip: [218, 254],
      lSh: [146, 204], lElb: [144, 264], lWri: [104, 268],
      rSh: [154, 204], rElb: [152, 264], rWri: [112, 268],
      lKnee: [272, 262], lAnk: [326, 266],
      rKnee: [278, 262], rAnk: [332, 266],
    },
    salamba_sarvangasana: {
      entry: "supine", focus: ["hip", "neck"],
      head: [264, 254], neck: [236, 252], hip: [222, 166],
      lSh: [234, 252], lElb: [204, 264], lWri: [216, 208],
      rSh: [228, 252], rElb: [198, 264], rWri: [210, 208],
      lKnee: [214, 108], lAnk: [208, 52],
      rKnee: [224, 108], rAnk: [218, 52],
    },
    setu_bandha_sarvangasana: {
      entry: "supine", focus: ["hip", "rKnee"],
      head: [110, 252], neck: [138, 248], hip: [224, 194],
      lSh: [142, 248], lElb: [182, 260], lWri: [222, 266],
      rSh: [148, 248], rElb: [188, 260], rWri: [228, 266],
      lKnee: [276, 196], lAnk: [282, 268],
      rKnee: [284, 198], rAnk: [290, 268],
    },
    sivasana: {
      entry: "supine", focus: ["neck"],
      ...ENTRY_POSES.supine,
    },
    supta_kapotasana: {
      entry: "supine", focus: ["hip", "rKnee"],
      head: [108, 252], neck: [136, 254], hip: [222, 256],
      lSh: [140, 252], lElb: [182, 224], lWri: [232, 212],
      rSh: [146, 254], rElb: [188, 228], rWri: [238, 216],
      lKnee: [248, 204], lAnk: [288, 208],
      rKnee: [272, 218], rAnk: [246, 202],
    },
    trikonasana: {
      entry: "standing", focus: ["hip", "rSh"],
      head: [134, 134], neck: [162, 146], hip: [218, 162],
      lSh: [164, 142], lElb: [164, 98], lWri: [164, 54],
      rSh: [164, 152], rElb: [160, 204], rWri: [158, 256],
      lKnee: [254, 214], lAnk: [290, 268],
      rKnee: [184, 214], rAnk: [152, 268],
    },
    upavistha_konasana: {
      entry: "seated", focus: ["hip"],
      head: [210, 162], neck: [210, 186], hip: [210, 238],
      lSh: [194, 190], lElb: [176, 226], lWri: [164, 262],
      rSh: [226, 190], rElb: [244, 226], rWri: [256, 262],
      lKnee: [148, 254], lAnk: [92, 266],
      rKnee: [272, 254], rAnk: [328, 266],
    },
    urdhva_dhanurasana: {
      entry: "supine", focus: ["hip", "rElb"],
      head: [156, 186], neck: [168, 166], hip: [228, 156],
      lSh: [166, 166], lElb: [150, 216], lWri: [148, 268],
      rSh: [174, 168], rElb: [158, 218], rWri: [156, 268],
      lKnee: [276, 196], lAnk: [284, 268],
      rKnee: [284, 198], rAnk: [292, 268],
    },
    urdhva_mukha_svanasana: {
      entry: "prone", focus: ["rElb", "hip"],
      head: [132, 134], neck: [148, 162], hip: [212, 230],
      lSh: [148, 166], lElb: [148, 218], lWri: [148, 268],
      rSh: [156, 166], rElb: [156, 218], rWri: [156, 268],
      lKnee: [268, 248], lAnk: [324, 266],
      rKnee: [274, 250], rAnk: [330, 266],
    },
    ustrasana: {
      entry: "tabletop", focus: ["hip", "neck"],
      head: [244, 134], neck: [224, 156], hip: [192, 196],
      lSh: [220, 158], lElb: [240, 208], lWri: [256, 260],
      rSh: [228, 160], rElb: [248, 210], rWri: [264, 260],
      lKnee: [194, 264], lAnk: [254, 266],
      rKnee: [202, 264], rAnk: [262, 266],
    },
    utkatasana: {
      entry: "standing", focus: ["rKnee", "rSh"],
      head: [178, 92], neck: [190, 118], hip: [232, 186],
      lSh: [186, 120], lElb: [162, 84], lWri: [138, 48],
      rSh: [194, 120], rElb: [170, 84], rWri: [146, 48],
      lKnee: [184, 214], lAnk: [194, 268],
      rKnee: [192, 216], rAnk: [202, 268],
    },
    uttanasana: {
      entry: "standing", focus: ["hip"],
      head: [180, 218], neck: [184, 190], hip: [212, 152],
      lSh: [180, 192], lElb: [182, 232], lWri: [184, 266],
      rSh: [188, 192], rElb: [190, 232], rWri: [192, 266],
      lKnee: [206, 210], lAnk: [206, 268],
      rKnee: [216, 210], rAnk: [216, 268],
    },
    utthita_hasta_padangusthasana: {
      entry: "standing", focus: ["lKnee", "rAnk"],
      head: [196, 68], neck: [196, 96], hip: [196, 164],
      lSh: [188, 102], lElb: [170, 134], lWri: [186, 162],
      rSh: [204, 102], rElb: [242, 122], rWri: [282, 138],
      lKnee: [196, 216], lAnk: [196, 268],
      rKnee: [246, 152], rAnk: [292, 140],
    },
    utthita_parsvakonasana: {
      entry: "standing", focus: ["rKnee", "lSh"],
      head: [148, 134], neck: [170, 150], hip: [216, 180],
      lSh: [172, 146], lElb: [138, 114], lWri: [104, 82],
      rSh: [172, 156], rElb: [164, 210], rWri: [162, 266],
      lKnee: [262, 224], lAnk: [306, 268],
      rKnee: [152, 206], rAnk: [150, 268],
    },
    vasisthasana: {
      entry: "tabletop", focus: ["hip", "rSh"],
      head: [130, 130], neck: [154, 146], hip: [226, 194],
      lSh: [154, 152], lElb: [154, 210], lWri: [154, 268],
      rSh: [156, 142], rElb: [156, 98], rWri: [156, 54],
      lKnee: [268, 232], lAnk: [308, 268],
      rKnee: [272, 228], rAnk: [312, 264],
    },
    virabhadrasana_one: {
      entry: "standing", focus: ["rKnee", "rSh"],
      head: [198, 76], neck: [198, 104], hip: [204, 174],
      lSh: [192, 106], lElb: [190, 66], lWri: [190, 28],
      rSh: [204, 106], rElb: [206, 66], rWri: [206, 28],
      lKnee: [254, 220], lAnk: [298, 268],
      rKnee: [148, 204], rAnk: [146, 268],
    },
    virabhadrasana_three: {
      entry: "standing", focus: ["hip", "lKnee"],
      head: [118, 154], neck: [146, 158], hip: [216, 160],
      lSh: [146, 156], lElb: [106, 154], lWri: [66, 152],
      rSh: [146, 162], rElb: [106, 160], rWri: [66, 158],
      lKnee: [216, 214], lAnk: [216, 268],
      rKnee: [272, 158], rAnk: [328, 156],
    },
    virabhadrasana_two: {
      entry: "standing", focus: ["rKnee", "lWri", "rWri"],
      head: [206, 80], neck: [206, 108], hip: [206, 176],
      lSh: [222, 114], lElb: [264, 114], lWri: [306, 114],
      rSh: [190, 114], rElb: [148, 114], rWri: [106, 114],
      lKnee: [256, 222], lAnk: [300, 268],
      rKnee: [148, 204], rAnk: [146, 268],
    },
    vrksasana: {
      entry: "standing", focus: ["lKnee", "rKnee"],
      head: [210, 68], neck: [210, 96], hip: [210, 164],
      lSh: [194, 102], lElb: [184, 64], lWri: [206, 30],
      rSh: [226, 102], rElb: [236, 64], rWri: [214, 30],
      lKnee: [204, 216], lAnk: [204, 268],
      rKnee: [254, 198], rAnk: [212, 202],
    },
  };

  let canvas = null;
  let ctx = null;
  let phaseLabelEl = null;
  let breathFillEl = null;

  let currentKey = "vrksasana";
  let isPlaying = true;
  let speed = 1;
  let cycleTime = 0;
  let lastFrame = null;
  const CYCLE_DURATION = 7.2;

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function interpolatePose(fromPose, toPose, t, breathOffset = 0) {
    const joints = [
      "head", "neck", "hip",
      "lSh", "lElb", "lWri",
      "rSh", "rElb", "rWri",
      "lKnee", "lAnk", "rKnee", "rAnk",
    ];
    const out = {};
    for (const j of joints) {
      const a = fromPose[j] || [210, 160];
      const b = toPose[j] || [210, 160];
      const x = lerp(a[0], b[0], t);
      let y = lerp(a[1], b[1], t);

      if (j === "head" || j === "neck" || j === "lSh" || j === "rSh") {
        y -= breathOffset * 3.2;
      } else if (j === "lElb" || j === "rElb" || j === "lWri" || j === "rWri") {
        y -= breathOffset * 1.8;
      }
      out[j] = [x, y];
    }
    return out;
  }

  function drawTaperedLimb(p1, p2, w1, w2, color) {
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    const len = Math.hypot(dx, dy);
    if (len < 0.5) return;
    const nx = -dy / len;
    const ny = dx / len;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(p1[0] + nx * w1, p1[1] + ny * w1);
    ctx.lineTo(p2[0] + nx * w2, p2[1] + ny * w2);
    ctx.lineTo(p2[0] - nx * w2, p2[1] - ny * w2);
    ctx.lineTo(p1[0] - nx * w1, p1[1] - ny * w1);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(p1[0], p1[1], w1, 0, Math.PI * 2);
    ctx.arc(p2[0], p2[1], w2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawStageBackground(breathNorm) {
    const bgGrad = ctx.createRadialGradient(W / 2, H * 0.42, 20, W / 2, H * 0.5, W * 0.7);
    bgGrad.addColorStop(0, "#17253d");
    bgGrad.addColorStop(1, "#0b1220");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const auraR = 64 + breathNorm * 22;
    const auraGrad = ctx.createRadialGradient(W / 2, 165, 8, W / 2, 165, auraR);
    auraGrad.addColorStop(0, "rgba(16, 185, 129, 0.20)");
    auraGrad.addColorStop(1, "rgba(16, 185, 129, 0)");
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(W / 2, 165, auraR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(58, MAT_Y - 6);
    ctx.lineTo(W - 58, MAT_Y - 6);
    ctx.lineTo(W - 32, MAT_Y + 18);
    ctx.lineTo(32, MAT_Y + 18);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(16, 185, 129, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(58, MAT_Y - 6);
    ctx.lineTo(W - 58, MAT_Y - 6);
    ctx.stroke();
  }

  function drawFigure(p, focusJoints, breathNorm, isHolding) {
    const xs = Object.values(p).map((pt) => pt[0]);
    const minX = Math.max(60, Math.min(...xs) - 18);
    const maxX = Math.min(W - 60, Math.max(...xs) + 18);
    const shadowGrad = ctx.createRadialGradient(
      (minX + maxX) / 2, MAT_Y + 2, 4,
      (minX + maxX) / 2, MAT_Y + 2, (maxX - minX) / 2
    );
    shadowGrad.addColorStop(0, "rgba(0, 0, 0, 0.48)");
    shadowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse((minX + maxX) / 2, MAT_Y + 2, (maxX - minX) / 2, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    const backLimb = "#0d7a5f";
    const frontLimb = "#10b981";
    const torsoGrad = ctx.createLinearGradient(p.neck[0], p.neck[1], p.hip[0], p.hip[1]);
    torsoGrad.addColorStop(0, "#34d399");
    torsoGrad.addColorStop(1, "#059669");

    drawTaperedLimb(p.hip, p.lKnee, 10, 7.5, backLimb);
    drawTaperedLimb(p.lKnee, p.lAnk, 7, 4.5, backLimb);
    drawTaperedLimb(p.lSh, p.lElb, 6.5, 5, backLimb);
    drawTaperedLimb(p.lElb, p.lWri, 4.8, 3.5, backLimb);

    drawTaperedLimb(p.neck, p.hip, 13.5, 11.5, torsoGrad);

    drawTaperedLimb(p.hip, p.rKnee, 10.5, 8, frontLimb);
    drawTaperedLimb(p.rKnee, p.rAnk, 7.5, 4.8, frontLimb);
    drawTaperedLimb(p.rSh, p.rElb, 7, 5.2, "#34d399");
    drawTaperedLimb(p.rElb, p.rWri, 5, 3.8, "#34d399");

    const headGrad = ctx.createRadialGradient(
      p.head[0] - 4, p.head[1] - 4, 2,
      p.head[0], p.head[1], 15
    );
    headGrad.addColorStop(0, "#a7f3d0");
    headGrad.addColorStop(1, "#10b981");
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(p.head[0], p.head[1], 14, 0, Math.PI * 2);
    ctx.fill();

    if (isHolding && focusJoints && focusJoints.length) {
      for (const jointName of focusJoints) {
        const pt = p[jointName];
        if (!pt) continue;
        const pulseR = 11 + breathNorm * 6;
        ctx.strokeStyle = `rgba(250, 204, 21, ${0.85 - breathNorm * 0.35})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], pulseR, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function renderFrame(timestamp) {
    if (!canvas || !ctx) return;
    if (lastFrame === null) lastFrame = timestamp;
    const dt = Math.min(0.05, (timestamp - lastFrame) / 1000);
    lastFrame = timestamp;

    if (isPlaying) {
      cycleTime = (cycleTime + dt * speed) % CYCLE_DURATION;
    }

    const target = POSES[currentKey] || POSES.vrksasana;
    const entry = ENTRY_POSES[target.entry] || ENTRY_POSES.standing;

    let blend = 0;
    let breathNorm = 0;
    let isHolding = false;
    let phaseText = "1. Entering Pose";

    if (cycleTime < 1.8) {
      blend = easeInOutCubic(cycleTime / 1.8);
      phaseText = "1. Inhale — Move smoothly into the pose";
    } else if (cycleTime < 5.6) {
      blend = 1;
      isHolding = true;
      const holdProgress = (cycleTime - 1.8) / 3.8;
      breathNorm = (Math.sin(holdProgress * Math.PI * 2 - Math.PI / 2) + 1) / 2;
      phaseText = breathNorm > 0.5
        ? "2. Hold & Align — Deep Inhale"
        : "2. Hold & Align — Slow Exhale";
    } else {
      blend = 1 - easeInOutCubic((cycleTime - 5.6) / 1.6);
      phaseText = "3. Release smoothly & repeat";
    }

    const interpolated = interpolatePose(entry, target, blend, isHolding ? breathNorm : 0);

    drawStageBackground(isHolding ? breathNorm : blend * 0.3);
    drawFigure(interpolated, target.focus, breathNorm, isHolding);

    if (phaseLabelEl) phaseLabelEl.textContent = phaseText;
    if (breathFillEl) breathFillEl.style.width = `${Math.round((cycleTime / CYCLE_DURATION) * 100)}%`;

    window.requestAnimationFrame(renderFrame);
  }

  function init({ canvasId, phaseId, progressId }) {
    canvas = document.getElementById(canvasId);
    phaseLabelEl = document.getElementById(phaseId);
    breathFillEl = document.getElementById(progressId);
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    lastFrame = null;
    window.requestAnimationFrame(renderFrame);
  }

  function setPose(poseKey) {
    const resolved = POSES[poseKey] ? poseKey : "vrksasana";
    if (resolved === currentKey) return;
    currentKey = resolved;
    cycleTime = 0;
  }

  function togglePlay() {
    isPlaying = !isPlaying;
    return isPlaying;
  }

  function replay() {
    cycleTime = 0;
    isPlaying = true;
  }

  function setSpeed(newSpeed) {
    speed = Number(newSpeed) || 1;
  }

  return { init, setPose, togglePlay, replay, setSpeed };
})();