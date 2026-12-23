/** Sadece rakam kabul eder, başa 0 ekler: "5455456532" → "0545 545 65 32" */
export const telefonFormatla = (deger: string) => {
  let rakam = deger.replace(/\D/g, '');
  if (rakam && !rakam.startsWith('0')) rakam = '0' + rakam;
  rakam = rakam.slice(0, 11);

  return [rakam.slice(0, 4), rakam.slice(4, 7), rakam.slice(7, 9), rakam.slice(9, 11)]
    .filter(Boolean)
    .join(' ');
};

export const telefonGecerli = (telefon: string) =>
  telefon.replace(/\D/g, '').length === 11;

/** Tutarı otomatik düzeltir: 12500 → "12.500 ₺" */
export const paraGoster = (tutar: number) =>
  `${Math.round(tutar).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} ₺`;
