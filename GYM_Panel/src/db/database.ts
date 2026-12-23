import * as SQLite from 'expo-sqlite';

// Telefonda gym_panel.db adında bir SQLite veritabanı dosyası açıyoruz. Yoksa otomatik oluşturuluyor.
export const db = SQLite.openDatabaseSync('gym_panel.db');

// Uygulama açılınca tabloları oluşturan fonksiyon.
// IF NOT EXISTS sayesinde tablo zaten varsa tekrar oluşturulmuyor, veriler silinmiyor.
export function initDB() {
  db.execSync(`
    -- SQLite'ta yabancı anahtar kontrolü varsayılan olarak kapalı, burada açıyoruz.
    PRAGMA foreign_keys = ON;

    -- Yöneticiler: şifre düz metin değil, SHA-256 özeti olarak saklanıyor. UNIQUE aynı kullanıcı adını engelliyor.
    CREATE TABLE IF NOT EXISTS yoneticiler (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kullanici_adi TEXT NOT NULL UNIQUE,
      sifre_hash TEXT NOT NULL
    );

    -- Ayarlar: anahtar-değer şeklinde, örneğin tema = koyu.
    CREATE TABLE IF NOT EXISTS ayarlar (
      anahtar TEXT PRIMARY KEY,
      deger TEXT NOT NULL
    );

    -- Üyeler: CHECK ile paket alanına sadece bu üç değerden biri girilebiliyor.
    CREATE TABLE IF NOT EXISTS uyeler (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ad TEXT NOT NULL,
      telefon TEXT NOT NULL,
      paket TEXT NOT NULL CHECK (paket IN ('aylik', '3aylik', 'yillik')),
      baslangic TEXT NOT NULL,
      bitis TEXT NOT NULL
    );

    -- Ödemeler: uye_id ile uyeler tablosuna bağlı.
    -- ON DELETE CASCADE: üye silinince ödemeleri de otomatik siliniyor.
    CREATE TABLE IF NOT EXISTS odemeler (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uye_id INTEGER NOT NULL REFERENCES uyeler(id) ON DELETE CASCADE,
      tutar REAL NOT NULL,
      tarih TEXT NOT NULL
    );

    -- Salon girişleri: ödemelerle aynı mantıkla üyeye bağlı.
    CREATE TABLE IF NOT EXISTS girisler (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uye_id INTEGER NOT NULL REFERENCES uyeler(id) ON DELETE CASCADE,
      tarih TEXT NOT NULL
    );

    -- Index: bir üyenin ödeme ve girişlerini ararken sorguların daha hızlı çalışmasını sağlıyor.
    CREATE INDEX IF NOT EXISTS idx_odemeler_uye ON odemeler(uye_id);
    CREATE INDEX IF NOT EXISTS idx_girisler_uye ON girisler(uye_id);
  `);
}