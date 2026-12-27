import type { RigCategory, RigDefinition } from "@/types/game";

export const CATEGORY_LABELS: Record<RigCategory, string> = {
  kolam: "Air Tawar & Kolam",
  sungai: "Sungai",
  laut: "Laut",
  casting: "Casting",
};

export const CATEGORY_ORDER: RigCategory[] = ["kolam", "sungai", "laut", "casting"];

export const RIGS: RigDefinition[] = [
  {
    id: "pelampung-dasar",
    name: "Pelampung Dasar",
    category: "kolam",
    categoryLabel: "Air Tawar & Kolam",
    difficulty: "Pemula",
    targetFish: ["Nila", "Mas", "Patin"],
    catchFishName: "Ikan Nila",
    summary:
      "Rangkaian klasik paling ramah pemula untuk kolam tenang. Stopper menahan pelampung agar umpan menggantung pas di zona makan ikan.",
    lessonSummary:
      "Stopper karet menentukan batas kedalaman pelampung, timah merica menjaga senar tegak lurus, dan kili-kili mencegah senar kusut saat ikan berputar.",
    spotCondition: "Kolam tenang kedalaman 1–2 meter",
    simType: "float-calm",
    knotIds: ["improved-clinch"],
    slots: [
      {
        slot: 1,
        label: "Slot 1 — Atas",
        expectedComponentId: "stopper",
        hint: "Stopper Karet (batas kedalaman pelampung)",
      },
      {
        slot: 2,
        label: "Slot 2 — Permukaan",
        expectedComponentId: "pelampung",
        hint: "Pelampung (indikator sambaran ikan)",
      },
      {
        slot: 3,
        label: "Slot 3 — Tengah",
        expectedComponentId: "timah-merica",
        hint: "Timah Merica (menegakkan senar)",
      },
      {
        slot: 4,
        label: "Slot 4 — Sambungan",
        expectedComponentId: "kili-kili",
        hint: "Kili-kili / Swivel (anti kusut)",
      },
      {
        slot: 5,
        label: "Slot 5 — Ujung Bawah",
        expectedComponentId: "kail-umpan",
        hint: "Kail + Umpan (pelet / cacing)",
      },
    ],
    distractorIds: ["neklin", "snap"],
    wrongReasons: {
      neklin:
        "Kawat Neklin khusus predator bergigi tajam di laut. Di kolam nila justru membuat umpan terlihat kaku dan ikan jadi curiga.",
      snap: "Snap Lure dipakai untuk gonta-ganti umpan tiruan saat casting, bukan pada rangkaian pelampung dasar.",
    },
    simCallouts: [
      { label: "Stopper", detail: "Atur kedalaman" },
      { label: "Pelampung", detail: "Tanda sambaran" },
      { label: "Timah Merica", detail: "Tegakkan senar" },
      { label: "Umpan", detail: "Zona makan nila" },
    ],
  },
  {
    id: "glosor",
    name: "Glosor (Tanpa Pelampung)",
    category: "kolam",
    categoryLabel: "Air Tawar & Kolam",
    difficulty: "Pemula",
    targetFish: ["Lele", "Bawal", "Patin"],
    catchFishName: "Ikan Bawal",
    summary:
      "Rangkaian dasaran tanpa pelampung dengan timah bolong yang bebas meluncur. Ikan tidak merasakan tahanan saat mulai menarik umpan.",
    lessonSummary:
      "Karena timah bolong duduk di dasar dan senar bebas meluncur melewati lubang timah, sambaran ikan dideteksi dari getaran dan lengkungan ujung joran.",
    spotCondition: "Kolam galatama / dasar berlumpur",
    simType: "bottom-sliding",
    knotIds: ["improved-clinch"],
    slots: [
      {
        slot: 1,
        label: "Slot 1 — Atas (Sliding)",
        expectedComponentId: "timah-bolong",
        hint: "Timah Bolong (senar utama meluncur bebas)",
      },
      {
        slot: 2,
        label: "Slot 2 — Penahan Simpul",
        expectedComponentId: "stopper",
        hint: "Stopper Karet (pelindung simpul dari benturan timah)",
      },
      {
        slot: 3,
        label: "Slot 3 — Sambungan",
        expectedComponentId: "kili-kili",
        hint: "Kili-kili (mencegah leader melintir)",
      },
      {
        slot: 4,
        label: "Slot 4 — Tali Bawah",
        expectedComponentId: "leader",
        hint: "Leader Pendek (samar di dekat dasar)",
      },
      {
        slot: 5,
        label: "Slot 5 — Ujung Bawah",
        expectedComponentId: "kail-umpan",
        hint: "Kail + Umpan (duduk manis di dasar kolam)",
      },
    ],
    distractorIds: ["pelampung", "timah-peluru"],
    wrongReasons: {
      pelampung:
        "Teknik glosor sengaja TIDAK memakai pelampung agar umpan rebah di dasar dan sambaran terbaca langsung dari ujung joran.",
      "timah-peluru":
        "Timah peluru dirancang untuk Texas Rig casting di semak air, bukan timah luncur dasaran kolam.",
    },
    simCallouts: [
      { label: "Timah Bolong", detail: "Senar meluncur bebas" },
      { label: "Stopper", detail: "Lindungi simpul" },
      { label: "Leader", detail: "Rebah di dasar" },
      { label: "Ujung Joran", detail: "Bergetar saat strike" },
    ],
  },
  {
    id: "cabang-dua",
    name: "Rangkaian Cabang Dua",
    category: "kolam",
    categoryLabel: "Air Tawar & Kolam",
    difficulty: "Pemula",
    targetFish: ["Mujair", "Nila", "Tombro"],
    catchFishName: "Ikan Mas",
    summary:
      "Menggunakan kili-kili cabang (T-Swivel) untuk menyajikan dua umpan sekaligus di kedalaman berbeda, memperbesar peluang strike.",
    lessonSummary:
      "Kili-kili cabang memisahkan dua senar kail agar tidak saling melilit, sementara pelampung dan timah merica menjaga keduanya stabil.",
    spotCondition: "Kolam / danau tenang berkapasitas ramai",
    simType: "float-double",
    knotIds: ["dropper-loop", "improved-clinch"],
    slots: [
      {
        slot: 1,
        label: "Slot 1 — Atas",
        expectedComponentId: "stopper",
        hint: "Stopper Karet (penahan batas pelampung)",
      },
      {
        slot: 2,
        label: "Slot 2 — Permukaan",
        expectedComponentId: "pelampung",
        hint: "Pelampung (menahan beban dua kail)",
      },
      {
        slot: 3,
        label: "Slot 3 — Pemberat",
        expectedComponentId: "timah-merica",
        hint: "Timah Merica (penyeimbang vertikal)",
      },
      {
        slot: 4,
        label: "Slot 4 — Pembagi Jalur",
        expectedComponentId: "kili-cabang",
        hint: "Kili-kili Cabang / T-Swivel (pemisah 2 jalur)",
      },
      {
        slot: 5,
        label: "Slot 5 — Ujung Bawah",
        expectedComponentId: "kail-cabang-dua",
        hint: "2 Cabang Kail + Umpan (dua kedalaman)",
      },
    ],
    distractorIds: ["neklin", "timah-laut"],
    wrongReasons: {
      neklin:
        "Kawat Neklin terlalu kaku dan berat untuk kolam nila/mas; gunakan senar biasa pada kedua cabang kail.",
      "timah-laut":
        "Timah laut terlalu berat dan akan langsung menenggelamkan pelampung kolam.",
    },
    simCallouts: [
      { label: "Pelampung", detail: "Tahan beban 2 kail" },
      { label: "T-Swivel", detail: "Cegah cabang kusut" },
      { label: "Kail Atas", detail: "Lapisan tengah" },
      { label: "Kail Bawah", detail: "Dekat dasar" },
    ],
  },
  {
    id: "paternoster",
    name: "Bandul Bawah (Paternoster)",
    category: "sungai",
    categoryLabel: "Sungai",
    difficulty: "Menengah",
    targetFish: ["Baung", "Tawes", "Hampala"],
    catchFishName: "Ikan Baung",
    summary:
      "Andalan sungai berarus! Timah bandul diletakkan paling bawah sebagai jangkar, sementara umpan melambai rapi dari cabang samping.",
    lessonSummary:
      "Menaruh timah di paling bawah membuat rangkaian tidak mudah hanyut terbawa arus deras, sekaligus mengangkat umpan tepat di depan ikan dasar sungai.",
    spotCondition: "Sungai berarus sedang hingga deras",
    simType: "river-bottom",
    knotIds: ["dropper-loop", "improved-clinch"],
    slots: [
      {
        slot: 1,
        label: "Slot 1 — Pangkal",
        expectedComponentId: "kili-kili",
        hint: "Kili-kili Atas (sambungan dari senar utama)",
      },
      {
        slot: 2,
        label: "Slot 2 — Cabang",
        expectedComponentId: "leader",
        hint: "Cabang Leader Samping (simpul Dropper Loop)",
      },
      {
        slot: 3,
        label: "Slot 3 — Umpan Melambai",
        expectedComponentId: "kail-samping",
        hint: "Kail Samping + Umpan (melayang di atas dasar)",
      },
      {
        slot: 4,
        label: "Slot 4 — Pengikat Dasar",
        expectedComponentId: "senar-bawah",
        hint: "Senar Bawah (lebih kecil agar kail aman jika nyangkut)",
      },
      {
        slot: 5,
        label: "Slot 5 — Jangkar Bawah",
        expectedComponentId: "timah-bandul",
        hint: "Timah Bandul Bawah (menancap di dasar sungai)",
      },
    ],
    distractorIds: ["pelampung", "snap"],
    wrongReasons: {
      pelampung:
        "Rangkaian paternoster menahan umpan di dekat dasar berarus; pelampung malah membuat rangkaian hanyut ke pinggir.",
      snap: "Snap casting tidak diperlukan pada paternoster dasaran sungai.",
    },
    simCallouts: [
      { label: "Arus Sungai", detail: "Aliran horizontal" },
      { label: "Kail Samping", detail: "Melambai natural" },
      { label: "Senar Bawah", detail: "Penjaga putus aman" },
      { label: "Timah Bandul", detail: "Jangkar di dasar" },
    ],
  },
  {
    id: "pelampung-arus",
    name: "Pelampung Arus",
    category: "sungai",
    categoryLabel: "Sungai",
    difficulty: "Menengah",
    targetFish: ["Nilem", "Wader", "Lalawak"],
    catchFishName: "Ikan Nilem",
    summary:
      "Dirancang khusus mengikuti aliran sungai secara halus memakai pelampung ramping tahan arus dan timah split-shot ringan.",
    lessonSummary:
      "Pelampung berbentuk ramping membelah arus lebih baik dibanding pelampung bulat. Split-shot membantu umpan tetap tenggelam alami mengikuti aliran.",
    spotCondition: "Sungai dangkal jernih berarus halus–sedang",
    simType: "river-float",
    knotIds: ["improved-clinch"],
    slots: [
      {
        slot: 1,
        label: "Slot 1 — Atas",
        expectedComponentId: "stopper",
        hint: "Stopper Karet (atur kedalaman di arus sungai)",
      },
      {
        slot: 2,
        label: "Slot 2 — Penanda Arus",
        expectedComponentId: "pelampung-arus",
        hint: "Pelampung Ramping Arus (stabil membelah aliran)",
      },
      {
        slot: 3,
        label: "Slot 3 — Penyeimbang Halus",
        expectedComponentId: "timah-split",
        hint: "Timah Split-Shot (pemberat jepit kecil)",
      },
      {
        slot: 4,
        label: "Slot 4 — Sambungan",
        expectedComponentId: "kili-kili",
        hint: "Kili-kili Kecil (anti melintir di arus)",
      },
      {
        slot: 5,
        label: "Slot 5 — Ujung Bawah",
        expectedComponentId: "kail-umpan",
        hint: "Kail Kecil + Umpan (lumut / cacing halus)",
      },
    ],
    distractorIds: ["timah-laut", "neklin"],
    wrongReasons: {
      "timah-laut":
        "Timah laut jauh terlalu berat; pelampung arus akan langsung tenggelam terseret ke dasar.",
      neklin:
        "Ikan sungai kecil seperti nilem dan wader tidak bergigi tajam, jadi kawat neklin tidak diperlukan.",
    },
    simCallouts: [
      { label: "Pelampung Ramping", detail: "Belah arus rapi" },
      { label: "Split-Shot", detail: "Beban jepit halus" },
      { label: "Kili-kili", detail: "Anti senar melintir" },
      { label: "Umpan", detail: "Hanyut natural" },
    ],
  },
  {
    id: "dasaran-laut",
    name: "Dasaran Laut (Neklin)",
    category: "laut",
    categoryLabel: "Laut",
    difficulty: "Menengah",
    targetFish: ["Kakap", "Kerapu", "Kurisi"],
    catchFishName: "Ikan Kakap Merah",
    summary:
      "Rangkaian tangguh untuk pinggiran dermaga atau perahu di atas karang. Memadukan timah besar dengan kawat neklin anti-putus.",
    lessonSummary:
      "Timah laut menembus arus bawah dengan cepat, sementara kawat neklin melindungi ujung rangkaian dari gigitan ikan karang dan gesekan batu.",
    spotCondition: "Laut pinggiran / dasar berkarang 10–30 m",
    simType: "sea-bottom",
    knotIds: ["fg-albright", "improved-clinch"],
    slots: [
      {
        slot: 1,
        label: "Slot 1 — Pangkal Kuat",
        expectedComponentId: "kili-besar",
        hint: "Kili-kili Besar (tahan hentakan ikan karang)",
      },
      {
        slot: 2,
        label: "Slot 2 — Penurun Cepat",
        expectedComponentId: "timah-laut",
        hint: "Timah Pemberat Laut (menembus arus bawah)",
      },
      {
        slot: 3,
        label: "Slot 3 — Sambungan Anti-Kusut",
        expectedComponentId: "kili-kili",
        hint: "Kili-kili Sambung (penghubung ke neklin)",
      },
      {
        slot: 4,
        label: "Slot 4 — Pelindung Gigi",
        expectedComponentId: "neklin",
        hint: "Kawat Neklin (anti putus gigi tajam & karang)",
      },
      {
        slot: 5,
        label: "Slot 5 — Ujung Bawah",
        expectedComponentId: "kail-laut",
        hint: "Kail Laut + Umpan Potong (ikan/cumi segar)",
      },
    ],
    distractorIds: ["pelampung", "timah-split", "stopper"],
    wrongReasons: {
      pelampung:
        "Dasaran laut mengandalkan pemberat besar untuk turun ke dasar karang, bukan pelampung permukaan.",
      "timah-split":
        "Timah split-shot terlalu ringan untuk arus laut dan tidak akan pernah mencapai dasar.",
      stopper:
        "Pada dasaran laut dengan neklin dan kili-kili besar ini, tidak ada pelampung yang perlu ditahan stopper.",
    },
    simCallouts: [
      { label: "Timah Laut", detail: "Tembus arus dalam" },
      { label: "Kawat Neklin", detail: "Anti gigi & karang" },
      { label: "Umpan Potong", detail: "Aroma pikat predator" },
      { label: "Dasar Karang", detail: "Sarang kakap/kerapu" },
    ],
  },
  {
    id: "koncer",
    name: "Rangkaian Koncer (Umpan Hidup)",
    category: "laut",
    categoryLabel: "Laut",
    difficulty: "Lanjutan",
    targetFish: ["Tenggiri", "Barakuda"],
    catchFishName: "Ikan Tenggiri",
    summary:
      "Rangkaian dua kail pada kawat neklin panjang untuk menyajikan ikan hidup yang tetap berenang bebas memancing predator ganas.",
    lessonSummary:
      "Kombinasi kail atas di punggung dan kail ekor memastikan predator yang menyambar dari belakang tetap terkail sempurna, sementara neklin mencegah senar putus.",
    spotCondition: "Laut terbuka lapisan atas–tengah",
    simType: "sea-livebait",
    knotIds: ["improved-clinch", "fg-albright"],
    slots: [
      {
        slot: 1,
        label: "Slot 1 — Pangkal Putar",
        expectedComponentId: "kili-besar",
        hint: "Kili-kili Heavy Duty (mencegah neklin terpelintir)",
      },
      {
        slot: 2,
        label: "Slot 2 — Kawat Panjang",
        expectedComponentId: "neklin",
        hint: "Kawat Neklin (wajib untuk gigi tajam tenggiri)",
      },
      {
        slot: 3,
        label: "Slot 3 — Kail Depan",
        expectedComponentId: "kail-atas",
        hint: "Kail Atas / Punggung (pengait utama ikan umpan)",
      },
      {
        slot: 4,
        label: "Slot 4 — Kail Belakang",
        expectedComponentId: "kail-ekor",
        hint: "Kail Ekor / Trailing (pengaman sambaran ekor)",
      },
      {
        slot: 5,
        label: "Slot 5 — Penyajian Akhir",
        expectedComponentId: "umpan-hidup",
        hint: "Umpan Ikan Hidup (berenang alami)",
      },
    ],
    distractorIds: ["timah-merica", "pelampung-arus", "soft-lure"],
    wrongReasons: {
      "timah-merica":
        "Koncer membiarkan ikan umpan berenang bebas alami di lapisan atas–tengah tanpa pemberat berat.",
      "pelampung-arus":
        "Pelampung arus dibuat untuk sungai dangkal, bukan rangkaian laut umpan hidup.",
      "soft-lure":
        "Teknik koncer menggunakan ikan umpan HIDUP asli untuk memikat predator laut terbuka.",
    },
    simCallouts: [
      { label: "Kili Besar", detail: "Anti neklin melintir" },
      { label: "Neklin Panjang", detail: "Tahan gigi tenggiri" },
      { label: "2 Kail Koncer", detail: "Punggung & ekor" },
      { label: "Ikan Hidup", detail: "Berenang memikat" },
    ],
  },
  {
    id: "casting-texas",
    name: "Leader + Snap + Texas Rig",
    category: "casting",
    categoryLabel: "Casting",
    difficulty: "Lanjutan",
    targetFish: ["Gabus", "Toman", "Bass"],
    catchFishName: "Ikan Gabus",
    summary:
      "Rangkaian casting modern yang sensitif dan anti-sangkut untuk menembus rawa, semak air, dan tumpukan kayu tempat predator bersembunyi.",
    lessonSummary:
      "Senar PE memberi sensitivitas tinggi, shock leader menyamarkan sambungan dan tahan gesek, snap memudahkan ganti lure, dan timah peluru + soft lure weedless menembus semak tanpa tersangkut.",
    spotCondition: "Rawa, danau bersemak & banyak tanaman air",
    simType: "casting-retrieve",
    knotIds: ["fg-albright", "loop-knot"],
    slots: [
      {
        slot: 1,
        label: "Slot 1 — Senar Utama",
        expectedComponentId: "senar-pe",
        hint: "Senar Utama PE (lemparan jauh & sensitif)",
      },
      {
        slot: 2,
        label: "Slot 2 — Peredam & Samar",
        expectedComponentId: "leader",
        hint: "Shock Leader Fluorocarbon (sambung FG Knot)",
      },
      {
        slot: 3,
        label: "Slot 3 — Klip Cepat",
        expectedComponentId: "snap",
        hint: "Snap Casting (mudah gonta-ganti lure)",
      },
      {
        slot: 4,
        label: "Slot 4 — Pembelah Semak",
        expectedComponentId: "timah-peluru",
        hint: "Timah Peluru / Bullet (anti sangkut rumput)",
      },
      {
        slot: 5,
        label: "Slot 5 — Umpan Tiruan",
        expectedComponentId: "soft-lure",
        hint: "Soft Lure + Kail Weedless (aksi menggoda predator)",
      },
    ],
    distractorIds: ["pelampung", "timah-bandul", "kili-cabang"],
    wrongReasons: {
      pelampung:
        "Teknik casting aktif melempar lalu menggulung (retrieve) lure, sehingga tidak memakai pelampung diam.",
      "timah-bandul":
        "Timah bandul dipakai untuk menancap di dasar sungai berarus, bukan ditarik menembus tanaman air.",
      "kili-cabang":
        "Texas Rig fokus pada satu lure ramping anti-sangkut agar tidak mengait rumput.",
    },
    simCallouts: [
      { label: "PE + Leader", detail: "Sensitif & tahan gesek" },
      { label: "Snap Lure", detail: "Cepat ganti umpan" },
      { label: "Timah Peluru", detail: "Belah semak air" },
      { label: "Soft Lure", detail: "Weedless anti-sangkut" },
    ],
  },
];

export function getRigById(id: string): RigDefinition | undefined {
  return RIGS.find((rig) => rig.id === id);
}
