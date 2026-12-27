/**
 * @format
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

const read = file => readFileSync(path.join(__dirname, '..', file), 'utf8');
const matches = (text, pattern) => [...text.matchAll(pattern)].map(m => m[1]);

const iosProject = read('ios/btc-checker.xcodeproj/project.pbxproj');
const androidBuild = read('android/app/build.gradle');

test('the home screen name is WDH BTC on both platforms', () => {
  expect(read('ios/btc-checker/Info.plist')).toMatch(
    /<key>CFBundleDisplayName<\/key>\s*<string>WDH BTC<\/string>/,
  );
  expect(read('android/app/src/main/res/values/strings.xml')).toContain(
    '<string name="app_name">WDH BTC</string>',
  );
});

test('package.json, iOS and Android have the same version', () => {
  const { version } = JSON.parse(read('package.json'));

  expect(matches(iosProject, /MARKETING_VERSION = (.+);/g)).toEqual([
    version,
    version,
  ]);
  expect(matches(androidBuild, /versionName "(.+)"/g)).toEqual([version]);
});

test('iOS and Android have the same build number', () => {
  const [androidBuildNumber] = matches(androidBuild, /versionCode (\d+)/g);

  expect(matches(iosProject, /CURRENT_PROJECT_VERSION = (\d+);/g)).toEqual([
    androidBuildNumber,
    androidBuildNumber,
  ]);
});
