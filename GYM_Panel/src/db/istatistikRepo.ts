import { db } from './database';
import { Paket, Uye } from '../types';
import { bugun, gunEkle } from '../utils/tarih';

// Özet ekranında gösterilen değerlerin tipi.
export type Ozet = {
    toplamUye: number;
    aktifUye: number;
    yaklasan: number;
    bitmis: number;
    buAyGelir: number;
    toplamGelir: number;
    bugunGiris: number;
};

// Özet ekranındaki tüm sayıları hesaplayan fonksiyon.
export const getOzet = (): Ozet => {
    const gun = bugun();

    // Üye sayıları: COUNT ile toplam üyeyi sayıyoruz.
    // SUM(CASE WHEN ...) ile şarta uyan satırları sayıyoruz: bitişi bugünden sonra olanlar aktif,
    // bitişi 7 gün içinde olanlar yaklaşan. COALESCE, tablo boşsa NULL yerine 0 döndürüyor.
    // Soru işaretleri parametre; değerleri dışarıdan veriyoruz, böylece SQL injection önleniyor.
    const uye = db.getFirstSync<{ toplam: number; aktif: number; yaklasan: number }>(
        `SELECT COUNT(*) AS toplam,
            COALESCE(SUM(CASE WHEN bitis >= ? THEN 1 ELSE 0 END), 0) AS aktif,
            COALESCE(SUM(CASE WHEN bitis >= ? AND bitis <= ? THEN 1 ELSE 0 END), 0) AS yaklasan
     FROM uyeler`,
        [gun, gun, gunEkle(gun, 7)]
    )!;

    // Gelir: tarihin ilk 7 karakteri (örn. 2026-12) bu aya eşitse bu ayın gelirine ekliyoruz.
    // Tüm tutarların toplamı da toplam gelir oluyor.
    const gelir = db.getFirstSync<{ buAy: number; toplam: number }>(
        `SELECT COALESCE(SUM(CASE WHEN substr(tarih, 1, 7) = ? THEN tutar ELSE 0 END), 0) AS buAy,
            COALESCE(SUM(tutar), 0) AS toplam
     FROM odemeler`,
        [gun.slice(0, 7)]
    )!;

    // Bugünkü giriş sayısı: tarihin ilk 10 karakteri (örn. 2026-12-20) bugüne eşit olanları sayıyoruz.
    const giris = db.getFirstSync<{ sayi: number }>(
        'SELECT COUNT(*) AS sayi FROM girisler WHERE substr(tarih, 1, 10) = ?',
        [gun]
    )!;

    // Sonuçları tek bir nesnede birleştirip döndürüyoruz. Bitmiş üye = toplam - aktif.
    return {
        toplamUye: uye.toplam,
        aktifUye: uye.aktif,
        yaklasan: uye.yaklasan,
        bitmis: uye.toplam - uye.aktif,
        buAyGelir: gelir.buAy,
        toplamGelir: gelir.toplam,
        bugunGiris: giris.sayi,
    };
};

// Paket dağılımı: GROUP BY ile üyeleri paketlerine göre gruplayıp her paketteki üyeleri sayıyoruz.
export const getPaketDagilimi = () =>
    db.getAllSync<{ paket: Paket; sayi: number }>(
        'SELECT paket, COUNT(*) AS sayi FROM uyeler GROUP BY paket'
    );

// Üyeliği 7 gün içinde bitecek üyeler. BETWEEN ile iki tarih arasındakileri alıp bitiş tarihine göre sıralıyoruz.
export const getYaklasanlar = () => {
    const gun = bugun();
    return db.getAllSync<Uye>(
        'SELECT * FROM uyeler WHERE bitis BETWEEN ? AND ? ORDER BY bitis',
        [gun, gunEkle(gun, 7)]
    );
};

// Son salon girişleri. Giriş tablosunda sadece uye_id var, üyenin adını göstermek için
// JOIN ile uyeler tablosunu birleştiriyoruz. En yeniden eskiye sıralayıp ilk 8 kaydı alıyoruz.
export const getSonGirisler = (limit = 8) =>
    db.getAllSync<{ id: number; uye_id: number; ad: string; tarih: string }>(
        `SELECT g.id, g.uye_id, u.ad, g.tarih
     FROM girisler g
     JOIN uyeler u ON u.id = g.uye_id
     ORDER BY g.tarih DESC
     LIMIT ?`,
        [limit]
    );