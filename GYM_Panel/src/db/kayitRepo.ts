import { db } from './database';
import { Giris, Odeme } from '../types';
import { bugun, simdi } from '../utils/tarih';

// Ödeme ve salon girişi kayıtlarıyla ilgili veritabanı fonksiyonları.

// Yeni ödeme ekliyor. Tarih gönderilmezse varsayılan olarak bugünün tarihi kullanılıyor.
// Soru işaretleri parametre; değerleri ayrı veriyoruz, böylece SQL injection önleniyor.
export const addOdeme = (uyeId: number, tutar: number, tarih = bugun()) =>
    db.runSync('INSERT INTO odemeler (uye_id, tutar, tarih) VALUES (?, ?, ?)', [uyeId, tutar, tarih]);

// Bir üyenin tüm ödemelerini en yeniden eskiye sıralı getiriyor.
export const getOdemeler = (uyeId: number) =>
    db.getAllSync<Odeme>('SELECT * FROM odemeler WHERE uye_id = ? ORDER BY tarih DESC, id DESC', [uyeId]);

// Salon girişi kaydediyor. Tarih gönderilmezse şu anki tarih ve saat kullanılıyor.
export const addGiris = (uyeId: number, tarih = simdi()) =>
    db.runSync('INSERT INTO girisler (uye_id, tarih) VALUES (?, ?)', [uyeId, tarih]);

// Bir üyenin tüm salon girişlerini en yeniden eskiye sıralı getiriyor.
export const getGirisler = (uyeId: number) =>
    db.getAllSync<Giris>('SELECT * FROM girisler WHERE uye_id = ? ORDER BY tarih DESC', [uyeId]);

// Üye bugün giriş yapmış mı diye kontrol ediyor. Aynı gün ikinci girişi engellemek için kullanıyoruz.
// Tarihin ilk 10 karakteri bugüne eşit olan kayıtları sayıyoruz; 0'dan büyükse true dönüyor.
export const bugunGirisYaptiMi = (uyeId: number) =>
    db.getFirstSync<{ sayi: number }>(
        'SELECT COUNT(*) AS sayi FROM girisler WHERE uye_id = ? AND substr(tarih, 1, 10) = ?',
        [uyeId, bugun()]
    )!.sayi > 0;