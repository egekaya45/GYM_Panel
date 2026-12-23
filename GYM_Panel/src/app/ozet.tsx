import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Bolum, { Satir } from '../components/Bolum';
import IstatistikKutu from '../components/IstatistikKutu';
import { Renkler } from '../constants/renk';
import { getOzet, getPaketDagilimi, getSonGirisler, getYaklasanlar } from '../db/istatistikRepo';
import { useStil, useTema } from '../tema/TemaContext';
import { PAKET_ADI, PAKETLER } from '../types';
import { paraGoster } from '../utils/format';
import { kalanGun, tarihGoster } from '../utils/tarih';

// Satıra tıklanınca o üyenin detay sayfasını açar
const detayaGit = (id: number) => router.push({ pathname: '/uye/[id]', params: { id } });

// Özet ekranındaki tüm verileri veritabanından tek seferde çeker (COUNT, SUM, JOIN, GROUP BY sorguları)
const verileriGetir = () => ({
    ozet: getOzet(),
    paketler: getPaketDagilimi(),
    yaklasanlar: getYaklasanlar(),
    sonGirisler: getSonGirisler(),
});

export default function SalonOzeti() {
    const stil = useStil(stilOlustur);
    const { renk } = useTema();

    const [veri, setVeri] = useState(verileriGetir);

    // Ekrana her dönüldüğünde verileri yenile (örn. üye ekleyip geri gelince)
    useFocusEffect(
        useCallback(() => {
            setVeri(verileriGetir());
        }, [])
    );

    // Destructuring: veri nesnesinin alanlarını ayrı değişkenlere açıyoruz
    const { ozet, paketler, yaklasanlar, sonGirisler } = veri;
    // Bir paketin kaç üyesi var? Hiç yoksa 0 döner
    const paketSayisi = (p: string) => paketler.find((x) => x.paket === p)?.sayi ?? 0;

    return (
        <ScrollView style={stil.ekran} contentContainerStyle={stil.icerik}>
            {/* İstatistik kutuları */}
            <View style={stil.satirKutu}>
                <IstatistikKutu deger={ozet.toplamUye} etiket="Toplam Üye" />
                <IstatistikKutu deger={ozet.aktifUye} etiket="Aktif" renk={renk.yesil} />
                <IstatistikKutu deger={ozet.bitmis} etiket="Bitmiş" renk={renk.kirmizi} />
            </View>
            <View style={stil.satirKutu}>
                <IstatistikKutu deger={paraGoster(ozet.buAyGelir)} etiket="Bu Ay Gelir" renk={renk.mavi} />
                <IstatistikKutu deger={ozet.bugunGiris} etiket="Bugün Giriş" renk={renk.turuncu} />
            </View>
            <View style={stil.satirKutu}>
                <IstatistikKutu deger={paraGoster(ozet.toplamGelir)} etiket="Toplam Gelir" renk={renk.yesil} />
            </View>

            {/* Paket dağılımı: her paketin üye oranı kadar dolan çubuk grafik */}
            <Bolum baslik="Paket Dağılımı" bos={ozet.toplamUye === 0}>
                {PAKETLER.map((p) => {
                    const sayi = paketSayisi(p);
                    const oran = ozet.toplamUye ? sayi / ozet.toplamUye : 0; // Sıfıra bölmeyi önler
                    return (
                        <View key={p} style={stil.paketSatir}>
                            <Text style={stil.paketAd}>{PAKET_ADI[p]}</Text>
                            <View style={stil.cubukArka}>
                                {/* Çubuğun genişliği yüzde olarak verilir: %50 üye → yarısı dolu */}
                                <View style={[stil.cubuk, { width: `${oran * 100}%` }]} />
                            </View>
                            <Text style={stil.paketSayi}>{sayi}</Text>
                        </View>
                    );
                })}
            </Bolum>

            {/* Üyeliği 7 gün içinde bitecek üyeler (yenileme hatırlatması için) */}
            <Bolum baslik="7 Gün İçinde Bitecekler" bos={yaklasanlar.length === 0} bosMesaj="Yaklaşan bitiş yok">
                {yaklasanlar.map((u) => (
                    <Satir
                        key={u.id}
                        sol={u.ad}
                        sag={kalanGun(u.bitis) === 0 ? 'Bugün' : `${kalanGun(u.bitis)} gün`}
                        onPress={() => detayaGit(u.id)}
                    />
                ))}
            </Bolum>

            {/* Son girişler: girisler ve uyeler tabloları JOIN ile birleştirilip üye adı gösterilir */}
            <Bolum baslik="Son Salon Girişleri" bos={sonGirisler.length === 0}>
                {sonGirisler.map((g) => (
                    <Satir key={g.id} sol={g.ad} sag={tarihGoster(g.tarih)} onPress={() => detayaGit(g.uye_id)} />
                ))}
            </Bolum>
        </ScrollView>
    );
}

// Stiller temanın renklerine göre oluşturulur
const stilOlustur = (r: Renkler) =>
    StyleSheet.create({
        ekran: { flex: 1, backgroundColor: r.arkaPlan },
        icerik: { padding: 16, paddingBottom: 32 },
        satirKutu: { flexDirection: 'row', gap: 8, marginBottom: 8 }, // Kutular yan yana
        paketSatir: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
        paketAd: { width: 70, color: r.yazi },
        cubukArka: { flex: 1, height: 12, backgroundColor: r.cizgi, borderRadius: 6, overflow: 'hidden' },
        cubuk: { height: '100%', backgroundColor: r.mavi, borderRadius: 6 },
        paketSayi: { width: 30, textAlign: 'right', color: r.yazi, fontWeight: '700' },
    });