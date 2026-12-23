import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Renkler } from '../constants/renk';
import { useStil } from '../tema/TemaContext';

// Her bir seçeneğin değeri, başlığı ve isteğe bağlı alt yazısı.
// <T> generic tip: bileşen hem paket hem tema seçiminde çalışsın diye tipi dışarıdan alıyoruz.
type Secenek<T extends string> = { deger: T; baslik: string; alt?: string };

type Props<T extends string> = {
    secenekler: Secenek<T>[];
    secili: T;
    onSec: (deger: T) => void;
};

// Yan yana butonlardan oluşan seçim grubu. Aynı anda sadece biri seçili olabiliyor.
// Üye formunda paket seçimi, ayarlarda tema seçimi için kullanıyoruz.
export default function Secenekler<T extends string>({ secenekler, secili, onSec }: Props<T>) {
    const stil = useStil(stilOlustur);

    return (
        <View style={stil.satir}>
            {/* map ile her seçenek için bir buton oluşturuyoruz. */}
            {secenekler.map((s) => {
                const aktif = s.deger === secili; // Bu seçenek seçili mi?
                return (
                    // Tıklanınca seçilen değeri onSec ile üst bileşene bildiriyoruz.
                    <Pressable key={s.deger} onPress={() => onSec(s.deger)} style={[stil.secenek, aktif && stil.secili]}>
                        <Text style={[stil.baslik, aktif && stil.seciliYazi]}>{s.baslik}</Text>
                        {/* Alt yazı varsa göster (örneğin paket fiyatı). */}
                        {s.alt ? <Text style={[stil.alt, aktif && stil.seciliYazi]}>{s.alt}</Text> : null}
                    </Pressable>
                );
            })}
        </View>
    );
}

// Stiller temaya göre oluşuyor. Seçili olan mavi arka planlı ve beyaz yazılı görünüyor.
const stilOlustur = (r: Renkler) =>
    StyleSheet.create({
        satir: { flexDirection: 'row', gap: 8 },
        secenek: {
            flex: 1,
            padding: 12,
            borderRadius: 12,
            backgroundColor: r.kart,
            alignItems: 'center',
            borderWidth: 1,
            borderColor: r.cizgi,
        },
        secili: { backgroundColor: r.mavi, borderColor: r.mavi },
        baslik: { color: r.yazi, fontWeight: '700' },
        alt: { color: r.soluk, fontSize: 12, marginTop: 2 },
        seciliYazi: { color: r.beyaz },
    });