import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, ChevronRight, Download, FileText, FolderOpen, Plus, Printer, Trash2, X } from 'lucide-react';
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
  const common = { value, onChange: (e) => onChange(e.target.value), placeholder, className: 'field mt-1 text-ink' };
  return (
    <label className={`block text-xs text-soft ${wide ? 'col-span-2' : ''}`}>
      {label}
      {rows ? <textarea rows={rows} {...common} className={`${common.className} resize-y leading-relaxed`} /> : <input type={type} {...common} />}
    </label>
  );
}

/** Satu bagian panel yang bisa dilipat, seperti panel di aplikasi pengolah dokumen. */
function Fold({ title, meta, open, children }) {
  return (
    <details className="fold border-b border-line" open={open}>
      <summary className="flex items-center gap-2 px-4 py-3 hover:bg-hover">
        <ChevronRight className="chev h-4 w-4 text-soft" />
        <span className="text-sm font-semibold">{title}</span>
        {meta && <span className="ml-auto text-xs text-soft">{meta}</span>}
      </summary>
      <div className="px-4 pb-4">{children}</div>
    </details>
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
    add: 'Tambah kelompok',
    heading: (s) => s.label || 'Keahlian',
    fields: [
      ['label', 'Kelompok, misalnya Frontend', 'wide'],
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
  const iconBtn = 'grid h-7 w-7 place-items-center rounded text-soft hover:bg-panel hover:text-ink disabled:opacity-30';
  return (
    <Fold title={schema.title} meta={items.length || null}>
      <ul className="space-y-3">
        {items.map((item, i) => (
          <li key={item.id} className="rounded-md border border-line">
            <div className="flex items-center gap-1 border-b border-line bg-hover py-1 pl-3 pr-1">
              <p className="min-w-0 flex-1 truncate text-sm font-medium">{schema.heading(item)}</p>
              <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Naikkan" title="Naikkan" className={iconBtn}>
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Turunkan" title="Turunkan" className={iconBtn}>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => onChange(items.filter((x) => x.id !== item.id))} aria-label="Hapus" title="Hapus" className={`${iconBtn} hover:text-red`}>
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 p-3">
              {schema.fields.map(([key, label, kindOf]) => {
                if (kindOf === 'check') {
                  return (
                    <label key={key} className="flex items-center gap-2 self-end pb-2 text-sm">
                      <input
                        type="checkbox"
                        checked={item[key]}
                        onChange={(e) => update(item.id, { [key]: e.target.checked, ...(e.target.checked ? { end: '' } : {}) })}
                        className="h-4 w-4 accent-[var(--blue)]"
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
      <button onClick={() => onChange([...items, blank[kind]()])} className="mt-3 inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-blue hover:bg-blue-soft">
        <Plus className="h-4 w-4" /> {schema.add}
      </button>
    </Fold>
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

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const setPersonal = (patch) => setCv((c) => ({ ...c, personal: { ...c.personal, ...patch } }));
  const setList = (kind) => (items) => setCv((c) => ({ ...c, [kind]: items }));
  const p = cv.personal;
  const checks = atsChecks(cv);
  const passed = checks.filter((c) => c.ok).length;
  const allOk = passed === checks.length && pages === 1;
  const words = p.summary.trim().split(/\s+/).filter(Boolean).length;
  const docName = p.name.trim() ? `CV ${p.name.trim()}` : 'CV tanpa nama';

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

  const sep = <span className="mx-1 h-5 w-px shrink-0 bg-[#c9d0da]" aria-hidden />;

  return (
    <div className="print-plain flex min-h-screen flex-col lg:h-screen">
      {/* ---------- Judul dokumen ---------- */}
      <header className="print-hide bg-panel">
        <div className="flex items-center gap-3 px-3 pt-2 sm:px-4">
          <FileText className="h-8 w-8 shrink-0 fill-blue-soft text-blue" strokeWidth={1.5} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] leading-tight">{docName}</p>
            <p className="flex gap-3 text-xs text-soft">
              <span>Pembuat CV ATS</span>
              <a href={REPO} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">
                Kode sumber
              </a>
              <a href={AUTHOR} target="_blank" rel="noreferrer" className="hidden hover:text-ink hover:underline sm:inline">
                Dibuat oleh Khadi Akbar Mulyadi
              </a>
            </p>
          </div>
          <span className="hidden text-xs text-soft md:inline">Tersimpan di browser ini</span>
          <button onClick={() => window.print()} className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-blue px-4 text-sm font-medium text-white hover:bg-[#164fb0]">
            <Printer className="h-4 w-4" /> Unduh PDF
          </button>
        </div>

        {/* ---------- Bilah alat ---------- */}
        <div className="px-2 py-2 sm:px-3">
          <div className="flex items-center gap-0.5 overflow-x-auto rounded-full bg-[#edf1f7] px-2 py-1">
            <div className="flex gap-0.5" role="group" aria-label="Bahasa CV">
              {[
                ['id', 'Indonesia'],
                ['en', 'English'],
              ].map(([v, l]) => (
                <button key={v} onClick={() => setCv((c) => ({ ...c, lang: v }))} aria-pressed={cv.lang === v} className="tool">
                  {l}
                </button>
              ))}
            </div>
            {sep}
            <button onClick={exportJson} className="tool" title="Simpan isian sebagai file .json">
              <Download className="h-4 w-4" /> Simpan file
            </button>
            <button onClick={() => fileRef.current?.click()} className="tool" title="Buka file .json yang pernah disimpan">
              <FolderOpen className="h-4 w-4" /> Buka file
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
            {sep}
            <button onClick={() => setCv(sampleCv())} className="tool">
              Isi contoh
            </button>
            <button
              onClick={() => {
                if (window.confirm('Kosongkan semua isian CV?')) setCv(emptyCv());
              }}
              className="tool"
            >
              Kosongkan
            </button>
            <span className={`ml-auto hidden shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium sm:inline-flex ${allOk ? 'bg-[#e3f3e9] text-green' : 'bg-[#fdecea] text-red'}`}>
              {allOk ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
              ATS {passed}/{checks.length} · {pages} halaman
            </span>
          </div>
        </div>

        {/* ---------- Tab untuk layar kecil ---------- */}
        <div className="grid grid-cols-2 border-b border-line lg:hidden">
          {[
            ['edit', 'Isi'],
            ['preview', 'Pratinjau'],
          ].map(([v, l]) => (
            <button
              key={v}
              onClick={() => setView(v)}
              aria-pressed={view === v}
              className={`border-b-2 py-2.5 text-sm font-medium ${view === v ? 'border-blue text-blue' : 'border-transparent text-soft'}`}
            >
              {l}
            </button>
          ))}
        </div>
      </header>

      {notice && (
        <p role="status" className="print-hide fixed bottom-5 left-1/2 z-20 -translate-x-1/2 rounded-md bg-ink px-4 py-2.5 text-sm text-white shadow-lg">
          {notice}
        </p>
      )}

      <div className="print-plain flex min-h-0 flex-1 lg:border-t lg:border-line">
        {/* ---------- Panel isian ---------- */}
        <aside className={`print-hide w-full shrink-0 overflow-y-auto bg-panel lg:block lg:w-[440px] lg:border-r lg:border-line ${view === 'edit' ? '' : 'hidden'}`}>
          <Fold title="Cek ATS" meta={`${passed}/${checks.length} lolos`} open>
            <ul className="space-y-1.5 text-sm">
              {checks.map((c) => (
                <li key={c.id} className={`flex gap-2 ${c.ok ? 'text-soft' : ''}`}>
                  {c.ok ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-green" /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-red" />}
                  <span>{c.text}</span>
                </li>
              ))}
              {pages > 1 && (
                <li className="flex gap-2">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-red" />
                  <span>Lebih dari 1 halaman. Untuk lulusan baru, 1 halaman biasanya cukup.</span>
                </li>
              )}
            </ul>
          </Fold>
          <Fold title="Data diri" open>
            <div className="grid grid-cols-2 gap-2.5">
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
          </Fold>
          <ListEditor kind="experience" items={cv.experience} onChange={setList('experience')} />
          <ListEditor kind="education" items={cv.education} onChange={setList('education')} />
          <ListEditor kind="skills" items={cv.skills} onChange={setList('skills')} />
          <ListEditor kind="certs" items={cv.certs} onChange={setList('certs')} />
          <p className="px-4 py-4 text-xs leading-relaxed text-soft">
            Di jendela cetak, pilih "Simpan sebagai PDF" dan matikan "Header and footer". Data CV tidak pernah dikirim ke server.
          </p>
        </aside>

        {/* ---------- Kanvas ---------- */}
        <main className={`print-plain min-w-0 flex-1 overflow-y-auto px-3 py-6 sm:px-8 lg:block print:block ${view === 'preview' ? '' : 'hidden'}`}>
          <div className="print-plain mx-auto max-w-[794px]">
            <CvPage cv={cv} onPages={onPages} />
          </div>
        </main>
      </div>
    </div>
  );
}
