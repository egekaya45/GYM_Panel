import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';

// Butonun dışarıdan aldığı değerler: yazısı, rengi, basılınca çalışacak fonksiyon ve isteğe bağlı ek stil.
type Props = {
  baslik: string;
  renk: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

// Uygulamadaki tüm butonlar bu bileşenden oluşuyor, sadece yazı ve rengi değişiyor.
export default function Buton({ baslik, renk, onPress, style }: Props) {
  return (
      <Pressable
          // Butona basılı tutulunca biraz şeffaflaşıyor, böylece kullanıcı bastığını anlıyor.
          style={({ pressed }) => [styles.buton, { backgroundColor: renk, opacity: pressed ? 0.8 : 1 }, style]}
          onPress={onPress}
      >
        <Text style={styles.yazi}>{baslik}</Text>
      </Pressable>
  );
}

// Buton yazısı her zaman beyaz olduğu için stilleri temaya bağlamadık.
const styles = StyleSheet.create({
  buton: { padding: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  yazi: { color: '#fff', fontSize: 15, fontWeight: '700' },
});