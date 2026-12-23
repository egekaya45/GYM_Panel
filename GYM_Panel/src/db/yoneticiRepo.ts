import * as Crypto from 'expo-crypto';
import { db } from './database';

// Yönetici girişi ve şifre değiştirme işlemleri.

// Şifreyi SHA-256 ile özetliyor. Şifreleri veritabanında düz metin olarak değil, bu özet olarak saklıyoruz.
// Böylece veritabanı ele geçse bile gerçek şifre görünmüyor. Örneğin "123" şifresi uzun bir karakter dizisine dönüşüyor.
export const sifreHashle = (sifre: string) =>
    Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, sifre);

// Giriş kontrolü: girilen şifrenin özetini alıp veritabanındaki özetle karşılaştırıyoruz.
// Özet hesaplama asenkron olduğu için async/await kullanıyoruz.
export const yoneticiDogrula = async (kullaniciAdi: string, sifre: string) => {
  const yonetici = db.getFirstSync<{ sifre_hash: string }>(
      'SELECT sifre_hash FROM yoneticiler WHERE kullanici_adi = ?',
      [kullaniciAdi]
  );
  if (!yonetici) return false; // Böyle bir kullanıcı yoksa giriş başarısız.
  return yonetici.sifre_hash === (await sifreHashle(sifre));
};

// Şifre değiştirme: önce mevcut şifre doğru mu diye kontrol ediyoruz.
// Doğruysa yeni şifrenin özetini veritabanına kaydedip true döndürüyoruz.
export const sifreDegistir = async (kullaniciAdi: string, mevcutSifre: string, yeniSifre: string) => {
  if (!(await yoneticiDogrula(kullaniciAdi, mevcutSifre))) return false;
  db.runSync('UPDATE yoneticiler SET sifre_hash = ? WHERE kullanici_adi = ?', [
    await sifreHashle(yeniSifre),
    kullaniciAdi,
  ]);
  return true;
};