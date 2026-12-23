import { db } from './database';
import { addOdeme } from './kayitRepo';
import { PAKET_FIYAT, Uye, UyeGirdi } from '../types';
import { bitisHesapla, bugun } from '../utils/tarih';

// Üyelerle ilgili veritabanı işlemleri: ekleme, okuma, güncelleme, silme (CRUD).
// Soru işaretleri parametre; değerleri ayrı veriyoruz, böylece SQL injection önleniyor.

// Tüm üyeleri bitiş tarihine göre sıralı getiriyor. Böylece süresi en yakın bitecekler üstte oluyor.
export const getUyeler = () =>
    db.getAllSync<Uye>('SELECT * FROM uyeler ORDER BY bitis');

// id'si verilen tek bir üyeyi getiriyor.
export const getUye = (id: number) =>
    db.getFirstSync<Uye>('SELECT * FROM uyeler WHERE id = ?', [id]);

// Bu telefon başka bir üyede kayıtlı mı diye kontrol ediyor.
// Düzenleme yaparken üyenin kendi numarası sayılmasın diye o üyenin id'sini hariç tutuyoruz.
export const telefonKayitliMi = (telefon: string, haricId = 0) =>
    db.getFirstSync<{ sayi: number }>(
        'SELECT COUNT(*) AS sayi FROM uyeler WHERE telefon = ? AND id != ?',
        [telefon, haricId]
    )!.sayi > 0;

// Yeni üye ekliyor. Eklenen üyenin id'sini lastInsertRowId ile alıp ilk paket ödemesini de kaydediyoruz.
export const addUye = (u: UyeGirdi) => {
  const sonuc = db.runSync(
      'INSERT INTO uyeler (ad, telefon, paket, baslangic, bitis) VALUES (?, ?, ?, ?, ?)',
      [u.ad, u.telefon, u.paket, u.baslangic, u.bitis]
  );
  addOdeme(sonuc.lastInsertRowId, PAKET_FIYAT[u.paket], u.baslangic);
  return sonuc.lastInsertRowId;
};

// Üye bilgilerini güncelliyor.
export const updateUye = (id: number, u: UyeGirdi) =>
    db.runSync(
        'UPDATE uyeler SET ad = ?, telefon = ?, paket = ?, baslangic = ?, bitis = ? WHERE id = ?',
        [u.ad, u.telefon, u.paket, u.baslangic, u.bitis, id]
    );

// Üyeyi siliyor. ON DELETE CASCADE sayesinde ödemeleri ve girişleri de otomatik siliniyor.
export const deleteUye = (id: number) =>
    db.runSync('DELETE FROM uyeler WHERE id = ?', [id]);

// Üyeliği bir paket süresi kadar uzatıyor.
// Üyelik bitmediyse bitiş tarihinden, bittiyse bugünden itibaren uzatıyoruz; böylece kalan günler kaybolmuyor.
export const uyelikUzat = (uye: Uye) => {
  const baslangic = uye.bitis > bugun() ? uye.bitis : bugun();
  // Transaction: tarih güncellemesi ve ödeme kaydı birlikte yapılıyor. Biri başarısız olursa ikisi de geri alınıyor.
  db.withTransactionSync(() => {
    db.runSync('UPDATE uyeler SET bitis = ? WHERE id = ?', [bitisHesapla(baslangic, uye.paket), uye.id]);
    addOdeme(uye.id, PAKET_FIYAT[uye.paket]);
  });
};