// ===================== İMPORTLAR =====================
// expo-router: sayfalar arası geçiş (router), sayfaya her dönüldüğünde çalışan kod (useFocusEffect)
// ve adres çubuğundaki parametreyi okuma (useLocalSearchParams) için kullanılır.
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
// useState: ekranda değişen verileri tutar. useCallback: fonksiyonu her render'da yeniden oluşturmamak için.
import { useCallback, useState } from 'react';
// React Native'in hazır arayüz bileşenleri.
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
// Kendi yazdığımız, tekrar kullanılabilir bileşenler.
import Bolum, { Satir } from '../../components/Bolum';
import Buton from '../../components/Buton';
// Tema renklerinin tipi (aydınlık / karanlık mod).
import { Renkler } from '../../constants/renk';
// Veritabanı fonksiyonları: giriş ve ödeme kayıtları.
import { addGiris, bugunGirisYaptiMi, getGirisler, getOdemeler } from '../../db/kayitRepo';
// Veritabanı fonksiyonları: üye bilgileri.
import { deleteUye, getUye, uyelikUzat } from '../../db/uyeRepo';
// Temaya göre stil ve renk almak için kendi yazdığımız hook'lar.
import { useStil, useTema } from '../../tema/TemaContext';
// TypeScript tipleri ve paket sabitleri (paket adı, fiyatı).
import { Giris, Odeme, PAKET_ADI, PAKET_FIYAT, Uye } from '../../types';
// Para ve telefonu ekranda güzel göstermek için yardımcı fonksiyonlar.
import { paraGoster, telefonFormatla } from '../../utils/format';
// Tarih hesaplamaları: kalan gün, durum rengi, tarih formatı.
import { DURUM_RENGI, durumu, kalanGun, tarihGoster } from '../../utils/tarih';

