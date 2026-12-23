import { db } from './database';
import { addGiris } from './kayitRepo';
import { addUye } from './uyeRepo';
import { Paket } from '../types';
import { bitisHesapla, bugun, gunEkle } from '../utils/tarih';

// Seed: uygulama ilk açıldığında veritabanına başlangıç verilerini ekleyen dosya.

// Varsayılan yönetici: kullanıcı adı admin, şifre 123. Şifre düz değil, SHA-256 özeti olarak yazılı.
const VARSAYILAN_YONETICI = {
  kullaniciAdi: 'admin',
  sifreHash: 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3',
};

//  boş görünmesin diye örnek üyeler.
// Sırasıyla: ad, telefon, paket, kaç gün önce başladığı, kaç kez giriş yaptığı.
// Tarihleri bugüne göre hesapladığımız için uygulama hangi gün açılırsa açılsın aktif, yaklaşan ve bitmiş üyeler oluyor.
const ORNEK_UYELER: [string, string, Paket, number, number][] = [
  ['Ahmet Yılmaz', '0532 111 22 33', 'aylik', 40, 6],
  ['Zeynep Kara', '0541 222 33 44', 'aylik', 27, 9],
  ['Mehmet Demir', '0555 333 44 55', '3aylik', 15, 7],
  ['Elif Şahin', '0533 444 55 66', 'yillik', 200, 12],
  ['Can Öztürk', '0542 555 66 77', 'aylik', 5, 3],
  ['Ayşe Çelik', '0505 666 77 88', '3aylik', 87, 10],
  ['Burak Aydın', '0538 777 88 99', 'aylik', 65, 4],
  ['Selin Koç', '0546 888 99 00', 'yillik', 30, 8],
];

// Tabloda hiç kayıt var mı diye kontrol ediyor.
const tabloBosMu = (tablo: 'yoneticiler' | 'uyeler') =>
    db.getFirstSync<{ sayi: number }>(`SELECT COUNT(*) AS sayi FROM ${tablo}`)!.sayi === 0;

// Yönetici tablosu boşsa varsayılan admin hesabını ekliyor.
function seedYonetici() {
  if (!tabloBosMu('yoneticiler')) return;
  db.runSync('INSERT INTO yoneticiler (kullanici_adi, sifre_hash) VALUES (?, ?)', [
    VARSAYILAN_YONETICI.kullaniciAdi,
    VARSAYILAN_YONETICI.sifreHash,
  ]);
}

// Üye tablosu boşsa örnek üyeleri ve onların salon girişlerini ekliyor.
function seedUyeler() {
  if (!tabloBosMu('uyeler')) return;
  const gun = bugun();

  // Transaction: tüm eklemeler tek işlem gibi yapılıyor. Biri hata verirse hiçbiri kaydedilmiyor.
  db.withTransactionSync(() => {
    ORNEK_UYELER.forEach(([ad, telefon, paket, kacGunOnce, girisSayisi], i) => {
      // Başlangıç tarihini bugünden geriye sayarak, bitişi de pakete göre hesaplıyoruz.
      const baslangic = gunEkle(gun, -kacGunOnce);
      const id = addUye({ ad, telefon, paket, baslangic, bitis: bitisHesapla(baslangic, paket) });

      // Her üyeye farklı gün ve saatlerde örnek salon girişleri ekliyoruz.
      for (let g = 0; g < girisSayisi; g++) {
        const girisGunu = gunEkle(baslangic, Math.min(kacGunOnce, g * 3 + (i % 3)));
        const saat = String(8 + ((i + g) % 12)).padStart(2, '0'); // 8 → "08"
        const dakika = String((i * 7 + g * 11) % 60).padStart(2, '0');
        addGiris(id, `${girisGunu} ${saat}:${dakika}`);
      }
    });
  });
}

// _layout.tsx'te uygulama açılırken çağrılan ana fonksiyon.
export function seedDB() {
  seedYonetici();
  seedUyeler();
}