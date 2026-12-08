import { useEffect, useRef, useState } from 'react';
import { LABELS, bulletList, formatMonth, formatRange } from './lib/cv';

// Ukuran A4 pada 96 dpi.
export const PAGE_W = 794;
export const PAGE_H = 1123;
const PAD = 53; // sekitar 14 mm

function Section({ title, children }) {
  return (
    <section className="cv-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Entry({ left, right, sub, children }) {
  return (
    <div className="cv-entry">
      <div className="cv-row">
        <span>{left}</span>
        <span className="cv-date">{right}</span>
      </div>
      {sub && <div className="cv-sub">{sub}</div>}
      {children}
    </div>
  );
}

/** Halaman CV berformat ATS: satu kolom, teks biasa, judul bagian standar. */
export default function CvPage({ cv, onPages }) {
  const L = LABELS[cv.lang];
  const p = cv.personal;
  const wrap = useRef(null);
  const page = useRef(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(PAGE_H);

  useEffect(() => {
    const ro = new ResizeObserver(() => {
      const w = wrap.current?.clientWidth ?? PAGE_W;
      const h = Math.max(page.current?.scrollHeight ?? PAGE_H, PAGE_H);
      setScale(Math.min(1, w / PAGE_W));
      setHeight(h);
      onPages?.(Math.max(1, Math.ceil((h - 2 * PAD) / (PAGE_H - 2 * PAD) - 0.02)));
    });
    if (wrap.current) ro.observe(wrap.current);
    if (page.current) ro.observe(page.current);
    return () => ro.disconnect();
  }, [onPages]);

  const contact = [p.phone, p.email, p.location, p.linkedin, p.website].filter((x) => x?.trim());

  return (
    <div ref={wrap} className="cv-wrap" style={{ height: height * scale }}>
      <article
        id="cv-page"
        ref={page}
        lang={cv.lang}
        className="cv-page"
        style={{ width: PAGE_W, minHeight: PAGE_H, padding: PAD, transform: `scale(${scale})` }}
      >
        <header className="cv-head">
          <h1>{p.name || 'Nama Lengkap'}</h1>
          {p.title && <p className="cv-title">{p.title}</p>}
          {contact.length > 0 && <p className="cv-contact">{contact.join('  |  ')}</p>}
        </header>

        {p.summary.trim() && (
          <Section title={L.summary}>
            <p>{p.summary.trim()}</p>
          </Section>
        )}

        {cv.experience.length > 0 && (
          <Section title={L.experience}>
            {cv.experience.map((e) => (
              <Entry
                key={e.id}
                left={
                  <>
                    <strong>{e.org}</strong>
                    {e.location && `, ${e.location}`}
                  </>
                }
                right={formatRange(e.start, e.end, e.current, cv.lang)}
                sub={e.role}
              >
                {bulletList(e.bullets).length > 0 && (
                  <ul>
                    {bulletList(e.bullets).map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
              </Entry>
            ))}
          </Section>
        )}

        {cv.education.length > 0 && (
          <Section title={L.education}>
            {cv.education.map((e) => (
              <Entry
                key={e.id}
                left={
                  <>
                    <strong>{e.school}</strong>
                    {e.location && `, ${e.location}`}
                  </>
                }
                right={formatRange(e.start, e.end, false, cv.lang)}
                sub={[e.degree, e.note].filter(Boolean).join(', ')}
              />
            ))}
          </Section>
        )}

        {cv.skills.some((s) => s.items.trim()) && (
          <Section title={L.skills}>
            <ul className="cv-plain">
              {cv.skills
                .filter((s) => s.items.trim())
                .map((s) => (
                  <li key={s.id}>
                    {s.label && <strong>{s.label}: </strong>}
                    {s.items}
                  </li>
                ))}
            </ul>
          </Section>
        )}

        {cv.certs.some((c) => c.name.trim()) && (
          <Section title={L.certs}>
            <ul className="cv-plain">
              {cv.certs
                .filter((c) => c.name.trim())
                .map((c) => (
                  <li key={c.id}>
                    <strong>{c.name}</strong>
                    {c.issuer && `, ${c.issuer}`}
                    {c.date && ` (${formatMonth(c.date, cv.lang)})`}
                  </li>
                ))}
            </ul>
          </Section>
        )}
      </article>
    </div>
  );
}
