/**
 * WDH BTC
 * Look up the balance of a Bitcoin address with mempool.space
 *
 * @format
 */

import {
  StatusBar,
  StyleSheet,
  Animated,
  AppState,
  Keyboard,
  Pressable,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { BTCSearchScreen } from './src/components/BTCSearchScreen';
import { SplashScreen } from './src/components/SplashScreen';
import { refreshPriceCache } from './src/utils/api';

const BACKGROUND_COLOR = '#f5f5f5';

function App() {
  const [showCustomSplash, setShowCustomSplash] = useState(true);
  const [fadeAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    const init = async () => {
      // Fetch initial Bitcoin price
      try {
        await refreshPriceCache();
        console.log('Initial Bitcoin price cached');
      } catch (error) {
        console.error('Failed to fetch initial Bitcoin price:', error);
      }

      // Show the splash for 2 seconds, then fade out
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
      // Without the outer view, the fade would show the system's white or black
      <View style={styles.container}>
        <Animated.View style={[styles.splash, { opacity: fadeAnim }]}>
          <SplashScreen />
        </Animated.View>
      </View>
    );
  }

  return (
    <SafeAreaProvider style={styles.container}>
      <StatusBar barStyle="dark-content" />
      {/* A tap that no button or input takes puts the keyboard away. This wraps
          the safe area so that the strip above the input counts too. */}
      <Pressable
        style={styles.container}
        onPress={() => Keyboard.dismiss()}
        accessible={false}
      >
        <SafeAreaView
          style={styles.container}
          edges={['top', 'left', 'right']}
        >
          <BTCSearchScreen />
        </SafeAreaView>
      </Pressable>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND_COLOR,
  },
  splash: {
    flex: 1,
  },
});

export default App;
