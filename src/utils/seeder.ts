import { Position, Department, CalendarEvent, Reward, Punishment } from '../types';

export const DEFAULT_POSITIONS: Position[] = [
  {
    id: 'pos_ketua',
    name: 'Ketua OSIS',
    description: 'Pemimpin tertinggi organisasi OSIS SMP IT UBK Full Day School.',
    purpose: 'Mengoordinasikan seluruh jajaran pengurus, mewakili organisasi keluar dan kedalam, serta memastikan tercapainya visi dan misi organisasi.',
    mainTasks: [
      'Memimpin jalannya organisasi secara umum.',
      'Mengambil keputusan strategis bersama pembina dan pengurus harian.',
      'Memimpin rapat pleno dan rapat koordinasi mingguan.'
    ],
    dailyTasks: [
      'Memantau keaktifan harian setiap Qism di sekolah.',
      'Menjaga komunikasi yang baik dengan Pembina OSIS.'
    ],
    weeklyTasks: [
      'Mengevaluasi laporan mingguan dari Sekretaris.',
      'Memimpin forum evaluasi mingguan pengurus OSIS.'
    ],
    monthlyTasks: [
      'Menyerahkan laporan bulanan OSIS kepada Kepala Sekolah melalui Pembina.',
      'Mengadakan rapat koordinasi besar bulanan.'
    ],
    authority: [
      'Menetapkan kebijakan umum organisasi.',
      'Menunjuk atau merekomendasikan penggantian pengurus yang tidak aktif.'
    ],
    responsibility: [
      'Bertanggung jawab penuh atas keberlangsungan organisasi OSIS.',
      'Menjaga nama baik sekolah dan organisasi.'
    ],
    successIndicators: [
      'Seluruh program kerja Qism terlaksana minimal 85%.',
      'Terjalinnya sinergi yang harmonis di antara seluruh pengurus.'
    ],
    notes: 'Ketua OSIS harus senantiasa menunjukkan akhlaqul karimah dan disiplin ibadah yang menjadi teladan.',
    isActive: true,
    order: 1
  },
  {
    id: 'pos_wakil',
    name: 'Wakil Ketua OSIS',
    description: 'Pendamping Ketua OSIS dalam mengelola organisasi.',
    purpose: 'Membantu Ketua OSIS menjalankan tugas, mengawasi kinerja departemen (Qism), serta menggantikan Ketua jika berhalangan.',
    mainTasks: [
      'Mendampingi Ketua OSIS dalam setiap pengambilan keputusan strategis.',
      'Mengoordinasikan dan mengawasi jalannya seluruh Qism secara berkala.',
      'Menggantikan Ketua OSIS apabila berhalangan hadir.'
    ],
    dailyTasks: [
      'Mengecek kendala operasional harian yang dihadapi pengurus Qism.',
      'Memastikan ketertiban pengurus di lingkungan sekolah.'
    ],
    weeklyTasks: [
      'Mengadakan rapat internal koordinasi Qism untuk mengecek program kerja.'
    ],
    monthlyTasks: [
      'Menyusun evaluasi bulanan efektivitas kerja masing-masing Qism.'
    ],
    authority: [
      'Mewakili Ketua OSIS dalam menghadiri undangan atau rapat penting jika didelegasikan.',
      'Menegur pengurus Qism yang kurang aktif.'
    ],
    responsibility: [
      'Bertanggung jawab atas efektivitas kinerja harian pengurus Qism.',
      'Menjaga keutuhan internal pengurus.'
    ],
    successIndicators: [
      'Kinerja seluruh Qism terpantau dan berjalan stabil.',
      'Laporan progres Qism tersaji tepat waktu.'
    ],
    notes: 'Wakil Ketua fokus pada penguatan internal organisasi.',
    isActive: true,
    order: 2
  },
  {
    id: 'pos_sekretaris',
    name: 'Sekretaris',
    description: 'Pengelola administrasi dan kesekretariatan OSIS.',
    purpose: 'Menyelenggarakan tertib administrasi, surat-menyurat, pengarsipan dokumen, serta menyusun notulensi rapat.',
    mainTasks: [
      'Mengelola surat masuk dan surat keluar.',
      'Membuat draf proposal, surat keputusan, dan laporan berkala.',
      'Mengarsipkan seluruh dokumen dan laporan kegiatan Qism.'
    ],
    dailyTasks: [
      'Mencatat persuratan harian.',
      'Mengelola papan informasi OSIS.'
    ],
    weeklyTasks: [
      'Mengumpulkan draf laporan mingguan dari tiap Qism.',
      'Membuat notulen rapat koordinasi mingguan.'
    ],
    monthlyTasks: [
      'Menyusun arsip laporan kegiatan bulanan secara rapi.',
      'Mengontrol ketersediaan inventaris kesekretariatan.'
    ],
    authority: [
      'Menolak draf proposal atau laporan dari Qism yang tidak sesuai standar penulisan.',
      'Mewajibkan Qism menyerahkan laporan tepat waktu.'
    ],
    responsibility: [
      'Bertanggung jawab atas keakuratan data administratif OSIS.',
      'Keamanan dan kerapian dokumen tertulis.'
    ],
    successIndicators: [
      'Sistem kearsipan tertata rapi, dokumen mudah dicari.',
      'Setiap rapat OSIS terdokumentasi dalam notulensi lengkap.'
    ],
    notes: 'Sekretaris harus memiliki ketelitian tinggi.',
    isActive: true,
    order: 3
  },
  {
    id: 'pos_bendahara',
    name: 'Bendahara',
    description: 'Pengelola keuangan organisasi OSIS.',
    purpose: 'Mengatur pemasukan dan pengeluaran keuangan, menyusun anggaran belanja, serta melaporkan kondisi kas secara berkala.',
    mainTasks: [
      'Mengelola kas umum OSIS secara transparan.',
      'Memvalidasi anggaran kebutuhan program kerja Qism.',
      'Menyusun laporan keuangan organisasi.'
    ],
    dailyTasks: [
      'Mencatat pengeluaran harian skala kecil.',
      'Menyimpan bukti-bukti transaksi belanja.'
    ],
    weeklyTasks: [
      'Menarik atau menerima iuran kas jika disepakati.',
      'Melaporkan saldo kas mingguan pada rapat koordinasi.'
    ],
    monthlyTasks: [
      'Menyusun laporan arus kas bulanan secara rinci.',
      'Melakukan rekonsiliasi kas bersama Ketua OSIS dan Pembina.'
    ],
    authority: [
      'Menolak pencairan dana kegiatan yang tidak menyertakan proposal resmi yang disetujui Pembina.',
      'Meminta nota dan kuitansi pertanggungjawaban dana kegiatan.'
    ],
    responsibility: [
      'Bertanggung jawab penuh atas keamanan dana kas OSIS.',
      'Kejujuran dan ketelitian laporan keuangan.'
    ],
    successIndicators: [
      'Laporan kas bulanan selalu seimbang (balance) dan terdokumentasi bukti fisiknya.',
      'Tidak ada kebocoran atau ketidakjelasan aliran dana.'
    ],
    notes: 'Amanah dan kejujuran adalah kunci utama seorang bendahara.',
    isActive: true,
    order: 4
  }
];

