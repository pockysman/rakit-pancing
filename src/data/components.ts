import type { ComponentId, TackleComponent } from "@/types/game";

export const COMPONENTS: Record<ComponentId, TackleComponent> = {
  stopper: {
    id: "stopper",
    name: "Stopper Karet",
    shortName: "Stopper",
    englishName: "Float Stopper",
    role: "Pengunci batas kedalaman",
    description:
      "Karet kecil yang diselipkan ke senar utama untuk menahan posisi pelampung atau timah bolong tanpa harus mengikat simpul.",
    group: "Pelampung & Stopper",
  },
  pelampung: {
    id: "pelampung",
    name: "Pelampung Bulat/Kapsul",
    shortName: "Pelampung",
    englishName: "Bobber / Float",
    role: "Indikator sambaran kolam",
    description:
      "Mengapung di permukaan kolam tenang untuk menahan umpan pada kedalaman target sekaligus menandakan saat ikan menyambar.",
    group: "Pelampung & Stopper",
  },
  "pelampung-arus": {
    id: "pelampung-arus",
    name: "Pelampung Ramping Arus",
    shortName: "Pelampung Arus",
    englishName: "Stream / Stick Float",
    role: "Stabil di arus sungai",
    description:
      "Berbentuk ramping dan memanjang agar tidak mudah terbaring atau tenggelam oleh dorongan arus sungai saat mengapung.",
    group: "Pelampung & Stopper",
  },
  "timah-merica": {
    id: "timah-merica",
    name: "Timah Merica",
    shortName: "Timah Merica",
    englishName: "Small Bead Sinker",
    role: "Penyeimbang pelampung",
    description:
      "Pemberat kecil yang membuat senar tegak lurus di bawah pelampung dan membantu melempar umpan lebih jauh di kolam.",
    group: "Pemberat (Timah)",
  },
  "timah-bolong": {
    id: "timah-bolong",
    name: "Timah Bolong (Sliding)",
    shortName: "Timah Bolong",
    englishName: "Egg / Sliding Sinker",
    role: "Pemberat dasar bebas gerak",
    description:
      "Memiliki lubang tengah agar senar bisa meluncur bebas saat ikan menarik umpan di dasar tanpa merasa ada beban berat.",
    group: "Pemberat (Timah)",
  },
  "timah-split": {
    id: "timah-split",
    name: "Timah Split-Shot",
    shortName: "Split-Shot",
    englishName: "Split-Shot Sinker",
    role: "Pemberat halus arus",
    description:
      "Pemberat kecil terbelah yang dijepit di senar untuk menyeimbangkan pelampung arus supaya umpan melayang natural.",
    group: "Pemberat (Timah)",
  },
  "timah-bandul": {
    id: "timah-bandul",
    name: "Timah Bandul Bawah",
    shortName: "Timah Bandul",
    englishName: "Bottom Drop Sinker",
    role: "Jangkar dasar sungai",
    description:
      "Dipasang paling bawah agar rangkaian menancap stabil di dasar sungai berarus deras sementara kail cabang tetap di atas.",
    group: "Pemberat (Timah)",
  },
  "timah-laut": {
    id: "timah-laut",
    name: "Timah Pemberat Laut",
    shortName: "Timah Laut",
    englishName: "Heavy Sea Sinker",
    role: "Penurun cepat ke dasar laut",
    description:
      "Pemberat ukuran besar (Jantung/Batu) agar umpan cepat turun menembus arus laut dan mencapai dasar berkarang.",
    group: "Pemberat (Timah)",
  },
  "timah-peluru": {
    id: "timah-peluru",
    name: "Timah Peluru (Bullet)",
    shortName: "Timah Peluru",
    englishName: "Bullet Sinker",
    role: "Pemberat Texas Rig anti-sangkut",
    description:
      "Berbentuk kerucut meruncing agar mudah membelah semak air dan eceng gondok tanpa tersangkut saat umpan casting ditarik.",
    group: "Pemberat (Timah)",
  },
  "kili-kili": {
    id: "kili-kili",
    name: "Kili-kili (Swivel)",
    shortName: "Kili-kili",
    englishName: "Barrel Swivel",
    role: "Penghubung anti kusut",
    description:
      "Berputar 360° untuk menghubungkan senar utama dengan leader atau kail agar senar tidak melintir dan kusut.",
    group: "Konektor & Senar",
  },
  "kili-cabang": {
    id: "kili-cabang",
    name: "Kili-kili Cabang (T-Swivel)",
    shortName: "Kili Cabang",
    englishName: "3-Way / T-Swivel",
    role: "Pembagi 2 jalur kail",
    description:
      "Kili-kili tiga arah yang menjaga kedua cabang kail tetap terpisah rapi di dalam air supaya tidak saling melilit.",
    group: "Konektor & Senar",
  },
  "kili-besar": {
    id: "kili-besar",
    name: "Kili-kili Heavy Duty",
    shortName: "Kili Besar",
    englishName: "Heavy Barrel Swivel",
    role: "Penahan tarikan predator laut",
    description:
      "Kili-kili berukuran besar dan kuat untuk menahan hentakan ikan laut seperti kakap, kerapu, maupun tenggiri.",
    group: "Konektor & Senar",
  },
  leader: {
    id: "leader",
    name: "Senar Leader",
    shortName: "Leader",
    englishName: "Shock / Tippet Leader",
    role: "Tahan gesek & samar di air",
    description:
      "Potongan senar fluorocarbon atau monofilament yang lebih tahan gesekan dan sulit terlihat ikan di dekat kail.",
    group: "Konektor & Senar",
  },
  "senar-pe": {
    id: "senar-pe",
    name: "Senar Utama PE (Braided)",
    shortName: "Senar PE",
    englishName: "Braided Main Line",
    role: "Sensitivitas tinggi casting",
    description:
      "Senar kepang tanpa regangan untuk lemparan jauh dan merasakan getaran sekecil apa pun saat teknik casting.",
    group: "Konektor & Senar",
  },
  "senar-bawah": {
    id: "senar-bawah",
    name: "Senar Bawah (Dropper)",
    shortName: "Senar Bawah",
    englishName: "Dropper Line",
    role: "Tali pengikat bandul bawah",
    description:
      "Senar penghubung menuju timah bandul di dasar; umumnya sedikit lebih kecil agar jika timah nyangkut, kail tetap aman.",
    group: "Konektor & Senar",
  },
  neklin: {
    id: "neklin",
    name: "Kawat Neklin",
    shortName: "Neklin",
    englishName: "Steel Wire Leader",
    role: "Anti putus gigi tajam",
    description:
      "Kawat baja tipis fleksibel yang wajib dipakai untuk melawan predator laut bergigi tajam seperti tenggiri atau barakuda.",
    group: "Konektor & Senar",
  },
  snap: {
    id: "snap",
    name: "Snap Casting",
    shortName: "Snap Lure",
    englishName: "Quick Snap Clip",
    role: "Ganti umpan tiruan cepat",
    description:
      "Klip pengunci praktis di ujung leader agar pemancing casting bisa berganti lure dengan cepat tanpa memotong simpul.",
    group: "Konektor & Senar",
  },
  "kail-umpan": {
    id: "kail-umpan",
    name: "Kail + Umpan",
    shortName: "Kail + Umpan",
    englishName: "Hook & Bait",
    role: "Pengait ikan kolam/sungai",
    description:
      "Kail tunggal berukuran proporsional dengan mulut ikan target yang sudah dipasangi umpan pelet, cacing, atau lumut.",
    group: "Kail & Umpan",
  },
  "kail-cabang-dua": {
    id: "kail-cabang-dua",
    name: "2 Cabang Kail + Umpan",
    shortName: "2 Kail Cabang",
    englishName: "Double Hook Rig",
    role: "Dua posisi umpan sekaligus",
    description:
      "Dua mata kail dengan panjang leader berbeda untuk menyajikan umpan pada dua ketinggian sekaligus di bawah pelampung.",
    group: "Kail & Umpan",
  },
  "kail-samping": {
    id: "kail-samping",
    name: "Kail Samping + Umpan",
    shortName: "Kail Samping",
    englishName: "Side Branch Hook",
    role: "Melayang di atas dasar arus",
    description:
      "Dipasang pada cabang samping agar umpan melambai mengikuti arus tepat di depan mulut ikan dasar sungai.",
    group: "Kail & Umpan",
  },
  "kail-laut": {
    id: "kail-laut",
    name: "Kail Laut + Umpan Potong",
    shortName: "Kail Laut",
    englishName: "Heavy Sea Hook & Cut Bait",
    role: "Kail kuat untuk ikan karang",
    description:
      "Kail baja tebal tahan karat berumpan potongan ikan/cumi segar untuk menaklukkan ikan dasar laut seperti kakap dan kerapu.",
    group: "Kail & Umpan",
  },
  "kail-atas": {
    id: "kail-atas",
    name: "Kail Atas (Punggung)",
    shortName: "Kail Atas",
    englishName: "Front / Dorsal Hook",
    role: "Pengait punggung umpan hidup",
    description:
      "Kail depan pada rangkaian koncer yang dikaitkan ringan di area punggung/hidung ikan umpan agar tetap berenang hidup.",
    group: "Kail & Umpan",
  },
  "kail-ekor": {
    id: "kail-ekor",
    name: "Kail Ekor (Trailing)",
    shortName: "Kail Ekor",
    englishName: "Trailing Hook",
    role: "Pengaman sambaran dari belakang",
    description:
      "Kail kedua di belakang kail atas yang dipasang dekat ekor untuk mengait predator yang menyambar bagian belakang ikan umpan.",
    group: "Kail & Umpan",
  },
  "umpan-hidup": {
    id: "umpan-hidup",
    name: "Umpan Ikan Hidup",
    shortName: "Ikan Hidup",
    englishName: "Live Bait Fish",
    role: "Memancing insting predator",
    description:
      "Ikan kecil hidup (kembung/selar/tembang) yang berenang alami sehingga memicu sambaran predator besar di laut terbuka.",
    group: "Kail & Umpan",
  },
  "soft-lure": {
    id: "soft-lure",
    name: "Soft Lure + Kail Weedless",
    shortName: "Soft Lure",
    englishName: "Weedless Soft Plastic",
    role: "Umpan tiruan anti-sangkut",
    description:
      "Umpan karet kenyal yang dipasangkan dengan kail offset/weedless sehingga ujung tajamnya terlindung dari rumput dan kayu.",
    group: "Kail & Umpan",
  },
};

export const GLOSSARY_COMPONENT_IDS: ComponentId[] = [
  "stopper",
  "pelampung",
  "pelampung-arus",
  "timah-merica",
  "timah-bolong",
  "timah-split",
  "timah-bandul",
  "timah-laut",
  "timah-peluru",
  "kili-kili",
  "kili-cabang",
  "kili-besar",
  "leader",
  "senar-pe",
  "neklin",
  "snap",
  "kail-umpan",
  "kail-laut",
  "umpan-hidup",
  "soft-lure",
];
