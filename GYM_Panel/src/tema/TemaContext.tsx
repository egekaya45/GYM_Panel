import { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import { Renkler, TemaAdi, TEMALAR } from '../constants/renk';
import { ayarOku, ayarYaz } from '../db/ayarRepo';

// Context ile paylaşacağımız değerler: aktif tema, o temanın renkleri ve temayı değiştiren fonksiyon.
type TemaDegeri = {
  tema: TemaAdi;
  renk: Renkler;
  temaDegistir: (tema: TemaAdi) => void;
};

// Context: bir veriyi props ile tek tek aktarmadan tüm bileşenlerle paylaşmamızı sağlıyor.
// Buradaki değerler varsayılan; asıl değerler aşağıdaki Provider'dan geliyor.
const TemaContext = createContext<TemaDegeri>({
  tema: 'acik',
  renk: TEMALAR.acik,
  temaDegistir: () => {},
});

// Provider bileşeni: içine aldığı tüm ekranlara tema bilgisini dağıtıyor. _layout.tsx'te uygulamayı sarıyor.
export function TemaSaglayici({ children }: { children: ReactNode }) {
  // Uygulama açılınca kayıtlı temayı veritabanından okuyoruz. Kayıt yoksa aydınlık tema geliyor.
  const [tema, setTema] = useState<TemaAdi>(() => (ayarOku('tema') === 'koyu' ? 'koyu' : 'acik'));

  // Tema değişince hem veritabanına kaydediyoruz hem de state'i güncelliyoruz.
  // State değişince Context'i kullanan tüm ekranlar yeni renklerle yeniden çiziliyor.
  const temaDegistir = (yeni: TemaAdi) => {
    ayarYaz('tema', yeni);
    setTema(yeni);
  };

  return (
      <TemaContext.Provider value={{ tema, renk: TEMALAR[tema], temaDegistir }}>
        {children}
      </TemaContext.Provider>
  );
}

// Kendi yazdığımız hook. Herhangi bir ekranda useTema() diyerek tema bilgisine ulaşabiliyoruz.
export const useTema = () => useContext(TemaContext);

// Temaya göre stil oluşturan hook. useMemo sayesinde stiller sadece tema değişince yeniden hesaplanıyor,
// her render'da boş yere tekrar oluşturulmuyor.
export function useStil<T>(olustur: (renk: Renkler) => T) {
  const { renk } = useTema();
  return useMemo(() => olustur(renk), [renk, olustur]);
}