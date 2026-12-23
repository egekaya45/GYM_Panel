import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { initDB } from '../db/database';
import { seedDB } from '../db/seed';
import { TemaSaglayici, useTema } from '../tema/TemaContext';

// Uygulama açılınca bir kez çalışır: tabloları oluşturur, boşsa örnek verileri ekler.
initDB();
seedDB();

// Uygulamadaki tüm ekranlar ve ortak başlık ayarları
function Ekranlar() {
    const { renk } = useTema(); // Aktif temanın renkleri

    return (
        <>
            <StatusBar style="light" />
            {/* Stack: ekranlar üst üste açılır, geri tuşuyla öncekine dönülür */}
            <Stack
                screenOptions={{
                    headerStyle: { backgroundColor: renk.baslik },
                    headerTintColor: renk.beyaz,
                    headerTitleStyle: { fontSize: 17 },
                    contentStyle: { backgroundColor: renk.arkaPlan },
                }}
            >
                {/* name = app klasöründeki dosya adı */}
                <Stack.Screen name="index" options={{ headerShown: false }} /> {/* Giriş ekranı */}
                <Stack.Screen name="uyeler" options={{ title: 'Spor Salonu Üyelik Yönetim Paneli' }} />
                <Stack.Screen name="uye-form" options={{ title: 'Yeni Üye' }} />
                <Stack.Screen name="uye/[id]" options={{ title: 'Üye Detayı' }} /> {/* Dinamik sayfa: /uye/5 */}
                <Stack.Screen name="ozet" options={{ title: 'Salon Özeti' }} />
                <Stack.Screen name="ayarlar" options={{ title: 'Ayarlar' }} />
            </Stack>
        </>
    );
}

// Kök bileşen: TemaSaglayici temayı tüm ekranlara dağıtır
export default function RootLayout() {
    return (
        <TemaSaglayici>
            <Ekranlar />
        </TemaSaglayici>
    );
}