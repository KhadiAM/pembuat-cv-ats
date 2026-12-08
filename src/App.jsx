import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Download, FileUp, Plus, Printer, Trash2, X } from 'lucide-react';
import CvPage from './CvPage';
import { atsChecks, blank, emptyCv, importCv, sampleCv } from './lib/cv';

const REPO = 'https://github.com/KhadiAM/pembuat-cv-ats';
const AUTHOR = 'https://khadiam.netlify.app';
const STORE = 'pembuat-cv-ats:v1';

function load() {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const r = importCv(raw);
      if (r.cv) return r.cv;
    }
  } catch {
    /* storage diblokir */
  }
  return sampleCv();
}

/* ---------- Komponen isian ---------- */

function Field({ label, value, onChange, type = 'text', placeholder, wide, rows }) {
  const common = {
    value,
    onChange: (e) => onChange(e.target.value),
    placeholder,
    className: 'field mt-1.5 font-sans',
  };
  return (
    <label className={`block text-sm ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="font-medium">{label}</span>
      {rows ? <textarea rows={rows} {...common} className={`${common.className} resize-y leading-relaxed`} /> : <input type={type} {...common} />}
    </label>
  );
}

const SCHEMAS = {
  experience: {
    title: 'Pengalaman kerja',
    add: 'Tambah pengalaman',
    heading: (e) => e.role || e.org || 'Pengalaman baru',
    fields: [
      ['role', 'Posisi'],
      ['org', 'Perusahaan / instansi'],
      ['location', 'Lokasi'],
      ['start', 'Mulai', 'month'],
      ['end', 'Selesai', 'month'],
      ['current', 'Masih di sini', 'check'],
      ['bullets', 'Poin pencapaian, satu per baris. Mulai dengan kata kerja, sertakan angka.', 'textarea'],
    ],
  },
  education: {
    title: 'Pendidikan',
    add: 'Tambah pendidikan',
    heading: (e) => e.school || 'Pendidikan baru',
    fields: [
      ['school', 'Sekolah / kampus'],
      ['degree', 'Jurusan / gelar'],
      ['location', 'Lokasi'],
      ['note', 'Keterangan (misalnya IPK)'],
      ['start', 'Mulai', 'month'],
      ['end', 'Selesai', 'month'],
    ],
  },
  skills: {
    title: 'Keahlian',
    add: 'Tambah kelompok keahlian',
    heading: (s) => s.label || 'Keahlian',
    fields: [
      ['label', 'Kelompok, misalnya Frontend'],
      ['items', 'Daftar, pisahkan dengan koma', 'wide'],
    ],
  },
  certs: {
    title: 'Sertifikasi',
    add: 'Tambah sertifikasi',
    heading: (c) => c.name || 'Sertifikasi baru',
    fields: [
      ['name', 'Nama sertifikasi', 'wide'],
      ['issuer', 'Penerbit'],
      ['date', 'Tanggal', 'month'],
    ],
  },
};

function ListEditor({ kind, items, onChange }) {
  const schema = SCHEMAS[kind];
  const update = (id, patch) => onChange(items.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="font-mono text-xs text-muted">{schema.title}</h2>
      <ul className="mt-3 space-y-4">
        {items.map((item, i) => (
          <li key={item.id} className="rounded-xl border border-rule p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-medium">{schema.heading(item)}</p>
              <div className="flex shrink-0 gap-1">
                <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Naikkan" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-raised disabled:opacity-30">
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Turunkan" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-raised disabled:opacity-30">
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button onClick={() => onChange(items.filter((x) => x.id !== item.id))} aria-label="Hapus" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-raised hover:text-signal">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {schema.fields.map(([key, label, kindOf]) => {
                if (kindOf === 'check') {
                  return (
                    <label key={key} className="flex items-center gap-2 self-end pb-2.5 text-sm">
                      <input
                        type="checkbox"
                        checked={item[key]}
                        onChange={(e) => update(item.id, { [key]: e.target.checked, ...(e.target.checked ? { end: '' } : {}) })}
                        className="h-4 w-4 accent-[var(--signal)]"
                      />
                      {label}
                    </label>
                  );
                }
                if (key === 'end' && item.current) return null;
                return (
                  <Field
                    key={key}
                    label={label}
                    value={item[key]}
                    onChange={(v) => update(item.id, { [key]: v })}
                    type={kindOf === 'month' ? 'month' : 'text'}
                    placeholder={kindOf === 'month' ? 'YYYY-MM' : undefined}
                    rows={kindOf === 'textarea' ? 4 : undefined}
                    wide={kindOf === 'textarea' || kindOf === 'wide'}
                  />
                );
              })}
            </div>
          </li>
        ))}
      </ul>
      <button
        onClick={() => onChange([...items, blank[kind]()])}
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-rule px-3 py-2 text-sm text-muted hover:border-ink/40 hover:text-ink"
      >
        <Plus className="h-4 w-4" /> {schema.add}
      </button>
    </section>
  );
}

/* ---------- Aplikasi ---------- */

export default function App() {
  const [cv, setCv] = useState(load);
  const [pages, setPages] = useState(1);
  const [view, setView] = useState('edit');
  const [notice, setNotice] = useState('');
  const fileRef = useRef(null);
  const onPages = useCallback((n) => setPages(n), []);

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(cv));
    } catch {
      /* storage diblokir */
    }
  }, [cv]);

  const setPersonal = (patch) => setCv((c) => ({ ...c, personal: { ...c.personal, ...patch } }));
  const setList = (kind) => (items) => setCv((c) => ({ ...c, [kind]: items }));
  const p = cv.personal;
  const checks = atsChecks(cv);
  const passed = checks.filter((c) => c.ok).length;
  const words = p.summary.trim().split(/\s+/).filter(Boolean).length;

  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(cv, null, 2)], { type: 'application/json' }));
    const name = (p.name || 'cv').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    Object.assign(document.createElement('a'), { href: url, download: `${name}.json` }).click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (file) => {
    const r = importCv(await file.text());
    if (r.error) return setNotice(r.error);
    setCv(r.cv);
    setNotice('Data CV berhasil dimuat.');
  };

  return (
    <div className="min-h-screen">
      <header className="print-hide border-b border-rule">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <p className="flex items-center gap-2 font-medium">
            <span aria-hidden className="block h-2 w-2 rotate-45 bg-signal" />
            Pembuat CV ATS
          </p>
          <nav className="flex items-center gap-4 text-sm text-muted">
            <a href={REPO} target="_blank" rel="noreferrer" className="hover:text-ink">
              Kode sumber
            </a>
            <a href={AUTHOR} target="_blank" rel="noreferrer" className="hover:text-ink">
              Pembuat
            </a>
          </nav>
        </div>
      </header>

      <main className="print-plain mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12">
        <div className="print-hide">
          <h1 className="max-w-2xl text-3xl font-medium tracking-tight sm:text-4xl">
            CV satu kolom yang mudah dibaca ATS, langsung jadi PDF.
          </h1>
          <p className="mt-3 max-w-2xl text-muted">
            Isi di kiri, pratinjau berubah di kanan. Data tersimpan di browser ini dan bisa diekspor sebagai file.
          </p>

          {/* ---------- Bilah alat ---------- */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-paper hover:bg-signal"
            >
              <Printer className="h-4 w-4" /> Unduh PDF
            </button>
            <div className="flex gap-1 rounded-xl border border-rule p-1" role="group" aria-label="Bahasa CV">
              {[
                ['id', 'Indonesia'],
                ['en', 'English'],
              ].map(([v, l]) => (
                <button
                  key={v}
                  onClick={() => setCv((c) => ({ ...c, lang: v }))}
                  aria-pressed={cv.lang === v}
                  className={`rounded-lg px-3 py-1.5 text-sm ${cv.lang === v ? 'bg-ink text-paper' : 'text-muted hover:text-ink'}`}
                >
                  {l}
                </button>
              ))}
            </div>
            <button onClick={exportJson} className="inline-flex items-center gap-1.5 rounded-xl border border-rule px-3 py-2.5 text-sm hover:border-ink/40">
              <Download className="h-4 w-4" /> Simpan file
            </button>
            <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl border border-rule px-3 py-2.5 text-sm hover:border-ink/40">
              <FileUp className="h-4 w-4" /> Buka file
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) importJson(e.target.files[0]);
                e.target.value = '';
              }}
            />
            <button onClick={() => setCv(sampleCv())} className="rounded-xl px-3 py-2.5 text-sm text-muted hover:text-ink">
              Isi contoh
            </button>
            <button
              onClick={() => {
                if (window.confirm('Kosongkan semua isian CV?')) setCv(emptyCv());
              }}
              className="rounded-xl px-3 py-2.5 text-sm text-muted hover:text-signal"
            >
              Kosongkan
            </button>
          </div>
          {notice && (
            <p className="mt-2 text-sm text-muted" role="status">
              {notice}
            </p>
          )}
          <p className="mt-2 text-xs text-muted">
            Di jendela cetak, pilih "Simpan sebagai PDF" dan matikan "Header and footer".
          </p>

          {/* ---------- Tab untuk layar kecil ---------- */}
          <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-rule p-1 lg:hidden">
            {[
              ['edit', 'Isi'],
              ['preview', 'Pratinjau'],
            ].map(([v, l]) => (
              <button
                key={v}
                onClick={() => setView(v)}
                aria-pressed={view === v}
                className={`rounded-lg py-2 text-sm ${view === v ? 'bg-ink text-paper' : 'text-muted'}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] print:mt-0 print:block">
          {/* ---------- Editor ---------- */}
          <div className={`print-hide min-w-0 space-y-6 ${view === 'edit' ? '' : 'hidden lg:block'}`}>
            <section className="card p-5 sm:p-6">
              <h2 className="font-mono text-xs text-muted">Data diri</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Field label="Nama lengkap" value={p.name} onChange={(v) => setPersonal({ name: v })} />
                <Field label="Posisi yang dilamar" value={p.title} onChange={(v) => setPersonal({ title: v })} />
                <Field label="Nomor HP" value={p.phone} onChange={(v) => setPersonal({ phone: v })} />
                <Field label="Email" type="email" value={p.email} onChange={(v) => setPersonal({ email: v })} />
                <Field label="Kota" value={p.location} onChange={(v) => setPersonal({ location: v })} />
                <Field label="LinkedIn" value={p.linkedin} onChange={(v) => setPersonal({ linkedin: v })} placeholder="linkedin.com/in/..." />
                <Field label="Situs / portofolio" value={p.website} onChange={(v) => setPersonal({ website: v })} wide />
                <Field
                  label={`Ringkasan (${words} kata)`}
                  value={p.summary}
                  onChange={(v) => setPersonal({ summary: v })}
                  rows={4}
                  wide
                  placeholder="2 sampai 4 kalimat tentang bidang, pengalaman, dan keahlian utama."
                />
              </div>
            </section>
            <ListEditor kind="experience" items={cv.experience} onChange={setList('experience')} />
            <ListEditor kind="education" items={cv.education} onChange={setList('education')} />
            <ListEditor kind="skills" items={cv.skills} onChange={setList('skills')} />
            <ListEditor kind="certs" items={cv.certs} onChange={setList('certs')} />
          </div>

          {/* ---------- Pratinjau ---------- */}
          <div className={`min-w-0 lg:sticky lg:top-6 lg:self-start ${view === 'preview' ? '' : 'hidden lg:block'} print:block`}>
            <div className="print-hide card mb-4 p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-mono text-xs text-muted">Cek ATS</h2>
                <span className="text-sm">
                  {passed}/{checks.length} lolos · {pages} halaman
                </span>
              </div>
              <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
                {checks.map((c) => (
                  <li key={c.id} className={`flex gap-2 ${c.ok ? 'text-muted' : ''}`}>
                    {c.ok ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-ok" /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-signal" />}
                    <span>{c.text}</span>
                  </li>
                ))}
                {pages > 1 && (
                  <li className="flex gap-2 sm:col-span-2">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
                    <span>Lebih dari 1 halaman. Untuk lulusan baru, 1 halaman biasanya cukup.</span>
                  </li>
                )}
              </ul>
            </div>
            <CvPage cv={cv} onPages={onPages} />
          </div>
        </div>
      </main>

      <footer className="print-hide border-t border-rule">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-4 py-5 font-mono text-xs text-muted sm:px-6">
          <span>Pembuat CV ATS · Khadi Akbar Mulyadi</span>
          <span>Data CV tidak pernah dikirim ke server.</span>
        </div>
      </footer>
    </div>
  );
}
