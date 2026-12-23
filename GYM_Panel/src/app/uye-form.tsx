import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Buton from '../components/Buton';
import Secenekler from '../components/Secenekler';
import { Renkler } from '../constants/renk';
import { addUye, getUye, telefonKayitliMi, updateUye } from '../db/uyeRepo';
import { useStil, useTema } from '../tema/TemaContext';
import { Paket, PAKET_ADI, PAKET_FIYAT, PAKETLER } from '../types';
import { paraGoster, telefonFormatla, telefonGecerli } from '../utils/format';
import { bitisHesapla, bugun, tarihGecerli, tarihGoster, tarihKaydet, tarihMaskele } from '../utils/tarih';

// Paket butonları: her paketin adı ve altında fiyatı
const PAKET_SECENEKLERI = PAKETLER.map((p) => ({ deger: p, baslik: PAKET_ADI[p], alt: paraGoster(PAKET_FIYAT[p]) }));

/** Hem yeni üye ekleme hem düzenleme için kullanılan form. id parametresi varsa düzenleme modudur. */
export default function UyeForm() {
    const stil = useStil(stilOlustur);
    const { renk } = useTema();

    // Adreste id varsa (Düzenle'den gelindiyse) o üyeyi veritabanından oku
    const { id } = useLocalSearchParams<{ id?: string }>();
    const mevcut = id ? getUye(Number(id)) : null;
    const duzenleme = mevcut !== null;

    // Düzenlemede üyenin bilgileri, yeni üyede varsayılan değerler (bugün, aylık)
    const ilkBaslangic = mevcut?.baslangic ?? bugun();
    const ilkPaket = mevcut?.paket ?? 'aylik';

    // Form alanlarının değerleri
    const [ad, setAd] = useState(mevcut?.ad ?? '');
    const [telefon, setTelefon] = useState(mevcut?.telefon ?? '');
    const [paket, setPaket] = useState<Paket>(ilkPaket);
    const [baslangic, setBaslangic] = useState(tarihGoster(ilkBaslangic));
    const [bitis, setBitis] = useState(tarihGoster(mevcut?.bitis ?? bitisHesapla(ilkBaslangic, ilkPaket)));

    /** Paket ya da başlangıç değişince bitiş tarihi otomatik hesaplanır; istenirse sonra elle değiştirilebilir. */
    const bitisiYenile = (yeniBaslangic: string, yeniPaket: Paket) => {
        if (tarihGecerli(yeniBaslangic)) {
            setBitis(tarihGoster(bitisHesapla(tarihKaydet(yeniBaslangic), yeniPaket)));
        }
    };

    // Paket seçilince bitiş tarihini yeniden hesapla
    const paketSec = (p: Paket) => {
        setPaket(p);
        bitisiYenile(baslangic, p);
    };

    // Başlangıç tarihi yazılırken otomatik nokta koy (16122026 → 16.12.2026) ve bitişi güncelle
    const baslangicDegisti = (metin: string) => {
        const maskeli = tarihMaskele(metin);
        setBaslangic(maskeli);
        bitisiYenile(maskeli, paket);
    };

    const kaydet = () => {
        // Doğrulamalar: biri hatalıysa uyarı gösterip kaydetmeden çık
        const temizAd = ad.trim();
        if (temizAd.length < 3) return Alert.alert('Hata', 'Ad soyad en az 3 karakter olmalı.');
        if (!telefonGecerli(telefon)) return Alert.alert('Hata', 'Telefon numarası 11 haneli olmalı.');
        if (telefonKayitliMi(telefon, mevcut?.id)) return Alert.alert('Hata', 'Bu telefon numarası başka bir üyede kayıtlı.');
        if (!tarihGecerli(baslangic)) return Alert.alert('Hata', 'Başlangıç tarihi geçersiz (GG.AA.YYYY).');
        if (!tarihGecerli(bitis)) return Alert.alert('Hata', 'Bitiş tarihi geçersiz (GG.AA.YYYY).');

        // Tarihler veritabanına YYYY-AA-GG biçiminde kaydedilir (sıralama ve karşılaştırma kolay olsun diye)
        const girdi = {
            ad: temizAd,
            telefon,
            paket,
            baslangic: tarihKaydet(baslangic),
            bitis: tarihKaydet(bitis),
        };
        if (girdi.bitis <= girdi.baslangic) return Alert.alert('Hata', 'Bitiş tarihi başlangıçtan sonra olmalı.');

        // Düzenlemede UPDATE, yeni üyede INSERT (ilk ödeme de otomatik kaydedilir)
        if (mevcut) {
            updateUye(mevcut.id, girdi);
        } else {
            addUye(girdi);
        }
        router.back(); // Önceki ekrana dön
    };

    return (
        // keyboardShouldPersistTaps: klavye açıkken butona basınca ilk dokunuşta da çalışsın
        <ScrollView style={stil.ekran} contentContainerStyle={stil.icerik} keyboardShouldPersistTaps="handled">
            {/* Başlığı moda göre değiştir */}
            <Stack.Screen options={{ title: duzenleme ? 'Üyeyi Düzenle' : 'Yeni Üye' }} />

            <Text style={stil.etiket}>Ad Soyad</Text>
            <TextInput
                style={stil.input}
                value={ad}
                onChangeText={setAd}
                placeholder="Ahmet Yılmaz"
                placeholderTextColor={renk.soluk}
            />

            <Text style={stil.etiket}>Telefon</Text>
            {/* Yazılan her harf formatlanır: sadece rakam, başta 0, 0545 545 65 32 düzeni */}
            <TextInput
                style={stil.input}
                value={telefon}
                onChangeText={(t) => setTelefon(telefonFormatla(t))}
                keyboardType="number-pad"
                placeholder="05xx xxx xx xx"
                placeholderTextColor={renk.soluk}
                maxLength={14}
            />

            <Text style={stil.etiket}>Paket</Text>
            <Secenekler secenekler={PAKET_SECENEKLERI} secili={paket} onSec={paketSec} />

            {/* Başlangıç ve bitiş tarihleri yan yana */}
            <View style={stil.satir}>
                <View style={stil.tarihKutu}>
                    <Text style={stil.etiket}>Başlangıç</Text>
                    <TextInput
                        style={stil.input}
                        value={baslangic}
                        onChangeText={baslangicDegisti}
                        keyboardType="number-pad"
                        placeholder="GG.AA.YYYY"
                        placeholderTextColor={renk.soluk}
                        maxLength={10}
                    />
                </View>
                <View style={stil.tarihKutu}>
                    <Text style={stil.etiket}>Bitiş</Text>
                    {/* Bitiş elle de değiştirilebilir (özel tarih) */}
                    <TextInput
                        style={stil.input}
                        value={bitis}
                        onChangeText={(t) => setBitis(tarihMaskele(t))}
                        keyboardType="number-pad"
                        placeholder="GG.AA.YYYY"
                        placeholderTextColor={renk.soluk}
                        maxLength={10}
                    />
                </View>
            </View>

            <Text style={stil.bilgi}>
                Bitiş tarihi pakete göre otomatik hesaplanır. Özel bir tarih için kutuyu elle değiştirebilirsiniz.
            </Text>

            <Buton baslik={duzenleme ? 'Güncelle' : 'Kaydet'} renk={renk.yesil} onPress={kaydet} style={stil.buton} />
        </ScrollView>
    );
}

// Stiller temanın renklerine göre oluşturulur
const stilOlustur = (r: Renkler) =>
    StyleSheet.create({
        ekran: { flex: 1, backgroundColor: r.arkaPlan },
        icerik: { padding: 16, paddingBottom: 40 },
        etiket: { fontSize: 14, color: r.soluk, marginTop: 12, marginBottom: 6 },
        input: { backgroundColor: r.kart, padding: 12, borderRadius: 12, color: r.yazi, fontSize: 16 },
        satir: { flexDirection: 'row', gap: 8 },
        tarihKutu: { flex: 1 }, // İki tarih kutusu alanı eşit paylaşır
        bilgi: { marginTop: 12, color: r.soluk, fontSize: 13 },
        buton: { marginTop: 24 },
    });