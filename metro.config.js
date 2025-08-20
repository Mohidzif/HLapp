// metro.config.js - FIXED VERSION
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Better web compatibility
config.resolver.alias = {
  '@react-native-async-storage/async-storage': '@react-native-async-storage/async-storage/lib/umd/AsyncStorage.js',
};

// Ensure all platforms are supported
config.resolver.platforms = ['native', 'web', 'ios', 'android'];

// Add web-specific configuration
config.resolver.sourceExts = [...config.resolver.sourceExts, 'web.js', 'web.ts', 'web.tsx'];

module.exports = config;