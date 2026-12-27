import React, { useRef } from 'react';
import { Image, StatusBar, StyleSheet, Text, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';

const PICTURE_COUNT = 2;
const LOGO_SIZE = 270; // the hero is 230 wide, the rest is room for its shadow
const NAME_TOP = 128; // below the middle of the screen

// React Native can't outline text, so the halo is the name drawn all the way
// around itself.
const HALO_WIDTH = 6;
const HALO_COPIES = 36;
const HALO_POSITIONS = Array.from({ length: HALO_COPIES }, (_, i) => {
  const angle = (i / HALO_COPIES) * 2 * Math.PI;
  const right = HALO_WIDTH * Math.cos(angle);
  const down = HALO_WIDTH * Math.sin(angle);
  return { left: right, right: -right, marginTop: NAME_TOP + down };
});

/**
 * The in-app half of the splash. On iOS the launch screen (BootSplash.storyboard)
 * shows the same pictures and name in the same places, so change both together.
 * It can't show the halo, which fades in here.
 */
export const SplashScreen: React.FC = () => {
  const loadedPictures = useRef(0);

  // Uncovering this before both pictures are there would show as a flash.
  const handlePictureLoadEnd = () => {
    loadedPictures.current += 1;
    if (loadedPictures.current === PICTURE_COUNT) {
      BootSplash.hide({ fade: true });
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />
      <Image
        source={require('../../assets/splash/burst.jpg')}
        style={styles.burst}
        resizeMode="cover"
        fadeDuration={0}
        onLoadEnd={handlePictureLoadEnd}
      />
      <Image
        source={require('../../assets/splash/logo.png')}
        style={styles.logo}
        fadeDuration={0}
        onLoadEnd={handlePictureLoadEnd}
      />
      <View
        style={StyleSheet.absoluteFill}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {HALO_POSITIONS.map((position, i) => (
          <Text
            key={i}
            style={[styles.name, styles.halo, position]}
            allowFontScaling={false}
          >
            WDH BTC
          </Text>
        ))}
      </View>
      {/* Drawn at one size, like a logo, because the launch screen can't follow
          the text size setting. */}
      <Text style={styles.name} allowFontScaling={false}>
        WDH BTC
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  burst: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  logo: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    marginTop: -LOGO_SIZE / 2,
    marginLeft: -LOGO_SIZE / 2,
  },
  name: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    marginTop: NAME_TOP,
    fontSize: 34,
    fontWeight: '800',
    color: '#4a1230',
    textAlign: 'center',
  },
  halo: {
    color: '#ffdc9a',
  },
});
