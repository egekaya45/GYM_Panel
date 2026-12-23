// Aydınlık ve karanlık modda aynı kalan renkler. Durum renkleri ve buton renkleri burada.
export const SABIT_RENK = {
  yesil: '#43a047',
  turuncu: '#fb8c00',
  kirmizi: '#e53935',
  mavi: '#1e88e5',
  beyaz: '#ffffff',
};

// İki temanın renk paletleri. Tüm renkler tek yerde olduğu için değiştirmesi kolay.
export const TEMALAR = {
  // Aydınlık mod
  acik: {
    ...SABIT_RENK, // Spread operatörü: sabit renkleri bu temanın içine kopyalıyoruz.
    arkaPlan: '#f2f2f2',
    kart: '#ffffff',
    yazi: '#222222',
    soluk: '#777777',
    cizgi: '#e5e5e5',
    baslik: '#111111',
    vurgu: '#111111',
  },
  // Karanlık mod: aynı isimler, koyu renkler.
  koyu: {
    ...SABIT_RENK,
    arkaPlan: '#0f0f10',
    kart: '#1c1c1e',
    yazi: '#f2f2f2',
    soluk: '#9a9a9a',
    cizgi: '#2c2c2e',
    baslik: '#000000',
    vurgu: '#3a3a3c',
  },
};

// TemaAdi: 'acik' ya da 'koyu' olabilir. TypeScript bunu TEMALAR'dan otomatik çıkarıyor.
export type TemaAdi = keyof typeof TEMALAR;
// Renkler: bir temanın içindeki tüm renk alanlarının tipi. Stillerde bu tipi kullanıyoruz.
export type Renkler = (typeof TEMALAR)[TemaAdi];