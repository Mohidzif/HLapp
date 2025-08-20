import { useRouter } from 'expo-router'; // ✅ Import useRouter
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter(); // ✅ Initialize the router

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      {/* Centered Logo */}
      <View style={styles.logoContainer}>
        <Image
          source={require('@/assets/images/logo.png.png')} // ✅ Replace with your actual logo path
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Bottom Buttons */}
      <View style={styles.bottomButtons}>
        <TouchableOpacity
          style={styles.signupButton}
          onPress={() => router.push('/signup')} // 👉 Optional: wire up signup too
        >
          <Text style={styles.buttonText}>SIGN UP</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => router.push('/login')}
        >
          <Text style={styles.buttonText}>LOG IN</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8F4',
    justifyContent: 'space-between',
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    height: 200,
    width: 200,
  },
  bottomButtons: {
    width: '100%',
  },
  signupButton: {
    backgroundColor: '#F5A25D',
    paddingVertical: 18,
    alignItems: 'center',
  },
  loginButton: {
    backgroundColor: '#CF4D5F',
    paddingVertical: 18,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 1,
  },
});
