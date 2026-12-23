import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Renkler } from '../constants/renk';
import { useStil } from '../tema/TemaContext';

// Bileşenin dışarıdan aldığı değerler. Soru işaretliler isteğe bağlı.
type Props = {
    baslik: string;
    children?: ReactNode;
    bosMesaj?: string;
    bos?: boolean;
};

// Başlıklı kart bileşeni. Birçok ekranda kullandığımız için ayrı bileşen yaptık.
export default function Bolum({ baslik, children, bos = false, bosMesaj = 'Kayıt yok' }: Props) {
    const stil = useStil(stilOlustur);
    return (
        <View style={stil.kart}>
            <Text style={stil.baslik}>{baslik}</Text>
            {/* Liste boşsa mesajı, doluysa içeriği gösteriyoruz. */}
            {bos ? <Text style={stil.bos}>{bosMesaj}</Text> : children}
        </View>
    );
}

// Kartın içindeki satır: solda bir metin, sağda isteğe bağlı ikinci metin.
export function Satir({ sol, sag, onPress }: { sol: string; sag?: string; onPress?: () => void }) {
    const stil = useStil(stilOlustur);
    return (
        // onPress yoksa satır tıklanamaz.
        <Pressable style={stil.satir} onPress={onPress} disabled={!onPress}>
            <Text style={stil.solYazi}>{sol}</Text>
            {sag ? <Text style={stil.sagYazi}>{sag}</Text> : null}
        </Pressable>
    );
}

// Stiller temaya göre oluşuyor, böylece karanlık modda renkler otomatik değişiyor.
const stilOlustur = (r: Renkler) =>
    StyleSheet.create({
        kart: { backgroundColor: r.kart, padding: 16, borderRadius: 12, marginBottom: 12 },
        baslik: { fontSize: 16, fontWeight: '700', color: r.yazi, marginBottom: 8 },
        bos: { fontSize: 14, color: r.soluk },
        satir: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingVertical: 8,
            borderTopWidth: StyleSheet.hairlineWidth,
            borderTopColor: r.cizgi,
        },
        solYazi: { fontSize: 14, color: r.yazi, flex: 1 },
        sagYazi: { fontSize: 14, color: r.soluk, marginLeft: 8 },
    });