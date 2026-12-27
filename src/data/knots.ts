import type { KnotDefinition, KnotId } from "@/types/game";

export const KNOTS: Record<KnotId, KnotDefinition> = {
  "improved-clinch": {
    id: "improved-clinch",
    name: "Improved Clinch Knot",
    tagline:
      "Simpul wajib nomor 1 buat pemula! Dipakai buat mengikat kail atau kili-kili agar tidak lepas saat ditarik ikan.",
    bestFor: "Mengikat Kail & Kili-kili (Kolam, Sungai, Laut)",
    difficulty: "Pemula",
    steps: [
      "Masukkan ujung senar (oranye) melewati lubang kecil di atas kail (mata kail) sepanjang ±15 cm.",
      "Lilitkan ujung senar (oranye) mengelilingi senar utama (biru) sebanyak 5–6 putaran rapi.",
      "Selipkan ujung senar ke celah kecil dekat mata kail, lalu lewatkan ke loop besar di atas lilitan.",
      "Basahi simpul dengan air (pelumas anti-panas), lalu tarik senar utama perlahan sampai rapat (72–88%).",
    ],
  },
  "loop-knot": {
    id: "loop-knot",
    name: "Loop Knot (Simpul Gelang)",
    tagline:
      "Simpul bergelang longgar supaya umpan buatan (lure) bebas goyang & berenang seperti ikan asli di air.",
    bestFor: "Mengikat Lure / Umpan Buatan (Casting & Snap)",
    difficulty: "Menengah",
    steps: [
      "Masukkan ujung senar melewati cincin depan lure, lalu siapkan simpul awal yang masih longgar.",
      "Lilitkan ujung senar 3 kali mengelilingi senar utama di atas simpul awal tadi.",
      "Selipkan kembali ujung senar masuk ke dalam loop longgar agar membentuk gelang kecil (±1 cm).",
      "Basahi sedikit dan tarik merata agar gelang tetap longgar dan lure bebas berenang.",
    ],
  },
  "dropper-loop": {
    id: "dropper-loop",
    name: "Dropper Loop",
    tagline:
      "Cara membuat cabang kail di tengah-tengah senar utama tanpa harus memotong senar utamanya.",
    bestFor: "Membuat Cabang 2 Kail / Paternoster",
    difficulty: "Menengah",
    steps: [
      "Lipat bagian tengah senar utama (biru) membentuk lengkungan / lingkaran memanjang.",
      "Putar & lilit kedua sisi lipatan sebanyak 5–6 kali sampai muncul celah terbuka di tengah.",
      "Tarik puncak lingkaran menembus celah tengah supaya cabang menonjol ke samping.",
      "Basahi simpul lalu tarik kedua ujung senar utama perlahan sampai cabang berdiri tegak.",
    ],
  },
  "fg-albright": {
    id: "fg-albright",
    name: "FG / Albright Knot",
    tagline:
      "Simpul penyambung super kuat dan ramping antara senar PE (tipis kuat) dengan leader (tahan gesekan gigi/karang).",
    bestFor: "Menyambung Senar PE + Shock Leader",
    difficulty: "Lanjutan",
    steps: [
      "Tekuk ujung leader (biru) jadi bentuk U, lalu masukkan ujung senar PE (oranye) lewat lengkungan U.",
      "Lilitkan senar PE dengan rapat mengelilingi kedua sisi leader sebanyak 8–14 putaran rapi.",
      "Kunci ujung lilitan memakai setengah simpul (half hitch) supaya tidak melorot saat digulung.",
      "Basahi, tarik kuat & merata sampai ramping, lalu gunting rapi sisa ujung kedua senar.",
    ],
  },
};

export const KNOT_LIST: KnotDefinition[] = [
  KNOTS["improved-clinch"],
  KNOTS["loop-knot"],
  KNOTS["dropper-loop"],
  KNOTS["fg-albright"],
];
