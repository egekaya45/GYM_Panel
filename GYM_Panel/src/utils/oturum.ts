import { router } from 'expo-router';
import { Alert } from 'react-native';

// Giriş yapan yöneticinin kullanıcı adını bellekte tutuyoruz. Başta kimse giriş yapmadığı için null.
// Uygulama kapanınca bu bilgi silinir, bu yüzden her açılışta tekrar giriş yapmak gerekir.
let aktifYonetici: string | null = null;

// Giriş başarılı olunca çağrılıyor ve yöneticinin adını kaydediyor.
export const oturumAc = (kullaniciAdi: string) => {
    aktifYonetici = kullaniciAdi;
};

// Giriş yapan yöneticinin adını döndürüyor. Ayarlar ekranında şifre değiştirirken kullanıyoruz.
export const aktifYoneticiAdi = () => aktifYonetici;

// Çıkış yapma fonksiyonu. Yanlışlıkla basılmasın diye önce onay soruyoruz.
// Hem ana ekrandan hem ayarlardan kullanıldığı için ortak bir dosyaya koyduk.
export const cikisYap = () =>
    Alert.alert('Çıkış yap', 'Oturumu kapatmak istediğinize emin misiniz?', [
        { text: 'Vazgeç', style: 'cancel' },
        {
            text: 'Çıkış Yap',
            style: 'destructive',
            onPress: () => {
                aktifYonetici = null; // Oturumu kapatıyoruz.
                // Açık olan tüm ekranları kapatıp giriş ekranına dönüyoruz.
                // replace kullandığımız için geri tuşuyla panele dönülemiyor.
                if (router.canDismiss()) router.dismissAll();
                router.replace('/');
            },
        },
    ]);