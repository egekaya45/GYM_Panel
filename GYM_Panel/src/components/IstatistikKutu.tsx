import { Pressable, StyleSheet, Text } from 'react-native';
import { Renkler } from '../constants/renk';
import { useStil, useTema } from '../tema/TemaContext';

// Kutunun dışarıdan aldığı değerler. Soru işaretliler isteğe bağlı.
type Props = {
  deger: string | number;
  etiket: string;
  renk?: string;
  secili?: boolean;
  onPress?: () => void;
};

// Üstte büyük bir sayı, altında etiket gösteren kutu. Ana ekrandaki filtrelerde ve özet ekranında kullanıyoruz.
export default function IstatistikKutu({ deger, etiket, renk, secili = false, onPress }: Props) {
  const stil = useStil(stilOlustur);
  const tema = useTema().renk;
  const vurgu = renk ?? tema.yazi; // Renk gönderilmezse temanın yazı rengini kullanıyoruz.

  return (
      <Pressable
          onPress={onPress}
          disabled={!onPress} // onPress yoksa kutu tıklanamaz.
          // Seçili kutuya renkli çerçeve ve hafif renkli arka plan veriyoruz.
          style={[stil.kutu, secili && { borderColor: vurgu, backgroundColor: vurgu + '22' }]}
      >
        <Text style={[stil.deger, { color: vurgu }]}>{deger}</Text>
        <Text style={stil.etiket}>{etiket}</Text>
      </Pressable>
  );
}

// Stiller temaya göre oluşuyor.
const stilOlustur = (r: Renkler) =>
    StyleSheet.create({
      kutu: {
        flex: 1, // Yan yana kutular alanı eşit paylaşıyor.
        backgroundColor: r.kart,
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 6,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent', // Seçili değilken çerçeve görünmüyor.
      },
      deger: { fontSize: 20, fontWeight: '800' },
      etiket: { fontSize: 12, color: r.soluk, marginTop: 2 },
    });