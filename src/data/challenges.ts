import type { SpotChallenge } from "@/types/game";

export const SPOT_CHALLENGES: SpotChallenge[] = [
  {
    id: "spot-kolam-nila",
    title: "Kolam Pemancingan Tenang",
    category: "kolam",
    scenario:
      "Air kolam tenang dengan kedalaman sekitar 1,5 meter. Ikan nila terlihat aktif makan di lapisan tengah hingga dekat permukaan.",
    waterDepth: "1,5 meter",
    current: "Tenang",
    targetFish: "Ikan Nila & Mas",
    options: [
      { rigId: "pelampung-dasar", label: "Pelampung Dasar (Kolam)" },
      { rigId: "koncer", label: "Rangkaian Koncer (Umpan Hidup)" },
      { rigId: "dasaran-laut", label: "Dasaran Laut (Neklin)" },
    ],
    correctRigId: "pelampung-dasar",
    explanation:
      "Di kolam tenang dengan target ikan lapisan tengah, Pelampung Dasar paling efektif karena stopper bisa mengatur kedalaman umpan dengan presisi.",
  },
  {
    id: "spot-galatama-bawal",
    title: "Dasar Kolam Berlumpur",
    category: "kolam",
    scenario:
      "Targetmu ikan bawal dan lele yang suka menyambar umpan di dasar lumpur. Ikan sering melepas umpan jika merasakan beban kaku.",
    waterDepth: "2 meter",
    current: "Tenang",
    targetFish: "Bawal & Lele",
    options: [
      { rigId: "pelampung-arus", label: "Pelampung Arus (Sungai)" },
      { rigId: "glosor", label: "Glosor (Dasaran Tanpa Pelampung)" },
      { rigId: "casting-texas", label: "Leader + Snap + Texas Rig" },
    ],
    correctRigId: "glosor",
    explanation:
      "Glosor memakai timah bolong yang membiarkan senar meluncur bebas tanpa pelampung, sehingga bawal dan lele tidak curiga saat menarik umpan.",
  },
  {
    id: "spot-kolam-ramai",
    title: "Kolam Dua Lapisan Makan",
    category: "kolam",
    scenario:
      "Ikan mas dan mujair di kolam ini kadang makan di tengah, kadang turun ke dekat dasar. Kamu ingin memancing keduanya sekaligus.",
    waterDepth: "2,2 meter",
    current: "Tenang",
    targetFish: "Mujair, Nila & Mas",
    options: [
      { rigId: "cabang-dua", label: "Rangkaian Cabang Dua (T-Swivel)" },
      { rigId: "dasaran-laut", label: "Dasaran Laut (Neklin)" },
      { rigId: "paternoster", label: "Bandul Bawah (Paternoster)" },
    ],
    correctRigId: "cabang-dua",
    explanation:
      "Rangkaian Cabang Dua dengan T-Swivel memisahkan dua kail pada kedalaman berbeda tanpa kusut, sehingga peluang sambaran jadi dua kali lebih besar.",
  },
  {
    id: "spot-sungai-deras",
    title: "Sungai Berarus Deras & Berbatu",
    category: "sungai",
    scenario:
      "Kamu memancing di sungai berarus deras. Jika memakai pelampung, umpan selalu terseret cepat ke tepian sebelum sempat dimakan baung.",
    waterDepth: "2,5 meter",
    current: "Deras",
    targetFish: "Ikan Baung & Tawes",
    options: [
      { rigId: "pelampung-dasar", label: "Pelampung Dasar (Kolam)" },
      { rigId: "paternoster", label: "Bandul Bawah (Paternoster)" },
      { rigId: "koncer", label: "Rangkaian Koncer (Umpan Hidup)" },
    ],
    correctRigId: "paternoster",
    explanation:
      "Paternoster menempatkan timah bandul di paling bawah sebagai jangkar di arus deras, sementara kail samping melambai rapi tepat di atas dasar.",
  },
  {
    id: "spot-sungai-jernih",
    title: "Aliran Sungai Dangkal & Jernih",
    category: "sungai",
    scenario:
      "Air sungai jernih dan mengalir sedang. Ikan nilem suka memakan lumut yang hanyut alami di permukaan hingga tengah air.",
    waterDepth: "0,8 – 1,2 meter",
    current: "Halus – Sedang",
    targetFish: "Ikan Nilem & Wader",
    options: [
      { rigId: "dasaran-laut", label: "Dasaran Laut (Neklin)" },
      { rigId: "casting-texas", label: "Leader + Snap + Texas Rig" },
      { rigId: "pelampung-arus", label: "Pelampung Arus (Ramping)" },
    ],
    correctRigId: "pelampung-arus",
    explanation:
      "Pelampung ramping khusus arus plus timah split-shot ringan membuat umpan lumut menghanyut secara alami mengikuti aliran tanpa tenggelam miring.",
  },
  {
    id: "spot-karang-laut",
    title: "Dasar Karang Laut Pinggiran",
    category: "laut",
    scenario:
      "Dari dermaga dekat karang sedalam 15 meter, banyak ikan kakap dan kerapu. Sebelumnya senar biasa selalu putus tergesek batu dan gigi ikan.",
    waterDepth: "15 meter",
    current: "Arus Bawah Kuat",
    targetFish: "Kakap Merah & Kerapu",
    options: [
      { rigId: "dasaran-laut", label: "Dasaran Laut (Neklin)" },
      { rigId: "glosor", label: "Glosor (Kolam)" },
      { rigId: "pelampung-arus", label: "Pelampung Arus" },
    ],
    correctRigId: "dasaran-laut",
    explanation:
      "Dasaran Laut dengan pemberat besar dan kawat neklin mampu menembus arus dalam sekaligus tahan terhadap gesekan karang dan gigi tajam ikan laut.",
  },
  {
    id: "spot-laut-predator",
    title: "Laut Terbuka Pemburu Tenggiri",
    category: "laut",
    scenario:
      "Di perairan terbuka, terlihat kawanan ikan kecil dikejar predator bergigi setajam silet yang menyambar dari arah belakang mangsanya.",
    waterDepth: "20+ meter (Permukaan–Tengah)",
    current: "Sedang",
    targetFish: "Tenggiri & Barakuda",
    options: [
      { rigId: "cabang-dua", label: "Rangkaian Cabang Dua" },
      { rigId: "koncer", label: "Rangkaian Koncer (Umpan Hidup)" },
      { rigId: "paternoster", label: "Bandul Bawah (Paternoster)" },
    ],
    correctRigId: "koncer",
    explanation:
      "Koncer memakai neklin panjang dan dua kail (punggung + ekor) agar ikan hidup tetap berenang bebas dan predator yang menyambar dari belakang tetap terkail.",
  },
  {
    id: "spot-rawa-semak",
    title: "Rawa Penuh Eceng Gondok",
    category: "casting",
    scenario:
      "Targetmu ikan gabus yang bersembunyi di bawah tanaman air dan ranting kayu. Kail terbuka biasa selalu tersangkut setiap kali digulung.",
    waterDepth: "0,5 – 1,5 meter",
    current: "Tenang / Bersemak",
    targetFish: "Ikan Gabus & Toman",
    options: [
      { rigId: "casting-texas", label: "Leader + Snap + Texas Rig" },
      { rigId: "pelampung-dasar", label: "Pelampung Dasar" },
      { rigId: "dasaran-laut", label: "Dasaran Laut (Neklin)" },
    ],
    correctRigId: "casting-texas",
    explanation:
      "Texas Rig memadukan timah peluru dan soft lure berkail weedless agar ujung tajam terlindung dari semak air dan langsung keluar saat digigit predator.",
  },
];
