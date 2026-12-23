[README.md](https://github.com/user-attachments/files/36749405/README.md)
# Spor Salonu Üyelik Paneli

Spor salonu sahipleri ve resepsiyon görevlileri için geliştirilmiş, üye takibini kolaylaştıran bir mobil yönetim paneli.

## Özellikler

- Yönetici girişi: kullanıcı adı ve şifre (şifre veritabanında SHA-256 özeti olarak saklanır). Varsayılan hesap: `admin` / `123`
- Üye listesi: isim veya telefonla arama, duruma göre filtreleme (Aktif / Yaklaşan / Bitmiş)
- Renkli durum gösterimi: yeşil aktif, turuncu 7 gün içinde bitecek, kırmızı bitmiş
- Üye ekleme ve düzenleme: telefon maskesi (0545 545 65 32), pakete göre otomatik ya da elle girilen özel başlangıç/bitiş tarihi, doğrulama, aynı telefonun iki kez kaydedilmesini engelleme
- Üye detayı: salon girişi (check-in) kaydı, üyelik uzatma, ödeme geçmişi, silme
- Ayarlar: aydınlık / karanlık tema (seçim veritabanında saklanır), yönetici şifresini değiştirme, çıkış
- Salon özeti: toplam ve aktif üye, aylık ve toplam gelir, bugünkü girişler, paket dağılımı, bitişi yaklaşan üyeler

## Kullanılan Teknolojiler

- React Native + Expo (SDK 58)
- TypeScript
- Expo Router (dosya tabanlı navigasyon, React Navigation üzerine kurulu)
- expo-sqlite (cihaz üzerinde SQLite veritabanı)
- expo-crypto (şifre özeti için SHA-256)

## Klasör Yapısı

```
src/
  app/                 Ekranlar (Expo Router)
    _layout.tsx        Stack navigasyonu, veritabanı başlatma
    index.tsx          Yönetici girişi
    uyeler.tsx         Üye listesi
    uye-form.tsx       Üye ekleme / düzenleme
    uye/[id].tsx       Üye detayı
    ozet.tsx           Salon özeti
    ayarlar.tsx        Tema, şifre değiştirme, çıkış
  components/          Tekrar kullanılabilir bileşenler (UyeKart, Buton, Bolum, IstatistikKutu, Secenekler)
  tema/TemaContext.tsx Aydınlık / karanlık tema (React Context)
  db/                  Veritabanı katmanı
    database.ts        Bağlantı ve tablo oluşturma
    yoneticiRepo.ts    Yönetici doğrulama ve şifre değiştirme
    ayarRepo.ts        Uygulama ayarları (tema)
    uyeRepo.ts         Üye CRUD işlemleri
    kayitRepo.ts       Ödeme ve giriş kayıtları
    istatistikRepo.ts  Özet sorguları (COUNT, SUM, JOIN, GROUP BY)
    seed.ts            Örnek veriler
  utils/               Tarih ve format yardımcıları
  constants/renk.ts    Aydınlık ve karanlık renk paletleri
  types.ts             Tipler ve paket sabitleri
```

## Veritabanı

| Tablo | Alanlar |
|---|---|
| yoneticiler | id, kullanici_adi (UNIQUE), sifre_hash |
| ayarlar | anahtar (PK), deger |
| uyeler | id, ad, telefon, paket, baslangic, bitis |
| odemeler | id, uye_id → uyeler.id, tutar, tarih |
| girisler | id, uye_id → uyeler.id, tarih |

Üye silindiğinde ödeme ve giriş kayıtları `ON DELETE CASCADE` ile otomatik silinir.

## Çalıştırma

```bash
npm install
npx expo start --localhost
```

Terminalde `a` tuşuna basarak Android emülatöründe açın. Uygulama yalnızca Android ve iOS içindir.
