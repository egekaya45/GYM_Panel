import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import Bolum from '../components/Bolum';
import Buton from '../components/Buton';
import Secenekler from '../components/Secenekler';
import { Renkler, TemaAdi } from '../constants/renk';
import { sifreDegistir } from '../db/yoneticiRepo';
import { useStil, useTema } from '../tema/TemaContext';
import { aktifYoneticiAdi, cikisYap } from '../utils/oturum';

// Tema seçim butonları
const TEMA_SECENEKLERI: { deger: TemaAdi; baslik: string }[] = [
    { deger: 'acik', baslik: '☀️ Aydınlık' },
    { deger: 'koyu', baslik: '🌙 Karanlık' },
];

const MIN_SIFRE = 3; // Yeni şifre en az 3 karakter olmalı

export default function Ayarlar() {
    const stil = useStil(stilOlustur);
    const { tema, temaDegistir, renk } = useTema(); // Aktif tema ve temayı değiştiren fonksiyon
    const yonetici = aktifYoneticiAdi(); // Giriş yapan yöneticinin kullanıcı adı

    // Şifre kutularındaki değerler
    const [mevcutSifre, setMevcutSifre] = useState('');
    const [yeniSifre, setYeniSifre] = useState('');
    const [yeniSifreTekrar, setYeniSifreTekrar] = useState('');

    // async: şifre özeti (hash) hesaplanırken await ile sonucun gelmesi beklenir
    const sifreyiGuncelle = async () => {
        // Kontroller: biri başarısız olursa uyarı gösterip fonksiyondan çıkar
        if (!yonetici) return Alert.alert('Oturum bulunamadı', 'Lütfen çıkış yapıp tekrar giriş yapın.');
        if (!mevcutSifre || !yeniSifre) return Alert.alert('Eksik bilgi', 'Tüm alanları doldurun.');
        if (yeniSifre.length < MIN_SIFRE) return Alert.alert('Hata', `Yeni şifre en az ${MIN_SIFRE} karakter olmalı.`);
        if (yeniSifre !== yeniSifreTekrar) return Alert.alert('Hata', 'Yeni şifreler birbiriyle eşleşmiyor.');

        // Mevcut şifre doğruysa yeni şifrenin SHA-256 özeti veritabanına kaydedilir
        const basarili = await sifreDegistir(yonetici, mevcutSifre, yeniSifre);
        if (!basarili) return Alert.alert('Hata', 'Mevcut şifre yanlış.');

        // Başarılıysa kutuları temizle
        setMevcutSifre('');
        setYeniSifre('');
        setYeniSifreTekrar('');
        Alert.alert('Başarılı', 'Şifreniz güncellendi.');
    };

    // Üç şifre kutusu aynı olduğu için tekrar etmemek adına tek fonksiyonla oluşturuyoruz
    const sifreKutusu = (deger: string, degistir: (t: string) => void, yerTutucu: string) => (
        <TextInput
            style={stil.input}
            value={deger}
            onChangeText={degistir}
            secureTextEntry // Yazılanı nokta olarak gizler
            placeholder={yerTutucu}
            placeholderTextColor={renk.soluk}
        />
    );

    return (
        <ScrollView style={stil.ekran} contentContainerStyle={stil.icerik} keyboardShouldPersistTaps="handled">
            {/* Tema seçimi: seçim veritabanındaki ayarlar tablosuna kaydedilir */}
            <Bolum baslik="Görünüm">
                <Secenekler secenekler={TEMA_SECENEKLERI} secili={tema} onSec={temaDegistir} />
            </Bolum>

            <Bolum baslik="Şifre Değiştir">
                {sifreKutusu(mevcutSifre, setMevcutSifre, 'Mevcut şifre')}
                {sifreKutusu(yeniSifre, setYeniSifre, 'Yeni şifre')}
                {sifreKutusu(yeniSifreTekrar, setYeniSifreTekrar, 'Yeni şifre (tekrar)')}
                <Buton baslik="Şifreyi Güncelle" renk={renk.mavi} onPress={sifreyiGuncelle} style={stil.buton} />
            </Bolum>

            <Bolum baslik="Hesap">
                {/* ?? : yönetici boşsa "-" yazar */}
                <Text style={stil.bilgi}>Giriş yapan yönetici: {yonetici ?? '-'}</Text>
                <Buton baslik="Çıkış Yap" renk={renk.kirmizi} onPress={cikisYap} style={stil.buton} />
            </Bolum>
        </ScrollView>
    );
}

// Stiller temanın renklerine göre oluşturulur
const stilOlustur = (r: Renkler) =>
    StyleSheet.create({
        ekran: { flex: 1, backgroundColor: r.arkaPlan },
        icerik: { padding: 16, paddingBottom: 40 },
        input: {
            backgroundColor: r.arkaPlan,
            padding: 12,
            borderRadius: 12,
            color: r.yazi,
            fontSize: 16,
            marginBottom: 8,
        },
        bilgi: { fontSize: 15, color: r.soluk },
        buton: { marginTop: 8 },
    });