import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Renkler } from '../constants/renk';
import { useStil } from '../tema/TemaContext';
import { PAKET_ADI, Uye } from '../types';
import { DURUM_RENGI, durumu, kalanGun, tarihGoster } from '../utils/tarih';

// Üye listesindeki her bir kart. Props olarak tek bir üye alıyor.
export default function UyeKart({ uye }: { uye: Uye }) {
    const stil = useStil(stilOlustur);
    const gun = kalanGun(uye.bitis); // Üyeliğin bitmesine kaç gün kaldı?
    const renk = DURUM_RENGI[durumu(gun)]; // Yeşil aktif, turuncu yaklaşan, kırmızı bitmiş.

    return (
        <Pressable
            // Kartın sol kenarı durum renginde. Basılınca hafif şeffaflaşıyor.
            style={({ pressed }) => [stil.kart, { borderLeftColor: renk, opacity: pressed ? 0.7 : 1 }]}
            // Karta tıklanınca o üyenin detay sayfasını id ile açıyoruz.
            onPress={() => router.push({ pathname: '/uye/[id]', params: { id: uye.id } })}
        >
            <View style={stil.bilgi}>
                <Text style={stil.ad}>{uye.ad}</Text>
                <Text style={stil.alt}>
                    {PAKET_ADI[uye.paket]} • Bitiş: {tarihGoster(uye.bitis)}
                </Text>
            </View>
            {/* Üyelik bittiyse "Bitti", bitmediyse kalan gün sayısını yazıyoruz. */}
            <Text style={[stil.gun, { color: renk }]}>
                {gun < 0 ? 'Bitti' : `${gun} gün`}
            </Text>
        </Pressable>
    );
}

// Stiller temaya göre oluşuyor.
const stilOlustur = (r: Renkler) =>
    StyleSheet.create({
        kart: {
            flexDirection: 'row', // Bilgiler solda, kalan gün sağda.
            alignItems: 'center',
            backgroundColor: r.kart,
            padding: 16,
            marginBottom: 10,
            borderRadius: 12,
            borderLeftWidth: 6,
        },
        bilgi: { flex: 1 },
        ad: { fontSize: 16, fontWeight: '600', color: r.yazi },
        alt: { fontSize: 13, color: r.soluk, marginTop: 4 },
        gun: { fontSize: 15, fontWeight: '700' },
    });