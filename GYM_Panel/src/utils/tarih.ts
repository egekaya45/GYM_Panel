import { SABIT_RENK } from '../constants/renk';
import { Durum, Paket, PAKET_AY } from '../types';

const GUN_MS = 86400000;
const ikiHane = (n: number) => String(n).padStart(2, '0');

/** Şu anki yerel tarih ve saat: "2026-12-16 09:45" */
export const simdi = () => {
  const d = new Date();
  return `${d.getFullYear()}-${ikiHane(d.getMonth() + 1)}-${ikiHane(d.getDate())} ${ikiHane(d.getHours())}:${ikiHane(d.getMinutes())}`;
};

/** Bugünün tarihi: "2026-12-16" */
export const bugun = () => simdi().slice(0, 10);

export const gunEkle = (tarih: string, gun: number) =>
  new Date(Date.parse(tarih) + gun * GUN_MS).toISOString().slice(0, 10);

/** Başlangıca paket süresi kadar ay ekler. 31 Ocak + 1 ay = 28/29 Şubat olur (ay taşmaz). */
export const bitisHesapla = (baslangic: string, paket: Paket) => {
  const d = new Date(baslangic);
  const gun = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + PAKET_AY[paket]);
  const ayinSonGunu = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(gun, ayinSonGunu));
  return d.toISOString().slice(0, 10);
};

export const kalanGun = (bitis: string) =>
  Math.round((Date.parse(bitis) - Date.parse(bugun())) / GUN_MS);

export const durumu = (gun: number): Durum =>
  gun < 0 ? 'bitmis' : gun <= 7 ? 'yaklasan' : 'aktif';

export const DURUM_RENGI: Record<Durum, string> = {
  aktif: SABIT_RENK.yesil,
  yaklasan: SABIT_RENK.turuncu,
  bitmis: SABIT_RENK.kirmizi,
};

/** Veritabanı biçiminden ekrana: "2026-12-16" → "16.12.2026", "2026-12-16 09:45" → "16.12.2026 09:45" */
export const tarihGoster = (tarih: string) => {
  const gun = tarih.slice(0, 10).split('-').reverse().join('.');
  return tarih.length > 10 ? `${gun} ${tarih.slice(11)}` : gun;
};

/** Ekrandan veritabanı biçimine: "16.12.2026" → "2026-12-16" */
export const tarihKaydet = (gosterim: string) => gosterim.split('.').reverse().join('-');

/** Tarih kutusu maskesi: sadece rakam, otomatik nokta → "16.12.2026" */
export const tarihMaskele = (deger: string) => {
  const rakam = deger.replace(/\D/g, '').slice(0, 8);
  return [rakam.slice(0, 2), rakam.slice(2, 4), rakam.slice(4, 8)].filter(Boolean).join('.');
};

/** "31.02.2026" gibi takvimde olmayan tarihleri de reddeder. */
export const tarihGecerli = (gosterim: string) => {
  if (!/^\d{2}\.\d{2}\.\d{4}$/.test(gosterim)) return false;
  const iso = tarihKaydet(gosterim);
  const d = new Date(iso);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
};