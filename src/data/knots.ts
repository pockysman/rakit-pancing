import type { KnotDefinition, KnotId } from "@/types/game";

export const KNOTS: Record<KnotId, KnotDefinition> = {
  "improved-clinch": {
    id: "improved-clinch",
    name: "Improved Clinch Knot",
    tagline:
      "Simpul wajib nomor 1 buat pemula! Dipakai buat mengikat kail atau kili-kili agar tidak lepas saat ditarik ikan.",
    bestFor: "Mengikat Kail & Kili-kili (Kolam, Sungai, Laut)",
    difficulty: "Pemula",
    lineSpec: "Monofilamen 12 lb",
    lineNote:
      "Cocok untuk monofilamen & fluorocarbon. Jangan dipakai di senar PE licin tanpa lilitan ganda — PE gampang melorot!",
    targetLoadKg: 4.5,
    steps: [
      "Masukkan ujung senar (oranye) melewati lubang kecil di atas kail (mata kail) sepanjang ±15 cm.",
      "Lilitkan ujung senar (oranye) mengelilingi senar utama (biru) sebanyak 5–6 putaran rapi.",
      "Selipkan ujung senar ke celah kecil dekat mata kail, lalu lewatkan ke loop besar di atas lilitan.",
      "Basahi simpul dengan air (pelumas anti-panas), lalu tarik senar utama perlahan sampai rapat (72–88%).",
    ],
  },
  "loop-knot": {
    id: "loop-knot",
    name: "Loop Knot (Gelang Bebas)",
    tagline:
      "Simpul bergelang longgar (±1 cm) supaya umpan buatan (lure) bebas goyang & berenang seperti ikan asli di air.",
    bestFor: "Mengikat Lure / Umpan Buatan (Casting & Snap)",
    difficulty: "Menengah",
    lineSpec: "Mono / Fluorocarbon 15 lb",
    lineNote:
      "Wajib menyisakan gelang terbuka ±1 cm di depan cincin lure. Kalau ditarik mati menempel, gerakan lure jadi kaku!",
    targetLoadKg: 5.0,
    steps: [
      "Masukkan ujung senar melewati cincin depan lure, sambil menyisakan ruang gelang ±1 cm.",
      "Lilitkan ujung senar 3 kali mengelilingi senar utama di belakang ruang gelang.",
      "Selipkan kembali ujung senar ke celah dekat gelang lalu loop pengunci.",
      "Basahi sedikit dan tarik merata agar gelang ±1 cm tetap terbuka dan lure bebas berenang.",
    ],
  },
  "dropper-loop": {
    id: "dropper-loop",
    name: "Dropper Loop (Cabang T)",
    tagline:
      "Membuat cabang kail tegak lurus berbentuk huruf T di tengah senar utama tanpa memotong senar utamanya.",
    bestFor: "Membuat Cabang 2 Kail / Paternoster",
    difficulty: "Menengah",
    lineSpec: "Monofilamen 16 lb",
    lineNote:
      "Murni 1 senar utama tanpa potongan! Bisa dibiarkan loop utuh (loop-to-loop) atau digunting 1 sisi menjadi 1 helai cabang.",
    targetLoadKg: 6.0,
    steps: [
      "Angkat & lipat bagian tengah senar utama (biru) membentuk lengkungan di tengah.",
      "Putar & silangkan kedua sisi lipatan 5 kali sampai muncul celah terbuka di tengah.",
      "Tarik puncak lingkaran menembus celah tengah supaya cabang menonjol keluar.",
      "Basahi simpul lalu tarik kedua ujung senar utama berlawanan arah hingga berdiri tegak berbentuk T.",
    ],
  },
  "fg-albright": {
    id: "fg-albright",
    name: "Albright Knot (Tekuk U)",
    tagline:
      "Simpul penyambung kuat dengan leader ditekuk huruf U, praktis dipakai di lapangan untuk PE ke shock leader.",
    bestFor: "Menyambung Senar PE + Shock Leader (Praktis)",
    difficulty: "Lanjutan",
    lineSpec: "PE 20 lb + Leader 35 lb",
    lineNote:
      "Ini adalah Albright Knot (leader ditekuk U). Lebih cepat diikat di pinggir sungai/kapal dibanding FG Knot asli.",
    targetLoadKg: 9.5,
    steps: [
      "Tekuk ujung leader (biru) jadi bentuk U, lalu masukkan ujung senar PE (oranye) lewat lengkungan U.",
      "Lilitkan senar PE dengan rapat mengelilingi kedua sisi leader sebanyak 8–14 putaran rapi.",
      "Kunci ujung lilitan memakai setengah simpul (half hitch) supaya tidak melorot saat digulung.",
      "Basahi, tarik kuat & merata sampai ramping, lalu gunting rapi sisa ujung kedua senar.",
    ],
  },
  "fg-knot": {
    id: "fg-knot",
    name: "FG Knot (Anyaman PE–Leader)",
    tagline:
      "Simpul sambung paling ramping & terkuat di dunia! Leader tetap lurus, PE dianyam silang seperti jebakan jari.",
    bestFor: "Casting Jauh & Predator Besar (PE + Leader)",
    difficulty: "Lanjutan",
    lineSpec: "PE 20 lb + Leader 40 lb",
    lineNote:
      "Leader biru tetap LURUS tegang! Makin keras ikan menarik, makin erat anyaman PE mencengkeram (Chinese finger trap).",
    targetLoadKg: 12.0,
    steps: [
      "Tahan shock leader (biru) tetap lurus tegang, lalu silangkan senar PE (oranye) di atasnya.",
      "Anyam senar PE bergantian atas–bawah 8× (di lapangan 16–24×) membentuk tabung rapat.",
      "Kunci ujung anyaman dengan 2× setengah simpul (half hitch) agar tidak buyar.",
      "Basahi dan tarik kuat sampai anyaman PE menggigit ke dalam permukaan leader.",
    ],
  },
};

export const KNOT_LIST: KnotDefinition[] = [
  KNOTS["improved-clinch"],
  KNOTS["loop-knot"],
  KNOTS["dropper-loop"],
  KNOTS["fg-albright"],
  KNOTS["fg-knot"],
];
