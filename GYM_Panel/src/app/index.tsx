import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, StyleSheet, Text, TextInput, View } from 'react-native';
import Buton from '../components/Buton';
import { Renkler } from '../constants/renk';
import { yoneticiDogrula } from '../db/yoneticiRepo';
import { useStil, useTema } from '../tema/TemaContext';
import { oturumAc } from '../utils/oturum';

// Uygulama açılınca ilk gelen ekran: yönetici girişi
export default function YoneticiGirisi() {
    const stil = useStil(stilOlustur);
    const { renk } = useTema();

    // Kutulardaki değerler ve giriş kontrol edilirken buton yazısını değiştirmek için bekliyor durumu
    const [kullaniciAdi, setKullaniciAdi] = useState('');
    const [sifre, setSifre] = useState('');
    const [bekliyor, setBekliyor] = useState(false);

    // async: şifre özeti hesaplanırken await ile sonuç beklenir
    const girisYap = async () => {
        const ad = kullaniciAdi.trim(); // Baştaki/sondaki boşlukları sil
        if (!ad || !sifre) return Alert.alert('Eksik bilgi', 'Kullanıcı adı ve şifre girin.');

        // Girilen şifrenin SHA-256 özeti, veritabanındaki özetle karşılaştırılır
        setBekliyor(true);
        const dogru = await yoneticiDogrula(ad, sifre);
        setBekliyor(false);

        if (!dogru) return Alert.alert('Giriş başarısız', 'Kullanıcı adı veya şifre hatalı.');
        oturumAc(ad); // Giriş yapan yöneticiyi hatırla (şifre değiştirmede kullanılır)
        setSifre('');
        // replace: giriş ekranını yığından kaldırır, geri tuşuyla buraya dönülemez
        router.replace('/uyeler');
    };

    return (
        // KeyboardAvoidingView: klavye açılınca kutuların klavyenin altında kalmasını engeller
        <KeyboardAvoidingView style={stil.ekran} behavior="padding">
            <View style={stil.kart}>
                <Text style={stil.baslik}>Spor Salonu{'\n'}Üyelik Yönetim Paneli</Text>
                <Text style={stil.altBaslik}>Yönetici Girişi</Text>

                <Text style={stil.etiket}>Kullanıcı Adı</Text>
                <TextInput
                    style={stil.input}
                    value={kullaniciAdi}
                    onChangeText={setKullaniciAdi} // Her harf yazıldığında state güncellenir
                    autoCapitalize="none" // İlk harfi otomatik büyütme
                    autoCorrect={false}
                    placeholder="admin"
                    placeholderTextColor={renk.soluk}
                />

                <Text style={stil.etiket}>Şifre</Text>
                <TextInput
                    style={stil.input}
                    value={sifre}
                    onChangeText={setSifre}
                    secureTextEntry // Şifreyi nokta olarak gizler
                    placeholder="••••••"
                    placeholderTextColor={renk.soluk}
                    onSubmitEditing={girisYap} // Klavyedeki Enter'a basınca da giriş yapar
                />

                {/* Kontrol sürerken buton yazısı değişir */}
                <Buton
                    baslik={bekliyor ? 'Kontrol ediliyor...' : 'Giriş Yap'}
                    renk={renk.mavi}
                    onPress={girisYap}
                    style={stil.buton}
                />

                <Text style={stil.ipucu}>Varsayılan hesap: admin / 123</Text>
            </View>
        </KeyboardAvoidingView>
    );
}

// Stiller temanın renklerine göre oluşturulur
const stilOlustur = (r: Renkler) =>
    StyleSheet.create({
        ekran: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: r.baslik }, // Kartı dikeyde ortalar
        kart: { backgroundColor: r.kart, borderRadius: 16, padding: 24 },
        baslik: { fontSize: 22, fontWeight: '800', color: r.yazi, textAlign: 'center' },
        altBaslik: { fontSize: 15, color: r.soluk, textAlign: 'center', marginTop: 6, marginBottom: 12 },
        etiket: { fontSize: 14, color: r.soluk, marginTop: 12, marginBottom: 6 },
        input: { backgroundColor: r.arkaPlan, padding: 12, borderRadius: 12, color: r.yazi, fontSize: 16 },
        buton: { marginTop: 24 },
        ipucu: { fontSize: 12, color: r.soluk, textAlign: 'center', marginTop: 16 },
    });