export const DEFAULT_DEPARTMENTS: Department[] = [
  {
    id: 'qism_ibadah',
    name: 'Qism Ibadah',
    description: 'Mengelola program pembinaan spiritual, sholat berjamaah, akhlaq mulia, dan kegiatan keagamaan siswa sehari-hari.',
    isActive: true,
    order: 1
  },
  {
    id: 'qism_nadzhofah',
    name: 'Qism Nadzhofah',
    description: 'Bertanggung jawab atas kebersihan lingkungan sekolah, pengelolaan sampah, kelestarian tanaman, dan kesehatan siswa.',
    isActive: true,
    order: 2
  },
  {
    id: 'qism_lughah',
    name: 'Qism Lughah',
    description: 'Fokus pada pengembangan budaya berbahasa (Bahasa Arab dan Inggris) di lingkungan sekolah melalui kuis, percakapan, dan mading bahasa.',
    isActive: true,
    order: 3
  },
  {
    id: 'qism_riyadhoh',
    name: 'Qism Riyadhoh dan Mading',
    description: 'Mengoordinasikan kegiatan olahraga (olahraga harian/pekanan), refreshing, serta pengelolaan majalah dinding (mading) sekolah.',
    isActive: true,
    order: 4
  },
  {
    id: 'qism_amn',
    name: 'Qism Amn',
    description: 'Menjaga keamanan, ketertiban umum, kedisiplinan aturan sekolah, dan mengawasi pelanggaran ringan di lingkungan sekolah.',
    isActive: true,
    order: 5
  }
];

