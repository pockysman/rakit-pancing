import type { CraftStep, KnotId } from "@/types/game";

export const RIG_CRAFT_STEPS: Record<string, CraftStep[]> = {
  "pelampung-dasar": [
    {
      id: "pd-1-stopper",
      type: "attach",
      attachVariant: "slide-depth",
      depthLabel: "1,5 m",
      title: "Atur Stopper Karet",
      coachCue: "Geser stopper ke garis kedalaman 1,5 m!",
      tip: "Stopper menjaga pelampung berhenti tepat di kedalaman zona makan ikan nila.",
      componentId: "stopper",
      timerSeconds: 18,
    },
    {
      id: "pd-2-float",
      type: "thread",
      title: "Masukkan Senar ke Pelampung",
      coachCue: "Seret ujung senar menembus lubang pelampung!",
      tip: "Ikuti panah bercahaya agar senar masuk rapi dari bawah ke atas.",
      componentId: "pelampung",
      timerSeconds: 18,
    },
    {
      id: "pd-3-wind",
      type: "wind",
      title: "Lilit Simpul Kili-kili",
      coachCue: "Putar jari melingkar 5 kali untuk melilit senar!",
      tip: "Putaran yang rapat membentuk Improved Clinch Knot yang kuat.",
      componentId: "kili-kili",
      targetTurns: 5,
      timerSeconds: 22,
    },
    {
      id: "pd-4-cinch",
      type: "wet-cinch",
      title: "Basahi & Tarik Rapat",
      coachCue: "Ketuk tetes air dulu, lalu tarik ke Zona Hijau!",
      tip: "Membasahi senar mencegah panas gesekan agar simpul tidak mudah putus.",
      componentId: "kail-umpan",
      timerSeconds: 20,
    },
    {
      id: "pd-5-snip",
      type: "snip",
      title: "Gunting Sisa Senar",
      coachCue: "Geser gunting melintasi garis potong putus-putus!",
      tip: "Sisakan sekitar 2–3 mm agar simpul tidak melorot saat strike.",
      componentId: "kail-umpan",
      timerSeconds: 15,
    },
  ],

  glosor: [
    {
      id: "gl-1-sinker",
      type: "thread",
      title: "Masukkan Timah Bolong",
      coachCue: "Tembuskan senar utama lewat lubang tengah timah bolong!",
      tip: "Senar harus meluncur bebas agar bawal/lele tidak curiga.",
      componentId: "timah-bolong",
      timerSeconds: 18,
    },
    {
      id: "gl-2-stopper",
      type: "attach",
      attachVariant: "slide-depth",
      depthLabel: "Batas Simpul",
      title: "Atur Stopper Pelindung",
      coachCue: "Geser stopper ke batas pelindung tepat di atas kili-kili!",
      tip: "Stopper melindungi simpul dari benturan timah saat melempar jauh.",
      componentId: "stopper",
      timerSeconds: 18,
    },
    {
      id: "gl-3-wind",
      type: "wind",
      title: "Lilit Kili-kili 5×",
      coachCue: "Putar melingkar 5 kali pada pangkal kili-kili!",
      tip: "Kili-kili menjaga leader pendek di bawah tidak melintir.",
      componentId: "kili-kili",
      targetTurns: 5,
      timerSeconds: 22,
    },
    {
      id: "gl-4-tuck",
      type: "tuck",
      title: "Selipkan ke Celah & Loop",
      coachCue: "Selipkan ujung senar melewati celah lalu loop luar!",
      tip: "Langkah ini mengunci erat lilitan sebelum ditarik kencang.",
      componentId: "leader",
      timerSeconds: 18,
    },
    {
      id: "gl-5-cinch",
      type: "wet-cinch",
      title: "Basahi & Tarik Rapat",
      coachCue: "Basahi simpul lalu tarik pas di Zona Hijau!",
      tip: "Rangkaian glosor siap duduk manis di dasar berlumpur!",
      componentId: "kail-umpan",
      timerSeconds: 20,
    },
  ],

  "cabang-dua": [
    {
      id: "cd-1-stopper",
      type: "attach",
      attachVariant: "slide-depth",
      depthLabel: "2,0 m",
      title: "Atur Stopper & Pelampung",
      coachCue: "Geser stopper ke kedalaman 2,0 m untuk menahan dua kail!",
      tip: "Dua kail menjangkau lapisan tengah dan dekat dasar sekaligus.",
      componentId: "pelampung",
      timerSeconds: 18,
    },
    {
      id: "cd-2-wind",
      type: "wind",
      title: "Putar Dropper Loop 5×",
      coachCue: "Putar jari 5 kali untuk membentuk lilitan cabang!",
      tip: "Bagian tengah senar dilipat lalu diputar agar jadi cabang tegak.",
      componentId: "kili-cabang",
      targetTurns: 5,
      timerSeconds: 22,
    },
    {
      id: "cd-3-tuck",
      type: "tuck",
      title: "Bentuk Cabang Kail",
      coachCue: "Selipkan puncak loop menembus celah tengah!",
      tip: "Cabang yang rapi mencegah kedua kail saling melilit.",
      componentId: "kail-cabang-dua",
      timerSeconds: 18,
    },
    {
      id: "cd-4-cinch",
      type: "wet-cinch",
      title: "Basahi & Kencangkan",
      coachCue: "Basahi simpul lalu tarik kuat sampai Zona Hijau!",
      tip: "Simpul cabang harus padat supaya berdiri kaku ke samping.",
      componentId: "kail-cabang-dua",
      timerSeconds: 20,
    },
    {
      id: "cd-5-snip",
      type: "snip",
      title: "Gunting Sisa Senar",
      coachCue: "Rapikan ujung sisa senar dengan gunting!",
      tip: "Ujung yang rapi tidak mudah mengait lumut atau kotoran kolam.",
      componentId: "kail-cabang-dua",
      timerSeconds: 15,
    },
  ],

  paternoster: [
    {
      id: "pt-1-wind",
      type: "wind",
      title: "Lilit Pangkal Kili-kili",
      coachCue: "Putar 5 kali untuk mengikat kili-kili utama!",
      tip: "Sambungan kuat di atas menahan hentakan ikan sungai berarus.",
      componentId: "kili-kili",
      targetTurns: 5,
      timerSeconds: 22,
    },
    {
      id: "pt-2-tuck",
      type: "tuck",
      title: "Selipkan Cabang Samping",
      coachCue: "Selipkan ujung leader melewati loop Dropper samping!",
      tip: "Umpan di cabang samping akan melambai alami mengikuti arus.",
      componentId: "kail-samping",
      timerSeconds: 18,
    },
    {
      id: "pt-3-thread",
      type: "thread",
      title: "Masukkan Timah Bandul",
      coachCue: "Masukkan senar bawah ke mata timah bandul!",
      tip: "Timah di paling bawah jadi jangkar kokoh di sungai deras.",
      componentId: "timah-bandul",
      timerSeconds: 18,
    },
    {
      id: "pt-4-cinch",
      type: "wet-cinch",
      title: "Basahi & Uji Kencang",
      coachCue: "Basahi simpul bandul lalu tarik ke Zona Hijau!",
      tip: "Senar bawah sedikit lebih kecil agar jika nyangkut, kail tetap aman.",
      componentId: "senar-bawah",
      timerSeconds: 20,
    },
    {
      id: "pt-5-snip",
      type: "snip",
      title: "Gunting Sisa Senar",
      coachCue: "Potong sisa senar tepat di garis putus-putus!",
      tip: "Bandul bawah siap menancap di dasar sungai baung!",
      componentId: "timah-bandul",
      timerSeconds: 15,
    },
  ],

  "pelampung-arus": [
    {
      id: "pa-1-thread",
      type: "thread",
      title: "Masukkan Pelampung Ramping",
      coachCue: "Seret senar melewati kolong pelampung arus!",
      tip: "Bentuk ramping membuat pelampung stabil membelah arus sungai.",
      componentId: "pelampung-arus",
      timerSeconds: 18,
    },
    {
      id: "pa-2-pinch",
      type: "attach",
      attachVariant: "pinch-split",
      title: "Jepit Timah Split-Shot",
      coachCue: "Ketuk tang 3 kali untuk menjepit split-shot di senar!",
      tip: "Pemberat halus ini menyeimbangkan pelampung agar hanyut natural.",
      componentId: "timah-split",
      timerSeconds: 16,
    },
    {
      id: "pa-3-wind",
      type: "wind",
      title: "Lilit Kili-kili Kecil 5×",
      coachCue: "Putar melingkar 5 kali pada kili-kili kecil!",
      tip: "Kili-kili ringan mencegah senar melintir di pusaran air.",
      componentId: "kili-kili",
      targetTurns: 5,
      timerSeconds: 22,
    },
    {
      id: "pa-4-cinch",
      type: "wet-cinch",
      title: "Basahi & Tarik Rapat",
      coachCue: "Ketuk tetes air lalu tarik ke Zona Hijau!",
      tip: "Simpul halus sangat penting untuk senar kecil pemburu nilem.",
      componentId: "kail-umpan",
      timerSeconds: 20,
    },
    {
      id: "pa-5-snip",
      type: "snip",
      title: "Gunting Sisa Senar",
      coachCue: "Geser gunting untuk merapikan ujung senar!",
      tip: "Potongan rapi membuat ikan jernih sungai tidak mudah curiga.",
      componentId: "kail-umpan",
      timerSeconds: 15,
    },
  ],

  "dasaran-laut": [
    {
      id: "dl-1-wind",
      type: "wind",
      title: "Lilit Albright / FG Knot",
      coachCue: "Putar 6 kali untuk mengunci leader tebal!",
      tip: "Sambungan kuat wajib dimiliki untuk ikan karang bertenaga.",
      componentId: "kili-besar",
      targetTurns: 6,
      timerSeconds: 24,
    },
    {
      id: "dl-2-thread",
      type: "thread",
      title: "Masukkan Timah Laut Besar",
      coachCue: "Masukkan senar melewati mata timah pemberat laut!",
      tip: "Timah besar cepat menembus arus bawah laut menuju karang.",
      componentId: "timah-laut",
      timerSeconds: 18,
    },
    {
      id: "dl-3-tuck",
      type: "tuck",
      title: "Kunci Kawat Neklin",
      coachCue: "Selipkan ujung pengunci kawat neklin melewati loop!",
      tip: "Neklin melindungi kail dari gigi tajam dan gesekan batu karang.",
      componentId: "neklin",
      timerSeconds: 18,
    },
    {
      id: "dl-4-cinch",
      type: "wet-cinch",
      title: "Basahi & Tarik Kencang",
      coachCue: "Basahi sambungan lalu tarik pas di Zona Hijau!",
      tip: "Uji kekuatan dulu sebelum diturunkan ke sarang kakap merah.",
      componentId: "kail-laut",
      timerSeconds: 20,
    },
    {
      id: "dl-5-snip",
      type: "snip",
      title: "Gunting Sisa Kawat/Senar",
      coachCue: "Potong rapi ujung sisa tepat di garis potong!",
      tip: "Berhati-hatilah karena kawat neklin cukup tajam saat dipotong.",
      componentId: "neklin",
      timerSeconds: 15,
    },
  ],

  koncer: [
    {
      id: "kc-1-wind",
      type: "wind",
      title: "Lilit Kili-kili Heavy Duty",
      coachCue: "Putar 6 kali pada pangkal kili-kili besar!",
      tip: "Kili besar menjaga kawat panjang koncer bebas berputar.",
      componentId: "kili-besar",
      targetTurns: 6,
      timerSeconds: 24,
    },
    {
      id: "kc-2-thread",
      type: "thread",
      title: "Masukkan Neklin ke Kail Atas",
      coachCue: "Seret kawat neklin menembus mata kail punggung!",
      tip: "Kail atas menopang posisi umpan agar berenang alami.",
      componentId: "kail-atas",
      timerSeconds: 18,
    },
    {
      id: "kc-3-tuck",
      type: "tuck",
      title: "Selipkan Simpul Kail Ekor",
      coachCue: "Selipkan ujung pengunci ke loop kail ekor (trailing)!",
      tip: "Kail kedua mengamankan sambaran tenggiri dari belakang.",
      componentId: "kail-ekor",
      timerSeconds: 18,
    },
    {
      id: "kc-4-hook",
      type: "attach",
      attachVariant: "hook-bait",
      title: "Kaitkan Punggung Ikan Hidup",
      coachCue: "Tarik ujung kail pelan melewati jalur punggung ikan!",
      tip: "Kaitkan ringan dekat sirip atas agar ikan umpan tetap hidup lama.",
      componentId: "umpan-hidup",
      timerSeconds: 20,
    },
    {
      id: "kc-5-cinch",
      type: "wet-cinch",
      title: "Uji Kekuatan Rangkaian",
      coachCue: "Basahi simpul pangkal lalu tarik ke Zona Hijau!",
      tip: "Koncer siap berlayar memburu predator laut terbuka!",
      componentId: "neklin",
      timerSeconds: 20,
    },
  ],

  "casting-texas": [
    {
      id: "ct-1-wind",
      type: "wind",
      title: "Lilit FG Knot PE–Leader",
      coachCue: "Putar 7 kali dengan rapi untuk menyambung PE & Leader!",
      tip: "FG Knot yang ramping meluncur mulus melewati ring joran casting.",
      componentId: "senar-pe",
      targetTurns: 7,
      timerSeconds: 25,
    },
    {
      id: "ct-2-tuck",
      type: "tuck",
      title: "Kunci Snap Casting",
      coachCue: "Selipkan ujung leader melewati loop snap!",
      tip: "Snap memungkinkan kamu ganti lure dengan cepat di lapangan.",
      componentId: "snap",
      timerSeconds: 18,
    },
    {
      id: "ct-3-thread",
      type: "thread",
      title: "Masukkan Timah Peluru",
      coachCue: "Masukkan leader menembus ujung runcing timah peluru!",
      tip: "Ujung runcing menghadap ke atas untuk membelah semak air.",
      componentId: "timah-peluru",
      timerSeconds: 18,
    },
    {
      id: "ct-4-hook",
      type: "attach",
      attachVariant: "hook-bait",
      title: "Pasang Soft Lure Weedless",
      coachCue: "Arahkan kail melengkung menembus punggung soft lure!",
      tip: "Sembunyikan ujung kail di permukaan karet agar anti-sangkut.",
      componentId: "soft-lure",
      timerSeconds: 20,
    },
    {
      id: "ct-5-snip",
      type: "snip",
      title: "Gunting Sisa Leader",
      coachCue: "Geser gunting untuk memotong ujung sisa leader!",
      tip: "Texas Rig anti-sangkut siap lempar ke sarang gabus & toman!",
      componentId: "leader",
      timerSeconds: 15,
    },
  ],
};

