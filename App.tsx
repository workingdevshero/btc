/**
 * BTC Balance Checker App
 * Check Bitcoin addresses on blockchain.com
 *
 * @format
 */

import { StatusBar, StyleSheet, Text, Image, Animated, AppState } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import BootSplash from 'react-native-bootsplash';
import { useEffect, useState } from 'react';
import { BTCSearchScreen } from './src/components/BTCSearchScreen';
import { refreshPriceCache } from './src/utils/api';

function App() {
  const [showCustomSplash, setShowCustomSplash] = useState(true);
  const [fadeAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    const init = async () => {
      // Hide the native splash immediately
      await BootSplash.hide({ fade: false });

      // Fetch initial Bitcoin price
      try {
        await refreshPriceCache();
        console.log('Initial Bitcoin price cached');
      } catch (error) {
        console.error('Failed to fetch initial Bitcoin price:', error);
      }

      // Show our custom splash for 2 seconds, then fade out
      setTimeout(() => {
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }).start(() => {
          setShowCustomSplash(false);
        });
      }, 2000);
    };

    init();
  }, [fadeAnim]);

  // Refresh price cache when app becomes active
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        // App has come to the foreground, refresh price cache
        refreshPriceCache().catch(error => {
          console.error('Failed to refresh Bitcoin price on app resume:', error);
        });
      }
    });

    return () => {
      subscription?.remove();
    };
  }, []);

  if (showCustomSplash) {
    return (
      <Animated.View style={[styles.splashContainer, { opacity: fadeAnim }]}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <Image 
          source={require('./assets/bootsplash/logo.png')} 
          style={styles.splashLogo}
          resizeMode="contain"
        />
        <Text style={styles.splashText}>BTC Checker</Text>
      </Animated.View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.container}>
        <BTCSearchScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  splashContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashLogo: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
  splashText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
  },
});

export default App;