export const DEFAULT_REWARDS: Reward[] = [
  {
    id: 'r_01',
    recipient: 'Kelas VII-A',
    category: 'Kebersihan Kelas Terpuji',
    description: 'Meraih skor kebersihan tertinggi selama 4 pekan berturut-turut dalam penilaian Qism Nadzhofah.',
    date: '2026-07-13',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'r_02',
    recipient: 'Ahmad Fauzi (VIII-B)',
    category: 'Disiplin Ibadah & Adab Terbaik',
    description: 'Konsisten hadir di shaf pertama sholat berjamaah dan menunjukkan adab yang sangat baik kepada ustadz dan sesama teman.',
    date: '2026-07-10',
    isActive: true,
    createdAt: new Date().toISOString()
  }
];

export const DEFAULT_PUNISHMENTS: Punishment[] = [
  {
    id: 'p_01',
    recipient: 'Rizki Ramadhan (IX-A)',
    type: 'Edukasi Bahasa (Mufrodat)',
    description: 'Terlambat masuk kelas pagi hari. Sanksi: Menghafal 10 kosa kata bahasa Arab baru beserta artinya di depan pengurus Qism Lughah.',
    date: '2026-07-12',
    status: 'completed',
    isActive: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'p_02',
    recipient: 'Zidan Pratama (VIII-C)',
    type: 'Khidmat Lingkungan',
    description: 'Membuang sampah plastik tidak pada tempatnya di area lapangan. Sanksi: Membantu merapikan tempat pembuangan sampah kering selama waktu istirahat bersama Qism Nadzhofah.',
    date: '2026-07-13',
    status: 'pending',
    isActive: true,
    createdAt: new Date().toISOString()
  }
];

export const DEFAULT_EVENTS: CalendarEvent[] = [
  {
    id: 'e_01',
    title: 'Rapat Pleno Perdana OSIS',
    description: 'Rapat koordinasi membahas seluruh program kerja andalan dari masing-masing Qism.',
    date: '2026-07-15',
    color: '#6750a4', // Primary Purple
    category: 'Rapat',
    createdAt: new Date().toISOString()
  },
  {
    id: 'e_02',
    title: 'Gerakan Sekolah Bersih (GSB)',
    description: 'Kerja bakti bersama membersihkan seluruh sudut sekolah dipimpin oleh Qism Nadzhofah.',
    date: '2026-07-17',
    color: '#0284c7', // Sky blue
    category: 'Kegiatan',
    createdAt: new Date().toISOString()
  },
  {
    id: 'e_03',
    title: 'Language Day (Yaumul Lughah)',
    description: 'Pemberlakuan wajib bicara bahasa Arab/Inggris sederhana di lingkungan sekolah dengan kuis berhadiah dari Qism Lughah.',
    date: '2026-07-20',
    color: '#16a34a', // Green
    category: 'Bahasa',
    createdAt: new Date().toISOString()
  }
];
