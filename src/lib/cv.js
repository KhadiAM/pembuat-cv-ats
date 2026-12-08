// Model data CV, format tanggal, impor, dan pemeriksaan ATS.

export const LABELS = {
  id: {
    summary: 'Ringkasan',
    experience: 'Pengalaman Kerja',
    education: 'Pendidikan',
    skills: 'Keahlian',
    certs: 'Sertifikasi',
    present: 'Sekarang',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
  },
  en: {
    summary: 'Summary',
    experience: 'Work Experience',
    education: 'Education',
    skills: 'Skills',
    certs: 'Certifications',
    present: 'Present',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
};

let counter = 0;
export const newId = () => `i${Date.now().toString(36)}${(counter++).toString(36)}`;

export const emptyCv = () => ({
  lang: 'id',
  personal: { name: '', title: '', phone: '', email: '', location: '', linkedin: '', website: '', summary: '' },
  experience: [],
  education: [],
  skills: [],
  certs: [],
});

export const blank = {
  experience: () => ({ id: newId(), role: '', org: '', location: '', start: '', end: '', current: false, bullets: '' }),
  education: () => ({ id: newId(), school: '', location: '', degree: '', start: '', end: '', note: '' }),
  skills: () => ({ id: newId(), label: '', items: '' }),
  certs: () => ({ id: newId(), name: '', issuer: '', date: '' }),
};

// "2026-09" -> "Sep 2026"
export function formatMonth(value, lang = 'id') {
  const m = String(value || '').match(/^(\d{4})-(\d{2})$/);
  if (!m) return '';
  return `${LABELS[lang].months[Number(m[2]) - 1]} ${m[1]}`;
}

export function formatRange(start, end, current, lang = 'id') {
  const a = formatMonth(start, lang);
  const b = current ? LABELS[lang].present : formatMonth(end, lang);
  if (a && b) return `${a} – ${b}`;
  return a || b;
}

export const bulletList = (text) =>
  String(text || '')
    .split('\n')
    .map((l) => l.replace(/^\s*[-•*]\s*/, '').trim())
    .filter(Boolean);

const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Pemeriksaan sederhana yang sering jadi alasan CV kurang terbaca ATS atau perekrut.
 * Hasil: [{ id, ok, text }]
 */
export function atsChecks(cv) {
  const p = cv.personal;
  const exp = cv.experience;
  const bullets = exp.flatMap((e) => bulletList(e.bullets));
  const withNumber = bullets.filter((b) => /\d/.test(b)).length;
  const summaryWords = words(p.summary);
  const badDates = [...exp, ...cv.education].filter((e) => e.start && !e.current && e.end && e.end < e.start);

  return [
    { id: 'contact', ok: Boolean(p.name.trim() && p.email.trim() && p.phone.trim()), text: 'Nama, email, dan nomor HP terisi.' },
    { id: 'email', ok: !p.email || EMAIL.test(p.email.trim()), text: 'Format email benar.' },
    {
      id: 'summary',
      ok: summaryWords >= 25 && summaryWords <= 80,
      text: `Ringkasan 25–80 kata (sekarang ${summaryWords}).`,
    },
    {
      id: 'bullets',
      ok: exp.length > 0 && exp.every((e) => bulletList(e.bullets).length >= 2),
      text: 'Setiap pengalaman punya minimal 2 poin.',
    },
    {
      id: 'numbers',
      ok: bullets.length > 0 && withNumber / bullets.length >= 0.5,
      text: `Minimal separuh poin memuat angka hasil kerja (${withNumber} dari ${bullets.length}).`,
    },
    {
      id: 'length',
      ok: bullets.length > 0 && bullets.every((b) => words(b) <= 30),
      text: 'Setiap poin paling banyak 30 kata.',
    },
    { id: 'dates', ok: badDates.length === 0, text: 'Tanggal selesai tidak lebih awal dari tanggal mulai.' },
    { id: 'skills', ok: cv.skills.some((s) => s.items.trim()), text: 'Ada bagian keahlian.' },
  ];
}

/* ---------- Impor JSON ---------- */

const str = (v, max = 2000) => (typeof v === 'string' ? v.slice(0, max) : '');
const month = (v) => (/^\d{4}-\d{2}$/.test(v) ? v : '');
const list = (v, map, max = 30) => (Array.isArray(v) ? v.slice(0, max).map(map) : []);

/** Membaca file JSON hasil ekspor; field yang tidak dikenal dibuang. */
export function importCv(text) {
  let d;
  try {
    d = JSON.parse(text);
  } catch {
    return { error: 'File bukan JSON yang valid.' };
  }
  if (!d || typeof d !== 'object' || typeof d.personal !== 'object') return { error: 'Isi file bukan data CV.' };
  const p = d.personal;
  return {
    cv: {
      lang: d.lang === 'en' ? 'en' : 'id',
      personal: {
        name: str(p.name, 120),
        title: str(p.title, 120),
        phone: str(p.phone, 40),
        email: str(p.email, 120),
        location: str(p.location, 120),
        linkedin: str(p.linkedin, 200),
        website: str(p.website, 200),
        summary: str(p.summary, 1500),
      },
      experience: list(d.experience, (e) => ({
        id: newId(),
        role: str(e.role, 120),
        org: str(e.org, 120),
        location: str(e.location, 120),
        start: month(e.start),
        end: month(e.end),
        current: Boolean(e.current),
        bullets: str(e.bullets, 3000),
      })),
      education: list(d.education, (e) => ({
        id: newId(),
        school: str(e.school, 120),
        location: str(e.location, 120),
        degree: str(e.degree, 160),
        start: month(e.start),
        end: month(e.end),
        note: str(e.note, 300),
      })),
      skills: list(d.skills, (s) => ({ id: newId(), label: str(s.label, 80), items: str(s.items, 600) })),
      certs: list(d.certs, (c) => ({ id: newId(), name: str(c.name, 160), issuer: str(c.issuer, 120), date: month(c.date) })),
    },
  };
}

/* ---------- Contoh ---------- */

// Data contoh fiktif untuk mencoba aplikasi.
export const sampleCv = () => ({
  lang: 'id',
  personal: {
    name: 'Andi Pratama',
    title: 'Web Developer',
    phone: '+62 812-0000-0000',
    email: 'andi.pratama@contoh.id',
    location: 'Bandung, Jawa Barat',
    linkedin: 'linkedin.com/in/andipratama',
    website: 'andipratama.dev',
    summary:
      'Web developer dengan pengalaman dua tahun membangun aplikasi React dan REST API Node.js. Terbiasa bekerja dalam tim kecil, menulis test, dan merapikan kode lama agar lebih mudah dirawat. Tertarik pada performa web dan aksesibilitas.',
  },
  experience: [
    {
      id: newId(),
      role: 'Frontend Developer',
      org: 'PT Contoh Digital',
      location: 'Bandung',
      start: '2025-03',
      end: '',
      current: true,
      bullets:
        'Membangun ulang halaman katalog dengan React, waktu muat turun dari 4,2 detik menjadi 1,6 detik.\nMembuat 40+ komponen UI bersama yang dipakai 3 tim produk.\nMenambahkan unit test sehingga cakupan test naik dari 20% ke 65%.',
    },
    {
      id: newId(),
      role: 'Web Developer (Magang)',
      org: 'Studio Contoh',
      location: 'Jakarta',
      start: '2024-07',
      end: '2024-12',
      current: false,
      bullets:
        'Mengembangkan 5 landing page klien dengan HTML, CSS, dan JavaScript.\nMemperbaiki 30 laporan bug dari tim QA dalam satu sprint.',
    },
  ],
  education: [
    {
      id: newId(),
      school: 'Universitas Contoh',
      location: 'Bandung',
      degree: 'S1 Teknik Informatika',
      start: '2020-09',
      end: '2024-08',
      note: 'IPK 3,65 / 4,00',
    },
  ],
  skills: [
    { id: newId(), label: 'Frontend', items: 'JavaScript, React, HTML, CSS, Tailwind CSS' },
    { id: newId(), label: 'Backend', items: 'Node.js, Express, REST API, PostgreSQL' },
    { id: newId(), label: 'Tools', items: 'Git, GitHub Actions, Vitest, Figma' },
  ],
  certs: [{ id: newId(), name: 'Belajar Membuat Aplikasi Web dengan React', issuer: 'Dicoding', date: '2024-05' }],
});
