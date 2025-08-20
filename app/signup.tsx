import Checkbox from 'expo-checkbox'; // uses Expo's built-in checkbox
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { supabase } from '../lib/supabase';

export default function SignupScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const handleSignup = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    if (!agreed) {
      Alert.alert('Agreement Required', 'Please agree to the Privacy Policy and Terms & Conditions before signing up.');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
      });

      if (error) {
        Alert.alert('Signup Error', error.message);
      } else if (data.user) {
        if (!data.user.email_confirmed_at) {
          Alert.alert(
            'Check your email! 📧',
            `We sent a confirmation link to ${email}.\n\nClick the link in your email to verify your account, then come back and log in.`,
            [
              {
                text: 'Got it!',
                onPress: () => {
                  setEmail('');
                  setPassword('');
                  router.replace('/login');
                },
              },
            ]
          );
        } else {
          Alert.alert(
            'Success! 🎉',
            'Account created successfully!',
            [
              {
                text: 'Continue',
                onPress: () => router.replace('/Homepage'),
              },
            ]
          );
        }
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
      console.error('Signup error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.innerContainer}>
        <Text style={styles.title}>SIGN UP</Text>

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
          placeholder="Enter your password (min 6 characters)"
          placeholderTextColor="#7F5539"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {/* Checkbox Agreement */}
        <View style={styles.checkboxContainer}>
          <Checkbox
            value={agreed}
            onValueChange={setAgreed}
            color={agreed ? '#C14458' : undefined}
          />
          <Text style={styles.checkboxText}>
            I agree to the{' '}
            <Text
              style={styles.linkText}
              onPress={() => Linking.openURL('https://halallovegame.wordpress.com/privacy-policy/')}
            >
              Privacy Policy
            </Text>{' '}
            and{' '}
            <Text
              style={styles.linkText}
              onPress={() => Linking.openURL('https://halallovegame.wordpress.com/terms-of-service/')}
            >
              Terms & Conditions
            </Text>
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.signupButton,
            (loading || !agreed) && styles.disabledButton,
          ]}
          onPress={handleSignup}
          disabled={loading || !agreed}
        >
          <Text style={styles.signupText}>
            {loading ? 'SIGNING UP...' : 'SIGN UP'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.loginLink}
          onPress={() => router.push('/login')}
        >
          <Text style={styles.loginLinkText}>
            Already have an account? Log In
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8F4',
  },
  innerContainer: {
    padding: 24,
    paddingTop: 80,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
  },
  label: {
    fontSize: 14,
    color: '#C14458',
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#FDC47F',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#000',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  checkboxText: {
    flex: 1,
    fontSize: 13,
    color: '#7F5539',
    marginLeft: 8,
  },
  linkText: {
    color: '#C14458',
    textDecorationLine: 'underline',
  },
  signupButton: {
    backgroundColor: '#C14458',
    alignSelf: 'center',
    marginTop: 15,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 20,
  },
  disabledButton: {
    opacity: 0.6,
  },
  signupText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  loginLink: {
    alignSelf: 'center',
  },
  loginLinkText: {
    color: '#C14458',
    fontSize: 14,
  },
});
