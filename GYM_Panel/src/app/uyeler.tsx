import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import Buton from '../components/Buton';
import IstatistikKutu from '../components/IstatistikKutu';
import UyeKart from '../components/UyeKart';
import { Renkler, SABIT_RENK } from '../constants/renk';
import { getUyeler } from '../db/uyeRepo';
import { useStil, useTema } from '../tema/TemaContext';
import { Filtre, Uye } from '../types';
import { cikisYap } from '../utils/oturum';
import { durumu, kalanGun } from '../utils/tarih';

// Üstteki filtre kutuları
const FILTRELER: { deger: Filtre; etiket: string; renk?: string }[] = [
    { deger: 'tumu', etiket: 'Tümü' },
    { deger: 'aktif', etiket: 'Aktif', renk: SABIT_RENK.yesil },
    { deger: 'yaklasan', etiket: 'Yaklaşan', renk: SABIT_RENK.turuncu },
    { deger: 'bitmis', etiket: 'Bitmiş', renk: SABIT_RENK.kirmizi },
];

// Üye, aranan kelimeyle isimden ya da telefondan eşleşiyor mu? (telefonda boşluklar yok sayılır)
const aramayaUyuyor = (uye: Uye, aranan: string) =>
    uye.ad.toLocaleLowerCase('tr').includes(aranan) ||
    uye.telefon.replace(/\s/g, '').includes(aranan.replace(/\s/g, ''));

// Ana panel: üye listesi
export default function UyeListesi() {
    const stil = useStil(stilOlustur);
    const { renk } = useTema();

    const [uyeler, setUyeler] = useState<Uye[]>([]);          // Veritabanından gelen tüm üyeler
    const [arama, setArama] = useState('');                    // Arama kutusundaki metin
    const [filtre, setFiltre] = useState<Filtre>('tumu');      // Seçili filtre

    // Ekrana her dönüldüğünde listeyi veritabanından yenile (ekleme/silme sonrası güncel olsun)
    useFocusEffect(
        useCallback(() => {
            setUyeler(getUyeler());
        }, [])
    );

    // Her üyenin durumunu (aktif / yaklaşan / bitmiş) kalan güne göre hesapla
    const durumlu = uyeler.map((u) => ({ uye: u, durum: durumu(kalanGun(u.bitis)) }));

    // Filtre kutularında yazacak sayılar
    const sayilar: Record<Filtre, number> = {
        tumu: uyeler.length,
        aktif: durumlu.filter((d) => d.durum !== 'bitmis').length, // Yaklaşanlar da aktif sayılır
        yaklasan: durumlu.filter((d) => d.durum === 'yaklasan').length,
        bitmis: durumlu.filter((d) => d.durum === 'bitmis').length,
    };

    // Üyenin durumu seçili filtreye uyuyor mu?
    const filtreUyuyor = (durum: Filtre) =>
        filtre === 'tumu' || filtre === durum || (filtre === 'aktif' && durum === 'yaklasan');

    // Ekranda gösterilecek liste: önce filtre, sonra arama uygulanır
    const aranan = arama.trim().toLocaleLowerCase('tr'); // Türkçe küçük harf (İ → i)
    const liste = durumlu
        .filter((d) => filtreUyuyor(d.durum))
        .filter((d) => aramayaUyuyor(d.uye, aranan))
        .map((d) => d.uye);

    return (
        <View style={stil.ekran}>
            <View style={stil.icerik}>
                {/* Filtre kutuları: tıklanınca filtre değişir, seçili olan çerçeveli görünür */}
                <View style={stil.filtreler}>
                    {FILTRELER.map((f) => (
                        <IstatistikKutu
                            key={f.deger}
                            deger={sayilar[f.deger]}
                            etiket={f.etiket}
                            renk={f.renk}
                            secili={filtre === f.deger}
                            onPress={() => setFiltre(f.deger)}
                        />
                    ))}
                </View>

                <TextInput
                    style={stil.arama}
                    placeholder="İsim veya telefon ara..."
                    placeholderTextColor={renk.soluk}
                    value={arama}
                    onChangeText={setArama} // Her harfte liste anında filtrelenir
                />

                {/* FlatList: sadece ekranda görünen kartları çizer, uzun listelerde ScrollView'dan performanslıdır */}
                <FlatList
                    data={liste}
                    keyExtractor={(u) => u.id.toString()} // Her kartın benzersiz anahtarı
                    renderItem={({ item }) => <UyeKart uye={item} />}
                    contentContainerStyle={{ paddingBottom: 16 }}
                    ListEmptyComponent={<Text style={stil.bos}>Üye bulunamadı</Text>} // Liste boşsa gösterilir
                />
            </View>

            {/* Alt menü: router.push yeni ekranı yığının üstüne açar */}
            <View style={stil.altMenu}>
                <Buton baslik="Ayarlar" renk={renk.vurgu} onPress={() => router.push('/ayarlar')} style={stil.menuButon} />
                <Buton baslik="Çıkış" renk={renk.kirmizi} onPress={cikisYap} style={stil.menuButon} />
                <Buton baslik="Özet" renk={renk.mavi} onPress={() => router.push('/ozet')} style={stil.menuButon} />
                <Buton baslik="+ Üye" renk={renk.yesil} onPress={() => router.push('/uye-form')} style={stil.menuButon} />
            </View>
        </View>
    );
}

// Stiller temanın renklerine göre oluşturulur
const stilOlustur = (r: Renkler) =>
    StyleSheet.create({
        ekran: { flex: 1, backgroundColor: r.arkaPlan },
        icerik: { flex: 1, padding: 16, paddingBottom: 0 }, // flex: 1 → menü hariç kalan alanı kaplar
        filtreler: { flexDirection: 'row', gap: 8, marginBottom: 12 },
        arama: {
            backgroundColor: r.kart,
            padding: 12,
            borderRadius: 12,
            marginBottom: 12,
            color: r.yazi,
        },
        bos: { textAlign: 'center', color: r.soluk, marginTop: 32 },
        altMenu: {
            flexDirection: 'row',
            gap: 8,
            padding: 12,
            paddingBottom: 20,
            backgroundColor: r.kart,
            borderTopWidth: StyleSheet.hairlineWidth,
            borderTopColor: r.cizgi,
        },
        menuButon: { flex: 1, paddingHorizontal: 4 }, // 4 buton alanı eşit paylaşır
    });