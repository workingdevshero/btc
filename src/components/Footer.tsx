import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GAP_ABOVE_HOME_INDICATOR = 6;
const MIN_BOTTOM_PADDING = 16; // for phones without a home indicator

interface FooterProps {
  label: string;
  linkText: string;
  url: string;
}

/**
 * The credit at the bottom of a screen. It keeps clear of the home indicator
 * itself, so its parent has to reach the bottom edge of the screen.
 */
export const Footer: React.FC<FooterProps> = ({ label, linkText, url }) => {
  const insets = useSafeAreaInsets();
  const paddingBottom = Math.max(
    insets.bottom + GAP_ABOVE_HOME_INDICATOR,
    MIN_BOTTOM_PADDING,
  );

  return (
    <View style={[styles.footer, { paddingBottom }]}>
      <Text style={styles.text}>
        {label}{' '}
        <Text style={styles.link} onPress={() => Linking.openURL(url)}>
          {linkText}
        </Text>
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    marginTop: 'auto',
    paddingTop: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  text: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  link: {
    color: '#f7931a',
    textDecorationLine: 'underline',
  },
});
