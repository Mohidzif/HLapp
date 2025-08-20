// app/auth/callback.tsx - FIXED VERSION
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { supabase } from '../../lib/supabase';

export default function AuthCallback() {
  const [message, setMessage] = useState('Confirming your email...');

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Handle web platform with proper safety checks
        if (Platform.OS === 'web') {
          // Check if we're actually in a browser environment
          if (typeof window === 'undefined') {
            setMessage('Not in browser environment. Redirecting...');
            setTimeout(() => router.replace('/login'), 2000);
            return;
          }

          const urlParams = new URLSearchParams(window.location.search);
          const tokenHash = urlParams.get('token_hash');
          const type = urlParams.get('type');
          const accessToken = urlParams.get('access_token');
          const refreshToken = urlParams.get('refresh_token');

          console.log('Web URL params:', { tokenHash, type, accessToken, refreshToken });

          // Handle token hash verification (email confirmation)
          if (tokenHash && type) {
            setMessage('Verifying your email...');
            
            try {
              const { data, error } = await supabase.auth.verifyOtp({
                token_hash: tokenHash,
                type: type as any
              });

              if (error) {
                console.error('Verification error:', error);
                setMessage('Email verification failed. Redirecting to login...');
                setTimeout(() => router.replace('/login'), 3000);
                return;
              }

              if (data.user) {
                setMessage('Email confirmed! Redirecting to app...');
                setTimeout(() => router.replace('/Homepage'), 2000);
                return;
              }
            } catch (verifyError) {
              console.error('Verify OTP error:', verifyError);
              setMessage('Verification failed. Redirecting to login...');
              setTimeout(() => router.replace('/login'), 3000);
              return;
            }
          }

          // Handle direct session tokens
          if (accessToken && refreshToken) {
            setMessage('Setting up your session...');
            
            try {
              const { data, error } = await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken
              });

              if (error) {
                console.error('Session error:', error);
                setMessage('Failed to set up session. Redirecting to login...');
                setTimeout(() => router.replace('/login'), 3000);
                return;
              }

              if (data.user) {
                setMessage('Session established! Redirecting to app...');
                setTimeout(() => router.replace('/Homepage'), 2000);
                return;
              }
            } catch (sessionError) {
              console.error('Set session error:', sessionError);
              setMessage('Session setup failed. Redirecting to login...');
              setTimeout(() => router.replace('/login'), 3000);
              return;
            }
          }

          // If no tokens found, redirect to login
          setMessage('No authentication data found. Redirecting to login...');
          setTimeout(() => router.replace('/login'), 3000);

        } else {
          // Handle mobile platform
          setMessage('Processing authentication...');
          
          try {
            const { data: { session }, error } = await supabase.auth.getSession();
            
            if (error) {
              console.error('Auth error:', error);
              setMessage('Authentication failed. Redirecting to login...');
              setTimeout(() => router.replace('/login'), 3000);
              return;
            }

            if (session) {
              setMessage('Success! Taking you to the app...');
              setTimeout(() => router.replace('/Homepage'), 2000);
            } else {
              setMessage('No active session found. Redirecting to login...');
              setTimeout(() => router.replace('/login'), 3000);
            }
          } catch (mobileError) {
            console.error('Mobile auth error:', mobileError);
            setMessage('Authentication failed. Redirecting to login...');
            setTimeout(() => router.replace('/login'), 3000);
          }
        }
      } catch (error) {
        console.error('Auth callback error:', error);
        setMessage('Something went wrong. Redirecting to login...');
        setTimeout(() => router.replace('/login'), 3000);
      }
    };

    handleAuthCallback();
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#C14458" />
      <Text style={styles.message}>{message}</Text>
      {Platform.OS === 'web' && (
        <Text style={styles.instructions}>
          Processing your email confirmation...
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF8F4',
    padding: 24,
  },
  message: {
    marginTop: 20,
    fontSize: 16,
    textAlign: 'center',
    color: '#C14458',
    fontWeight: 'bold',
  },
  instructions: {
    marginTop: 20,
    fontSize: 14,
    textAlign: 'center',
    color: '#7F5539',
  },
});