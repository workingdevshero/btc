import React, { useEffect, useRef, useState } from 'react';
import { Image, Keyboard, StyleSheet, Text, View } from 'react-native';

// Larger system text sizes are followed up to this factor. Beyond it the text
// would no longer fit under the search box on the smallest iPhones.
const MAX_FONT_SCALE = 2;

/**
 * Fills the space under the search box while there is no search history.
 */
export const EmptyState: React.FC = () => {
  const container = useRef<View>(null);
  const [keyboardOverlap, setKeyboardOverlap] = useState(0);

  // Keep the picture and text in the part of the screen the keyboard leaves free.
  // Android resizes the window itself and doesn't send the "will" events.
  useEffect(() => {
    const willShow = Keyboard.addListener('keyboardWillShow', event => {
      container.current?.measureInWindow((_x, y, _width, height) => {
        Keyboard.scheduleLayoutAnimation(event);
        setKeyboardOverlap(
          Math.max(0, y + height - event.endCoordinates.screenY),
        );
      });
    });
    const willHide = Keyboard.addListener('keyboardWillHide', event => {
      Keyboard.scheduleLayoutAnimation(event);
      setKeyboardOverlap(0);
    });

    return () => {
      willShow.remove();
      willHide.remove();
    };
  }, []);

  return (
    <View
      ref={container}
      style={[styles.container, { paddingBottom: keyboardOverlap }]}
    >
      <Image
        source={require('../../assets/empty-state/hero.png')}
        style={styles.picture}
        resizeMode="contain"
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      <Text
        style={styles.title}
        accessibilityRole="header"
        maxFontSizeMultiplier={MAX_FONT_SCALE}
      >
        No wallets yet
      </Text>
      <Text style={styles.hint} maxFontSizeMultiplier={MAX_FONT_SCALE}>
        Paste an address or scan a QR code to see its balance.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  // The picture gives up its height first when space is short.
  picture: {
    width: 180,
    height: 180,
    flexShrink: 1,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6e594e',
    textAlign: 'center',
    marginBottom: 6,
  },
  hint: {
    fontSize: 16,
    lineHeight: 22,
    color: '#836a5d',
    textAlign: 'center',
    maxWidth: 300,
  },
});
