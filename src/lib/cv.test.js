import { describe, expect, it } from 'vitest';
import { atsChecks, bulletList, emptyCv, formatMonth, formatRange, importCv, sampleCv } from './cv';

describe('tanggal', () => {
  it('memformat bulan dalam dua bahasa', () => {
    expect(formatMonth('2026-08', 'id')).toBe('Agu 2026');
    expect(formatMonth('2026-08', 'en')).toBe('Aug 2026');
    expect(formatMonth('salah')).toBe('');
  });

  it('memformat rentang, termasuk yang masih berjalan', () => {
    expect(formatRange('2025-03', '', true, 'id')).toBe('Mar 2025 – Sekarang');
    expect(formatRange('2024-07', '2024-12', false, 'en')).toBe('Jul 2024 – Dec 2024');
    expect(formatRange('2024-07', '', false)).toBe('Jul 2024');
  });
});

describe('bulletList', () => {
  it('memecah per baris dan membuang tanda poin', () => {
    expect(bulletList('- satu\n• dua\n\n  * tiga  ')).toEqual(['satu', 'dua', 'tiga']);
  });
});

describe('atsChecks', () => {
  const byId = (cv) => Object.fromEntries(atsChecks(cv).map((c) => [c.id, c.ok]));

  it('CV contoh lolos semua pemeriksaan', () => {
    expect(Object.values(byId(sampleCv())).every(Boolean)).toBe(true);
  });

  it('CV kosong gagal di bagian penting', () => {
    const r = byId(emptyCv());
    expect(r).toMatchObject({ contact: false, summary: false, bullets: false, numbers: false, skills: false });
    expect(r.email).toBe(true); // email kosong bukan "format salah"
  });

  it('mendeteksi poin tanpa angka dan poin yang terlalu panjang', () => {
    const cv = sampleCv();
    cv.experience[0].bullets = 'Mengerjakan tugas harian.\nMembantu tim.\n' + 'kata '.repeat(31);
    cv.experience[1].bullets = 'Membuat halaman web.\nRapat mingguan.';
    const r = byId(cv);
    expect(r.numbers).toBe(false);
    expect(r.length).toBe(false);
  });

  it('mendeteksi tanggal yang terbalik dan email yang salah', () => {
    const cv = sampleCv();
    cv.education[0].end = '2019-01';
    cv.personal.email = 'andi@';
    const r = byId(cv);
    expect(r.dates).toBe(false);
    expect(r.email).toBe(false);
  });
});

describe('importCv', () => {
  it('mengimpor kembali hasil ekspor', () => {
    const cv = sampleCv();
    const back = importCv(JSON.stringify(cv)).cv;
    expect(back.personal).toEqual(cv.personal);
    expect(back.experience.map((e) => e.role)).toEqual(cv.experience.map((e) => e.role));
    expect(back.experience[0].id).not.toBe(cv.experience[0].id);
  });

  it('membuang isi yang tidak dikenal dan tanggal yang salah', () => {
    const r = importCv(JSON.stringify({ personal: { name: 'X', evil: '<script>' }, experience: [{ role: 'A', start: 'kemarin' }] }));
    expect(r.cv.personal.evil).toBeUndefined();
    expect(r.cv.experience[0].start).toBe('');
  });

  it('menolak file yang bukan CV', () => {
    expect(importCv('bukan json').error).toBeTruthy();
    expect(importCv('{"a":1}').error).toBeTruthy();
  });
});
