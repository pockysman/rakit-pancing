import type { KnotDefinition, KnotId } from "@/types/game";

export const KNOTS: Record<KnotId, KnotDefinition> = {
  "improved-clinch": {
    id: "improved-clinch",
    name: "Improved Clinch Knot",
    tagline: "Simpul serbaguna paling populer untuk mengikat kail atau kili-kili.",
    bestFor: "Kolam, Sungai, & Kail/Kili-kili",
    difficulty: "Pemula",
    steps: [
      "Masukkan ujung senar melewati lubang kail atau kili-kili sepanjang ±15 cm.",
      "Lilitkan ujung senar mengelilingi senar utama sebanyak 5–6 putaran rapi.",
      "Masukkan ujung ke celah kecil di dekat mata kail, lalu lewatkan ke lingkaran besar yang baru terbentuk.",
      "Basahi senar dengan sedikit air agar tidak panas oleh gesekan, lalu tarik perlahan sampai rapat.",
    ],
  },
  "loop-knot": {
    id: "loop-knot",
    name: "Loop Knot (Simpul Gelang)",
    tagline: "Memberi ruang gerak bebas supaya lure atau umpan berenang lebih natural.",
    bestFor: "Casting, Lure & Snap",
    difficulty: "Menengah",
    steps: [
      "Buat simpul sederhana (overhand knot) yang masih longgar sekitar 8 cm dari ujung senar.",
      "Masukkan ujung senar ke lubang lure atau snap, lalu kembalikan melewati simpul longgar tadi.",
      "Lilitkan ujung senar 2–3 kali pada senar utama lalu selipkan kembali ke celah lingkaran.",
      "Basahi sedikit dan tarik rapat sambil menahan ukuran gelang sekitar 1–1,5 cm.",
    ],
  },
  "dropper-loop": {
    id: "dropper-loop",
    name: "Dropper Loop",
    tagline: "Membuat cabang senar tegak lurus di tengah senar utama tanpa memotongnya.",
    bestFor: "Cabang Dua & Paternoster Sungai",
    difficulty: "Menengah",
    steps: [
      "Lipat bagian tengah senar utama membentuk sebuah lingkaran memanjang.",
      "Putar dan lilitkan kedua sisi lingkaran sebanyak 5–6 kali sehingga membentuk celah di bagian tengah.",
      "Tarik bagian puncak lingkaran utama menembus celah tengah tersebut.",
      "Basahi simpul lalu tarik kedua ujung senar utama perlahan sampai gelang cabang berdiri kaku ke samping.",
    ],
  },
  "fg-albright": {
    id: "fg-albright",
    name: "FG / Albright Knot",
    tagline: "Simpul kuat dan ramping untuk menyambung senar utama PE dengan shock leader.",
    bestFor: "Casting & Dasaran Laut",
    difficulty: "Lanjutan",
    steps: [
      "Tekuk ujung senar leader menjadi bentuk U (atau jaga tegang untuk FG Knot).",
      "Lilitkan senar utama PE dengan rapi mengelilingi leader sebanyak 10–14 kali bolak-balik.",
      "Kunci lilitan menggunakan 2–3 simpul setengah (half hitch) agar tidak melorot.",
      "Basahi, tarik kuat secara merata hingga sambungan ramping, lalu potong rapi sisa ujung senar.",
    ],
  },
};

export const KNOT_LIST: KnotDefinition[] = [
  KNOTS["improved-clinch"],
  KNOTS["loop-knot"],
  KNOTS["dropper-loop"],
  KNOTS["fg-albright"],
];
