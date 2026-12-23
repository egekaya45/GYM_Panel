import { db } from './database';

/** Uygulama ayarlarını anahtar-değer olarak saklar (örn. tema = 'koyu'). */
export const ayarOku = (anahtar: string) =>
  db.getFirstSync<{ deger: string }>('SELECT deger FROM ayarlar WHERE anahtar = ?', [anahtar])?.deger ?? null;

export const ayarYaz = (anahtar: string, deger: string) =>
  db.runSync(
    'INSERT INTO ayarlar (anahtar, deger) VALUES (?, ?) ON CONFLICT(anahtar) DO UPDATE SET deger = excluded.deger',
    [anahtar, deger]
  );
