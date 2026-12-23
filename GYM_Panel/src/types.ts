// Projedeki tüm TypeScript tipleri ve paket sabitleri burada.

// Paket sadece bu üç değerden biri olabilir. Yanlış bir değer yazarsak TypeScript hata veriyor.
export type Paket = 'aylik' | '3aylik' | 'yillik';

// Üyelik durumu: aktif, 7 gün içinde bitecek (yaklaşan) ya da bitmiş.
export type Durum = 'aktif' | 'yaklasan' | 'bitmis';

// Ana ekrandaki filtreler: durumlara ek olarak "tümü" seçeneği.
export type Filtre = 'tumu' | Durum;

// Üye tipi: veritabanındaki uyeler tablosunun sütunlarıyla aynı.
export type Uye = {
  id: number;
  ad: string;
  telefon: string;
  paket: Paket;
  baslangic: string;
  bitis: string;
};

// Yeni üye eklerken id'yi veritabanı otomatik verdiği için Omit ile id'siz bir tip oluşturuyoruz.
export type UyeGirdi = Omit<Uye, 'id'>;

// Ödeme tipi: odemeler tablosuyla aynı.
export type Odeme = {
  id: number;
  uye_id: number;
  tutar: number;
  tarih: string;
};

// Salon girişi tipi: girisler tablosuyla aynı.
export type Giris = {
  id: number;
  uye_id: number;
  tarih: string;
};

// Paket listesi. Formdaki paket butonlarını bu listeden oluşturuyoruz.
export const PAKETLER: Paket[] = ['aylik', '3aylik', 'yillik'];

// Record: her paket için bir değer tutan nesne. Ekranda gösterilecek paket adları.
export const PAKET_ADI: Record<Paket, string> = {
  aylik: 'Aylık',
  '3aylik': '3 Aylık',
  yillik: 'Yıllık',
};

// Her paketin kaç ay sürdüğü. Bitiş tarihini hesaplarken kullanıyoruz.
export const PAKET_AY: Record<Paket, number> = {
  aylik: 1,
  '3aylik': 3,
  yillik: 12,
};

// Paket fiyatları. Fiyat değişirse sadece burayı güncellemek yeterli.
export const PAKET_FIYAT: Record<Paket, number> = {
  aylik: 1000,
  '3aylik': 2700,
  yillik: 9000,
};