/**
 * @format
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import React from 'react';
import { Image, StyleSheet, Text } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { SplashScreen } from '../src/components/SplashScreen';

const inRoot = file => path.join(__dirname, '..', file);
const read = file => readFileSync(inRoot(file), 'utf8');
const IMAGE_SETS = 'ios/btc-checker/Images.xcassets';
const storyboard = read('ios/btc-checker/BootSplash.storyboard');

let splash;

beforeEach(async () => {
  BootSplash.hide.mockClear();
  await act(async () => {
    splash = ReactTestRenderer.create(<SplashScreen />);
  });
});

afterEach(async () => {
  await act(async () => splash.unmount());
});

test('the native splash stays until both pictures of the app’s own splash are loaded', async () => {
  const [burst, logo] = splash.root.findAllByType(Image);

  await act(async () => burst.props.onLoadEnd());
  expect(BootSplash.hide).not.toHaveBeenCalled();

  await act(async () => logo.props.onLoadEnd());
  expect(BootSplash.hide).toHaveBeenCalledTimes(1);
});

test('screen readers read the name once', () => {
  const isHidden = node =>
    node !== null &&
    (node.props.accessibilityElementsHidden === true || isHidden(node.parent));

  const names = splash.root.findAllByType(Text);
  expect(names.filter(name => !isHidden(name))).toEqual([names.at(-1)]);
});

// A difference between the two halves shows as a jump at launch.
describe('the iOS launch screen and the app’s own splash', () => {
  test.each([
    ['burst.jpg', 'SplashBurst.imageset/burst.jpg'],
    ['logo.png', 'BootSplashLogo-65cb07.imageset/logo-65cb07.png'],
    ['logo@2x.png', 'BootSplashLogo-65cb07.imageset/logo-65cb07@2x.png'],
    ['logo@3x.png', 'BootSplashLogo-65cb07.imageset/logo-65cb07@3x.png'],
  ])('use the same %s', (appFile, launchFile) => {
    const inApp = readFileSync(inRoot(`assets/splash/${appFile}`));
    const inLaunchScreen = readFileSync(inRoot(`${IMAGE_SETS}/${launchFile}`));
    expect(inApp.equals(inLaunchScreen)).toBe(true);
  });

  test('show the same name in the same place', () => {
    const name = splash.root.findAllByType(Text).at(-1);
    const style = StyleSheet.flatten(name.props.style);

    expect(storyboard).toContain(`text="${name.props.children}"`);
    expect(storyboard).toContain(`pointSize="${style.fontSize}"`);
    expect(storyboard).toMatch(
      new RegExp(
        `firstItem="nAm-eL-aBl" firstAttribute="top" .*constant="${style.marginTop}"`,
      ),
    );
    // The launch screen can't follow the text size setting.
    expect(name.props.allowFontScaling).toBe(false);
  });
});

test('every launch screen has the same orange behind the pictures', () => {
  const orange = [0xf7, 0x93, 0x1a];
  const toByte = value => Math.round(Number(value) * 255);
  const { components } = JSON.parse(
    read(
      'ios/btc-checker/Colors.xcassets/BootSplashBackground-65cb07.colorset/Contents.json',
    ),
  ).colors[0].color;
  const [, ...namedColor] = storyboard.match(
    /<namedColor name="BootSplashBackground-65cb07">\s*<color red="(.+?)" green="(.+?)" blue="(.+?)"/,
  );

  expect(
    [components.red, components.green, components.blue].map(toByte),
  ).toEqual(orange);
  expect(namedColor.map(toByte)).toEqual(orange);
  expect(read('android/app/src/main/res/values/colors.xml')).toContain(
    '<color name="bootsplash_background">#f7931a</color>',
  );
});
