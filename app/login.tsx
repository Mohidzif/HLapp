import Checkbox from 'expo-checkbox';
import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { supabase } from '../lib/supabase';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [agreed, setAgreed] = useState(false);
  const lockoutTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isEmailValid = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleLogin = async () => {
    if (!agreed) {
      Alert.alert('Agreement Required', 'You must agree to the Privacy Policy and Terms of Service before logging in.');
      return;
    }

    if (loginAttempts >= 5) {
      Alert.alert('Too Many Attempts', 'Please wait 1 minute before trying again.');
      return;
    }

    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!isEmailValid(email.trim())) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) {
        setLoginAttempts(prev => {
          const newAttempts = prev + 1;
          if (newAttempts >= 5) {
            if (lockoutTimer.current) clearTimeout(lockoutTimer.current);
            lockoutTimer.current = setTimeout(() => setLoginAttempts(0), 60 * 1000);
          }
          return newAttempts;
        });
        Alert.alert('Login Failed', 'Invalid login details.');
      } else if (data.user && data.session) {
        setLoginAttempts(0);
        router.replace('/Homepage');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert('Reset Password', 'Please enter your email address first');
      return;
    }
    if (!isEmailValid(email.trim())) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: 'exp://192.168.1.215:8081/--/reset-password',
      });
      if (error) {
        Alert.alert('Error', 'Unable to send password reset email.');
      } else {
        Alert.alert('Success', 'Password reset email sent! Check your inbox.');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>LOG IN</Text>

        <Text style={styles.label}>USERNAME OR EMAIL</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          placeholderTextColor="#7F5539"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={styles.label}>PASSWORD</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your password"
          placeholderTextColor="#7F5539"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity onPress={handleForgotPassword}>
          <Text style={styles.forgot}>Forgot your password?</Text>
        </TouchableOpacity>

        {/* Checkbox Section */}
        <View style={styles.checkboxContainer}>
          <Checkbox
            value={agreed}
            onValueChange={setAgreed}
            color={agreed ? '#C14458' : undefined}
          />
          <Text style={styles.checkboxLabel}>
            I agree to the{' '}
            <Text style={styles.link} onPress={() => Linking.openURL('https://halallovegame.wordpress.com/privacy-policy/')}>
              Privacy Policy
            </Text>{' '}
            and{' '}
            <Text style={styles.link} onPress={() => Linking.openURL('https://halallovegame.wordpress.com/terms-of-service/')}>
              Terms of Service
            </Text>.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.loginButton, loading && styles.disabledButton]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.loginText}>{loading ? 'LOGGING IN...' : 'LOG IN'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.signupLink} onPress={() => router.push('/signup')}>
          <Text style={styles.signupLinkText}>Don't have an account? Sign Up</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8F4' },
  scrollContent: { padding: 24, paddingTop: 60 },
  title: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 30 },
  label: { fontSize: 14, color: '#C14458', fontWeight: 'bold', marginBottom: 8, marginTop: 16 },
  input: {
    backgroundColor: '#FDC47F',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#000',
  },
  forgot: { textAlign: 'center', color: '#C14458', marginTop: 12, marginBottom: 20, fontSize: 12 },
  checkboxContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  checkboxLabel: { marginLeft: 8, flex: 1, fontSize: 12, color: '#000' },
  link: { color: '#C14458', textDecorationLine: 'underline' },
  loginButton: {
    backgroundColor: '#C14458',
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 20,
  },
  disabledButton: { opacity: 0.6 },
  loginText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  signupLink: { alignSelf: 'center' },
  signupLinkText: { color: '#C14458', fontSize: 14 },
});