// ===================== ÜYE DETAY EKRANI =====================
// Dosya adı [id].tsx olduğu için bu bir "dinamik sayfa": /uye/3 adresine gidilince id = 3 olur.
export default function UyeDetay() {
    // Temaya göre oluşturulmuş stiller (tema değişince otomatik güncellenir).
    const stil = useStil(stilOlustur);
    // Aktif temanın renkleri. "renk" adını aşağıda başka bir şey için kullandığımız için "tema" diye yeniden adlandırdık.
    const { renk: tema } = useTema();

    // Adresteki id parametresini okuyoruz. Adresten gelen değer metin olduğu için Number() ile sayıya çeviriyoruz.
    const { id } = useLocalSearchParams<{ id: string }>();
    const uyeId = Number(id);

    // ----- STATE (ekranda değişebilen veriler) -----
    // Üye bilgisi. Başta null, veritabanından okununca dolacak.
    const [uye, setUye] = useState<Uye | null>(null);
    // Üyenin ödeme geçmişi listesi.
    const [odemeler, setOdemeler] = useState<Odeme[]>([]);
    // Üyenin salona giriş kayıtları listesi.
    const [girisler, setGirisler] = useState<Giris[]>([]);

    // Veritabanından bu üyenin bilgilerini, ödemelerini ve girişlerini tekrar okuyup state'e yazar.
    // State değişince React ekranı otomatik olarak yeniden çizer.
    const yenile = useCallback(() => {
        setUye(getUye(uyeId));
        setOdemeler(getOdemeler(uyeId));
        setGirisler(getGirisler(uyeId));
    }, [uyeId]);

    // Ekran her açıldığında ya da bu ekrana geri dönüldüğünde (örneğin Düzenle'den sonra) verileri yeniler.
    useFocusEffect(yenile);

    // Üye henüz yüklenmediyse ya da silindiyse ekrana hiçbir şey çizme.
    if (!uye) return null;

    // ----- HESAPLAMALAR -----
    // Üyeliğin bitmesine kaç gün kaldığı (bittiyse eksi sayı).
    const gun = kalanGun(uye.bitis);
    // Kalan güne göre renk: yeşil = aktif, turuncu = 7 gün içinde bitecek, kırmızı = bitmiş.
    const renk = DURUM_RENGI[durumu(gun)];
    // reduce ile tüm ödemelerin tutarlarını topluyoruz: t = ara toplam, o = her bir ödeme.
    const toplamOdeme = odemeler.reduce((t, o) => t + o.tutar, 0);

    // ----- BUTON FONKSİYONLARI (arrow function) -----

    /** Üyenin salona gelişini (check-in) kaydeder. Bitmiş üyelikte ve aynı gün ikinci kez izin vermez. */
    const salonGirisi = () => {
        // Üyelik bittiyse uyarı göster ve fonksiyondan çık (return).
        if (gun < 0) return Alert.alert('Üyelik bitmiş', 'Giriş için önce üyeliği uzatın.');
        // Üye bugün zaten giriş yaptıysa ikinci kez kaydetme.
        if (bugunGirisYaptiMi(uyeId)) return Alert.alert('Bilgi', `${uye.ad} bugün zaten giriş yaptı.`);
        // Engel yoksa girisler tablosuna yeni kayıt ekle (INSERT) ve ekranı yenile.
        addGiris(uyeId);
        yenile();
    };

    // Üyeliği bir paket süresi kadar uzatır. Önce onay penceresi açılır.
    const uzat = () =>
        Alert.alert(
            'Üyeliği uzat',
            // Template literal (`...${}...`) ile metnin içine değişken yerleştiriyoruz.
            `${PAKET_ADI[uye.paket]} paket eklenecek. Tahsil edilecek: ${paraGoster(PAKET_FIYAT[uye.paket])}`,
            [
                // "Vazgeç" pencereyi kapatır, hiçbir şey yapmaz.
                { text: 'Vazgeç', style: 'cancel' },
                // "Uzat" bitiş tarihini günceller (UPDATE), ödeme kaydı ekler (INSERT) ve ekranı yeniler.
                { text: 'Uzat', onPress: () => { uyelikUzat(uye); yenile(); } },
            ]
        );

    // Üyeyi siler. Yanlışlıkla silinmesin diye önce onay sorar.
    const sil = () =>
        Alert.alert('Üyeyi sil', `${uye.ad} ve tüm kayıtları silinsin mi?`, [
            { text: 'Vazgeç', style: 'cancel' },
            // Üye silinince ON DELETE CASCADE sayesinde ödeme ve giriş kayıtları da otomatik silinir.
            // router.back() ile bir önceki ekrana (üye listesine) dönülür.
            { text: 'Sil', style: 'destructive', onPress: () => { deleteUye(uyeId); router.back(); } },
        ]);

    // ===================== EKRAN TASARIMI (JSX) =====================
    return (
        // ScrollView: içerik ekrana sığmazsa aşağı kaydırılabilir.
        <ScrollView style={stil.ekran} contentContainerStyle={stil.icerik}>
            {/* --- Üye bilgi kartı. Sol kenar çizgisinin rengi üyelik durumunu gösterir. --- */}
            <View style={[stil.kart, { borderLeftColor: renk }]}>
                <Text style={stil.ad}>{uye.ad}</Text>
                <Text style={stil.bilgi}>Telefon: {telefonFormatla(uye.telefon)}</Text>
                <Text style={stil.bilgi}>Paket: {PAKET_ADI[uye.paket]} ({paraGoster(PAKET_FIYAT[uye.paket])})</Text>
                <Text style={stil.bilgi}>Kayıt: {tarihGoster(uye.baslangic)}</Text>
                <Text style={stil.bilgi}>Bitiş: {tarihGoster(uye.bitis)}</Text>
                {/* Ternary operatör (koşul ? A : B): gün eksiyse "bitti", değilse "kaldı" yazar. */}
                <Text style={[stil.kalan, { color: renk }]}>
                    {gun < 0 ? `Üyelik ${-gun} gün önce bitti` : `${gun} gün kaldı`}
                </Text>
            </View>

            {/* --- Butonlar. onPress: butona basılınca çalışacak fonksiyonu belirtir. --- */}
            <View style={stil.butonlar}>
                <Buton baslik="Salon Girişi" renk={tema.mavi} onPress={salonGirisi} style={stil.buton} />
                <Buton baslik="Üyeliği Uzat" renk={tema.yesil} onPress={uzat} style={stil.buton} />
            </View>
            <View style={stil.butonlar}>
                {/* Düzenle: aynı formu id parametresiyle açar, form da düzenleme moduna geçer. */}
                <Buton
                    baslik="Düzenle"
                    renk={tema.vurgu}
                    onPress={() => router.push({ pathname: '/uye-form', params: { id: uyeId } })}
                    style={stil.buton}
                />
                <Buton baslik="Sil" renk={tema.kirmizi} onPress={sil} style={stil.buton} />
            </View>

            {/* --- Son 5 salon girişi. map() ile listedeki her kayıt için bir satır çizilir. --- */}
            {/* key: React'in hangi satırın hangi kayıt olduğunu takip etmesi için benzersiz değer. */}
            <Bolum baslik={`Son Salon Girişleri (toplam ${girisler.length})`} bos={girisler.length === 0}>
                {girisler.slice(0, 5).map((g) => (
                    <Satir key={g.id} sol={tarihGoster(g.tarih)} />
                ))}
            </Bolum>

            {/* --- Ödeme geçmişi: tarih solda, tutar sağda. --- */}
            <Bolum baslik={`Ödemeler (toplam ${paraGoster(toplamOdeme)})`} bos={odemeler.length === 0}>
                {odemeler.map((o) => (
                    <Satir key={o.id} sol={tarihGoster(o.tarih)} sag={paraGoster(o.tutar)} />
                ))}
            </Bolum>
        </ScrollView>
    );
}

// ===================== STİLLER =====================
// Stiller sabit değil, temanın renklerine (r) göre oluşturuluyor.
// Böylece aydınlık / karanlık mod değişince tüm renkler otomatik güncelleniyor.
const stilOlustur = (r: Renkler) =>
    StyleSheet.create({
        ekran: { flex: 1, backgroundColor: r.arkaPlan },            // flex: 1 → ekranın tamamını kapla
        icerik: { padding: 16, paddingBottom: 32 },
        kart: { backgroundColor: r.kart, padding: 16, borderRadius: 12, marginBottom: 12, borderLeftWidth: 6 },
        ad: { fontSize: 22, fontWeight: '700', color: r.yazi, marginBottom: 8 },
        bilgi: { fontSize: 15, color: r.soluk, marginTop: 4 },
        kalan: { fontSize: 18, fontWeight: '700', marginTop: 12 },
        butonlar: { flexDirection: 'row', gap: 8, marginBottom: 8 }, // flexDirection: 'row' → butonlar yan yana
        buton: { flex: 1 },                                          // butonlar alanı eşit paylaşır
    });