export const DOJO_KNOT_STEPS: Record<KnotId, CraftStep[]> = {
  "improved-clinch": [
    {
      id: "dk-ic-1",
      type: "thread",
      visualContext: "hook-eye",
      title: "Masukkan ke Mata Kail",
      coachCue: "Masukkan ujung senar (oranye) lewat lubang Mata Kail!",
      tip: "Sisakan sekitar 15 cm agar tanganmu mudah melilit di langkah berikutnya.",
      componentId: "kail-umpan",
      timerSeconds: 18,
      whatIsIt:
        "Lingkaran logam kecil adalah Mata Kail (lubang paling atas pada kail pancing). Garis oranye adalah ujung senar yang kamu pegang.",
      whyDoIt:
        "Supaya kail tersambung ke senar utama yang nyambung ke joran, dengan sisa panjang ±15 cm buat bahan lilitan.",
      ifWrong:
        "Kalau sisa senarnya terlalu pendek, kamu bakal kesusahan melilit 5 kali dan simpul jadi gampang lepas.",
      nodeHints: [
        "Pegang ujung senar (oranye)",
        "Masukkan menembus lubang Mata Kail",
        "Tarik keluar ke sisi kanan kail",
        "Sisakan ±15 cm untuk dililit",
      ],
    },
    {
      id: "dk-ic-2",
      type: "wind",
      visualContext: "hook-eye",
      title: "Lilit 5 Kali Rapi",
      coachCue: "Putar ujung senar 5 kali mengelilingi senar utama!",
      tip: "Jaga lilitan berjajar rapi ke kanan, jangan bertumpuk.",
      componentId: "kili-kili",
      targetTurns: 5,
      timerSeconds: 22,
      whatIsIt:
        "Garis biru adalah Senar Utama (nyambung ke joran). Bagian logam di kiri adalah Mata Kail. Tombol/lingkaran oranye adalah ujung senar yang berputar.",
      whyDoIt:
        "Lilitan 5× menciptakan gesekan pengunci. Saat ikan menarik, tiap lilitan saling menjepit erat sehingga kail tidak bisa meluncur lepas.",
      ifWrong:
        "Kalau cuma 1–2 lilitan, simpul bisa langsung melorot & kail copot saat kena tarikan ikan!",
    },
    {
      id: "dk-ic-3",
      type: "tuck",
      visualContext: "hook-eye",
      title: "Selipkan ke Celah & Loop",
      coachCue: "Lewatkan ujung senar ke Celah Dekat Mata Kail lalu Loop Besar!",
      tip: "Bagian inilah kunci utama Improved Clinch agar tidak pernah melorot.",
      componentId: "kail-umpan",
      timerSeconds: 18,
      whatIsIt:
        "Titik 2 adalah Celah Dekat Mata Kail (lubang kecil tepat di antara mata kail & lilitan pertama). Titik 3 adalah Loop Besar Pengunci di atas lilitan.",
      whyDoIt:
        "Menyelipkan ujung ke celah lalu loop besar mengunci lilitan dua kali lipat — inilah arti kata 'Improved' (versi lebih kuat).",
      ifWrong:
        "Kalau dilewatkan, ujung senar bisa keluar sendiri saat ditarik kencang dan simpul terurai.",
      nodeHints: [
        "Ambil ujung senar (oranye) di ujung lilitan",
        "Selipkan ke Celah Dekat Mata Kail",
        "Lewatkan ke Loop Besar Pengunci di atas",
      ],
    },
    {
      id: "dk-ic-4",
      type: "wet-cinch",
      visualContext: "hook-eye",
      title: "Basahi & Tarik Rapat",
      coachCue: "Ketuk tetes air sebagai pelumas, lalu tarik pas ke Zona Hijau!",
      tip: "Jangan pernah menarik rapat simpul senar dalam keadaan kering.",
      componentId: "kail-umpan",
      timerSeconds: 20,
      whatIsIt:
        "Tetes air adalah pelumas (di dunia nyata biasanya pakai air kolam atau sedikit ludah). Meteran bawah menunjukkan kekuatan tarikanmu.",
      whyDoIt:
        "Air mendinginkan gesekan antar-senar biar tidak panas/gosong. Tarikan Zona Hijau (72–88%) bikin simpul rapat sempurna tanpa melemahkan senar.",
      ifWrong:
        "Kalau kering, senar bisa terbakar gesekan & putus tiba-tiba. Kalau kendor (<60%) simpul melorot; kalau >95% senar bisa putus!",
    },
    {
      id: "dk-ic-5",
      type: "snip",
      visualContext: "hook-eye",
      title: "Gunting Sisa Ujung",
      coachCue: "Potong sisa senar tepat di garis merah (sisakan 2–3 mm)!",
      tip: "Jangan memotong terlalu mepet ke simpul utama.",
      componentId: "kail-umpan",
      timerSeconds: 15,
      whatIsIt:
        "Kotak gulungan oranye di kiri adalah Simpul Rapat yang sudah jadi. Garis merah putus-putus adalah batas aman memotong sisa ujung senar.",
      whyDoIt:
        "Merapikan sisa ujung supaya tidak gampang mengait rumput/lumut dan tidak membuat ikan curiga, sambil menyisakan 2–3 mm pengaman.",
      ifWrong:
        "Kalau dipotong terlalu mepet (0 mm), ujung pendek bisa masuk kembali ke celah simpul saat ditarik ikan besar dan simpul lepas!",
    },
  ],

  "loop-knot": [
    {
      id: "dk-lk-1",
      type: "thread",
      visualContext: "lure-ring",
      title: "Masukkan ke Cincin Lure",
      coachCue: "Tembuskan ujung senar (oranye) melewati cincin depan lure!",
      tip: "Lure butuh gelang longgar agar gerakannya bebas goyang seperti ikan asli.",
      componentId: "soft-lure",
      timerSeconds: 18,
      whatIsIt:
        "Cincin logam di depan umpan ikan tiruan (lure) adalah tempat menyambungkan senar.",
      whyDoIt:
        "Supaya kita bisa membentuk gelang kecil di depan lure, bukan ikatan mati yang kaku.",
      ifWrong:
        "Kalau diikat mati terlalu rapat, gerakan goyang lure jadi kaku dan kurang menarik ikan predator.",
      nodeHints: [
        "Pegang ujung senar (oranye)",
        "Masukkan ke Cincin Depan Lure",
        "Tarik memutar kembali ke kanan",
        "Sisakan ruang buat gelang ±1 cm",
      ],
    },
    {
      id: "dk-lk-2",
      type: "wind",
      visualContext: "lure-ring",
      title: "Lilit 3 Putaran",
      coachCue: "Putar ujung senar 3 kali di atas cincin lure!",
      tip: "Loop Knot cukup 3 lilitan supaya simpul tetap mungil.",
      componentId: "snap",
      targetTurns: 3,
      timerSeconds: 18,
      whatIsIt:
        "Garis biru adalah senar utama menuju joran. Putaran oranye membentuk batang pengunci tepat di atas cincin lure.",
      whyDoIt:
        "3 lilitan sudah cukup kuat menahan sentakan tanpa membuat simpul terlalu besar atau berat.",
      ifWrong:
        "Terlalu sedikit (1 lilitan) bisa lepas; terlalu banyak bikin gelang susah disetel.",
    },
    {
      id: "dk-lk-3",
      type: "tuck",
      visualContext: "lure-ring",
      title: "Selipkan Balik ke Loop",
      coachCue: "Kembalikan ujung senar melewati celah lalu loop pengunci!",
      tip: "Sisakan ukuran gelang sekitar 1 cm agar lure bebas berenang.",
      componentId: "snap",
      timerSeconds: 18,
      whatIsIt:
        "Loop pengunci adalah lingkaran kecil yang akan menahan ukuran gelang agar tidak menutup rapat saat ditarik.",
      whyDoIt:
        "Langkah ini mengunci gelang tetap terbuka sehingga lure bisa bergoyang kiri-kanan dengan natural.",
      ifWrong:
        "Kalau salah selip, gelang bisa menciut menjadi ikatan mati.",
      nodeHints: [
        "Pegang ujung senar (oranye)",
        "Selipkan ke Celah Dekat Cincin",
        "Lewatkan ke Loop Pengunci di atas",
      ],
    },
    {
      id: "dk-lk-4",
      type: "wet-cinch",
      visualContext: "lure-ring",
      title: "Basahi & Kencangkan",
      coachCue: "Basahi dulu lalu tarik pelan ke Zona Hijau!",
      tip: "Tarik merata supaya bentuk gelang tetap rapi ±1 cm.",
      componentId: "soft-lure",
      timerSeconds: 20,
      whatIsIt:
        "Tetes air melicinkan senar saat simpul mulai mengunci di atas gelang lure.",
      whyDoIt:
        "Biar senar tidak panas & putus, sekaligus memastikan simpul mengunci tanpa menghilangkan ruang gerak lure.",
      ifWrong:
        "Ditarik kering atau terlalu keras bisa bikin senar melemah dan putus saat strike gabus/toman.",
    },
    {
      id: "dk-lk-5",
      type: "snip",
      visualContext: "lure-ring",
      title: "Gunting Sisa Senar",
      coachCue: "Potong sisa ujung di garis merah (sisakan 2–3 mm)!",
      tip: "Sisa yang pendek mencegah lumut & rumput air tersangkut di lure.",
      componentId: "soft-lure",
      timerSeconds: 15,
      whatIsIt:
        "Garis merah adalah batas potong aman supaya ujung sisa tidak terlalu panjang maupun terlalu mepet.",
      whyDoIt:
        "Supaya gerakan lure mulus di air tanpa ekor senar yang mengganggu atau mengait tanaman air.",
      ifWrong:
        "Dipotong terlalu mepet bisa membuat simpul terbuka saat lure menghantam struktur air.",
    },
  ],

  "dropper-loop": [
    {
      id: "dk-dl-1",
      type: "thread",
      visualContext: "mid-line",
      title: "Siapkan Lipatan Tengah",
      coachCue: "Arahkan senar membentuk lipatan lingkaran di tengah!",
      tip: "Dropper Loop dibuat langsung di tengah senar utama tanpa memotongnya.",
      componentId: "kili-cabang",
      timerSeconds: 18,
      whatIsIt:
        "Ini adalah bagian tengah Senar Utama (biru) yang sedang dilipat menjadi lengkungan huruf U.",
      whyDoIt:
        "Supaya kamu bisa menambah cabang kail kedua di tengah senar tanpa memutus kekuatan senar utamanya.",
      ifWrong:
        "Kalau lipatannya terlalu kecil, nanti tidak ada cukup panjang buat diputar membentuk cabang.",
      nodeHints: [
        "Mulai dari sisi kiri lipatan",
        "Angkat ke puncak lengkungan tengah",
        "Turunkan ke sisi kanan",
        "Rapikan lipatan memanjang",
      ],
    },
    {
      id: "dk-dl-2",
      type: "wind",
      visualContext: "mid-line",
      title: "Putar Silang 5 Kali",
      coachCue: "Putar melingkar 5 kali agar terbentuk celah di tengah!",
      tip: "Semakin rapi putarannya, semakin kaku cabang berdiri ke samping.",
      componentId: "kail-samping",
      targetTurns: 5,
      timerSeconds: 22,
      whatIsIt:
        "Kedua sisi lipatan senar dipelintir bersama membentuk jalinan lilitan dengan ruang kecil di tengahnya.",
      whyDoIt:
        "Jalinan ini menjadi 'tulang' agar cabang kail menjulur kaku ke samping dan tidak mudah melilit senar utama.",
      ifWrong:
        "Kalau kurang dari 5 putaran, cabang gampang menempel/kusut dengan senar utama.",
    },
    {
      id: "dk-dl-3",
      type: "tuck",
      visualContext: "mid-line",
      title: "Tarik Puncak Loop",
      coachCue: "Selipkan puncak lingkaran menembus celah tengah!",
      tip: "Pegang puncak loop dengan kuat supaya tidak lepas kembali.",
      componentId: "kail-cabang-dua",
      timerSeconds: 18,
      whatIsIt:
        "Titik 2 adalah celah terbuka tepat di tengah lilitan. Titik 3 adalah arah keluar cabang baru ke samping.",
      whyDoIt:
        "Menarik puncak lipatan lewat celah tengah mengubah lipatan datar menjadi cabang T tegak lurus.",
      ifWrong:
        "Kalau puncak tidak melewati celah tengah, simpul langsung terlepas saat ditarik lurus.",
      nodeHints: [
        "Pegang puncak lipatan loop",
        "Selipkan menembus celah tengah",
        "Tarik keluar menjadi cabang samping",
      ],
    },
    {
      id: "dk-dl-4",
      type: "wet-cinch",
      visualContext: "mid-line",
      title: "Basahi & Tarik Dua Sisi",
      coachCue: "Basahi simpul lalu tarik ke Zona Hijau!",
      tip: "Tarik kedua ujung senar utama perlahan ke arah berlawanan.",
      componentId: "kail-cabang-dua",
      timerSeconds: 20,
      whatIsIt:
        "Air mendinginkan lilitan silang di tengah senar sebelum ditarik lurus mengunci cabang.",
      whyDoIt:
        "Agar bentuk T terkunci rapi dan senar utama tetap kuat tanpa luka panas.",
      ifWrong:
        "Tarik kering bisa merusak inti senar tepat di tengah rangkaianmu.",
    },
    {
      id: "dk-dl-5",
      type: "snip",
      visualContext: "mid-line",
      title: "Rapikan Ujung Cabang",
      coachCue: "Gunting tepat di garis merah bila ingin dijadikan 1 helai cabang!",
      tip: "Atau biarkan utuh sebagai loop jika ingin langsung mengaitkan kail bermata loop.",
      componentId: "kail-cabang-dua",
      timerSeconds: 15,
      whatIsIt:
        "Garis merah menunjukkan titik potong opsional kalau cabang loop ingin dibuka menjadi 1 utas senar kail.",
      whyDoIt:
        "Membuat panjang cabang rapi sehingga umpan melambai alami dan tidak saling menyangkut.",
      ifWrong:
        "Salah potong di dekat simpul utama bisa memutuskan seluruh rangkaian cabang.",
    },
  ],

  "fg-albright": [
    {
      id: "dk-fg-1",
      type: "thread",
      visualContext: "pe-leader",
      title: "Temukan PE & Leader",
      coachCue: "Masukkan senar PE (oranye) menembus tekukan U Leader (biru)!",
      tip: "Pastikan panjang leader cukup (±1 m) untuk meredam gesekan gigi/karang.",
      componentId: "senar-pe",
      timerSeconds: 18,
      whatIsIt:
        "Garis biru tebal adalah Shock Leader (senar tahan gesek). Garis oranye adalah Senar PE (senar utama tipis & kuat).",
      whyDoIt:
        "Supaya dua jenis senar berbeda ketebalan bisa disambung menjadi satu jalur yang mulus & super kuat.",
      ifWrong:
        "Kalau tidak melewati tekukan U dengan benar, lilitan PE tidak akan mencengkeram leader.",
      nodeHints: [
        "Pegang ujung senar PE (oranye)",
        "Masukkan ke dalam tekukan U Leader",
        "Sejajarkan di atas badan leader",
        "Sisakan ruang lilitan rapi",
      ],
    },
    {
      id: "dk-fg-2",
      type: "wind",
      visualContext: "pe-leader",
      title: "Lilit Rapat 8 Kali",
      coachCue: "Putar 8 kali untuk membungkus Leader dengan senar PE!",
      tip: "Di lapangan nyata, Albright Knot biasanya dililit 12–16 kali agar makin gigit.",
      componentId: "leader",
      targetTurns: 8,
      timerSeconds: 26,
      whatIsIt:
        "Senar PE (oranye) dililit rapat mengelilingi batang Leader (biru) membentuk lilitan seperti pegas/tabung ramping.",
      whyDoIt:
        "Makin kencang tarikan ikan, makin erat lilitan PE 'mencubit' leader (efek jebakan jari).",
      ifWrong:
        "Kalau lilitan jarang atau kurang banyak, senar PE licin bisa langsung melorot keluar dari leader!",
    },
    {
      id: "dk-fg-3",
      type: "tuck",
      visualContext: "pe-leader",
      title: "Kunci Setengah Simpul",
      coachCue: "Selipkan ujung PE untuk mengunci lilitan (half hitch)!",
      tip: "Kuncian ini menjaga lilitan tetap rapi saat digulung melewati cincin joran.",
      componentId: "leader",
      timerSeconds: 18,
      whatIsIt:
        "Ujung PE diselipkan melewati celah & loop pengunci di ujung tabung lilitan.",
      whyDoIt:
        "Mencegah lilitan PE bergeser mundur atau terbuka ketika tidak sedang ditarik tegang.",
      ifWrong:
        "Tanpa kuncian akhir, ujung lilitan cepat berantakan waktu terkena cincin ujung joran (tip guide).",
      nodeHints: [
        "Pegang ujung senar PE (oranye)",
        "Selipkan ke Celah Pengunci ujung lilitan",
        "Kunci lewat Loop Half Hitch",
      ],
    },
    {
      id: "dk-fg-4",
      type: "wet-cinch",
      visualContext: "pe-leader",
      title: "Basahi & Tarik Ramping",
      coachCue: "Basahi sambungan lalu tarik pas ke Zona Hijau!",
      tip: "Sambungan yang ramping tidak akan nyangkut saat dilempar jauh.",
      componentId: "senar-pe",
      timerSeconds: 20,
      whatIsIt:
        "Pelumas air membantu lilitan PE merapat rata menempel sempurna di permukaan leader biru.",
      whyDoIt:
        "Menjadikan profil sambungan super ramping & memastikan PE benar-benar menggigit leader sebelum dipakai casting/laut.",
      ifWrong:
        "Tarik kering merusak lapisan PE dan bikin leader berkerut sehingga sambungan gampang putus.",
    },
    {
      id: "dk-fg-5",
      type: "snip",
      visualContext: "pe-leader",
      title: "Gunting Sisa PE & Leader",
      coachCue: "Potong rapi sisa ujung di garis merah dekat pangkal sambungan!",
      tip: "Sisakan 2–3 mm saja supaya tidak nyangkut di ring joran.",
      componentId: "leader",
      timerSeconds: 15,
      whatIsIt:
        "Sambungan PE–Leader yang sudah padat di kiri. Garis merah adalah titik potong ujung sisa.",
      whyDoIt:
        "Sisa ujung yang pendek membuat lemparan lebih jauh dan mulus melewati setiap cincin joran.",
      ifWrong:
        "Sisa terlalu panjang memukul cincin joran saat lempar dan bikin kusut (wind knot).",
    },
  ],

  "fg-knot": [
    {
      id: "dk-fgk-1",
      type: "thread",
      visualContext: "fg-straight",
      title: "Silangkan PE & Leader Lurus",
      coachCue: "Tahan leader biru tetap lurus, lalu silangkan senar PE oranye!",
      tip: "Berbeda dari Albright (tekuk U), pada FG Knot asli leader wajib lurus tegang.",
      componentId: "senar-pe",
      timerSeconds: 18,
      whatIsIt:
        "Garis biru tebal adalah Shock Leader yang ditarik lurus. Garis oranye adalah Senar PE (braid) tipis yang super kuat.",
      whyDoIt:
        "Posisi silang awal membuat PE bisa mencengkeram lurus sepanjang permukaan leader tanpa tekukan besar.",
      ifWrong:
        "Kalau leader dibiarkan kendor atau ditekuk, anyaman PE tidak akan tersusun rapi seperti jebakan jari.",
    },
    {
      id: "dk-fgk-2",
      type: "wind",
      visualContext: "fg-straight",
      title: "Anyam Atas–Bawah 8×",
      coachCue: "Anyam PE bergantian ↑ Atas lalu ↓ Bawah melewati leader lurus!",
      tip: "Di lapangan untuk predator besar, biasanya dianyam 16–24 kali.",
      componentId: "leader",
      targetTurns: 8,
      timerSeconds: 26,
      whatIsIt:
        "Pola anyaman silang atas–bawah menciptakan efek Chinese finger trap (jebakan jari).",
      whyDoIt:
        "Semakin kencang ikan menarik, semakin erat lilitan PE menggigit ke dalam badan leader.",
      ifWrong:
        "Kalau arah anyaman tidak rapi atau terlalu jarang, PE licin langsung melorot keluar dari leader!",
    },
    {
      id: "dk-fgk-3",
      type: "tuck",
      visualContext: "fg-straight",
      title: "Kunci Half Hitch 2×",
      coachCue: "Kunci ujung anyaman melewati cincin Half Hitch 1 dan Half Hitch 2!",
      tip: "Setengah simpul menjaga anyaman tidak melonggar saat tidak ada beban.",
      componentId: "leader",
      timerSeconds: 18,
      whatIsIt:
        "Dua simpul setengah (half hitch) di ujung kanan berfungsi sebagai pagar pengunci anyaman PE.",
      whyDoIt:
        "Tanpa half hitch, ujung anyaman bisa buyar waktu meluncur memukul cincin joran (guide ring).",
      ifWrong:
        "Ujung anyaman cepat terurai sebelum sempat kena tarikan ikan besar.",
    },
    {
      id: "dk-fgk-4",
      type: "wet-cinch",
      visualContext: "fg-straight",
      title: "Basahi & Tarik Ramping",
      coachCue: "Basahi anyaman dulu, lalu tahan tombol tarik hingga ramping sempurna!",
      tip: "FG yang terpasang benar akan berubah warna sedikit lebih gelap di titik gigitannya.",
      componentId: "senar-pe",
      timerSeconds: 22,
      whatIsIt:
        "Tetes air mendinginkan gesekan antara serat PE yang kasar dan permukaan leader.",
      whyDoIt:
        "Tarikan stabil memastikan tiap baris anyaman menanam rapat rata ke dalam leader tanpa benjolan besar.",
      ifWrong:
        "Kalau kering atau setengah hati, anyaman PE belum menggigit dan akan melorot saat kena strike berat!",
    },
    {
      id: "dk-fgk-5",
      type: "snip",
      visualContext: "fg-straight",
      title: "Gunting Sisa Ramping",
      coachCue: "Potong rapi sisa ujung di garis merah (sisakan 2 mm)!",
      tip: "Sisa sependek ini membuat sambungan meluncur mulus melewati ring terkecil.",
      componentId: "leader",
      timerSeconds: 15,
      whatIsIt:
        "Sambungan FG Knot lurus yang sudah ramping di sepanjang leader biru.",
      whyDoIt:
        "Memaksimalkan jarak lempar casting & mencegah bunyi 'tek!' kasar di cincin ujung joran.",
      ifWrong:
        "Kalau ujung leader sisa kepanjangan, akan menghantam ring joran dan memicu kusut (wind knot).",
    },
  ],
};
