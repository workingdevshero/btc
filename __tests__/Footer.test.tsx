/**
 * @format
 */

import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../App';
import { BalanceModal } from '../src/components/BalanceModal';
import { BTCSearchScreen } from '../src/components/BTCSearchScreen';
import { Footer } from '../src/components/Footer';

let tree: ReactTestRenderer.ReactTestRenderer;

async function render(element: React.ReactElement, bottomInset = 0) {
  const metrics = {
    frame: { x: 0, y: 0, width: 402, height: 874 },
    insets: { top: 0, right: 0, bottom: bottomInset, left: 0 },
  };
  await act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={metrics}>{element}</SafeAreaProvider>,
    );
  });
}

const readText = (node: ReactTestRenderer.ReactTestInstance): string =>
  node.children
    .map(child => (typeof child === 'string' ? child : readText(child)))
    .join('');

const readFooters = () =>
  tree.root
    .findAllByType(Footer)
    .map(footer => readText(footer.findAllByType(Text)[0]));

beforeEach(() => AsyncStorage.clear());

afterEach(async () => {
  await act(async () => tree.unmount());
  jest.restoreAllMocks();
});

test.each([
  ['above the home indicator', 34, 40],
  ['near the edge on a phone without one', 0, 16],
])('sits %s', async (_, bottomInset, paddingBottom) => {
  await render(
    <Footer label="Made by" linkText="us" url="https://example.com" />,
    bottomInset,
  );

  const [footer] = tree.root.findByType(Footer).findAllByType(View);
  expect(StyleSheet.flatten(footer.props.style)).toMatchObject({
    paddingBottom,
  });
});

test('opens its link', async () => {
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await render(
    <Footer label="Made by" linkText="us" url="https://example.com" />,
  );

  const [, link] = tree.root.findAllByType(Text);
  await act(async () => link.props.onPress());

  expect(openURL).toHaveBeenCalledWith('https://example.com');
});

test('the main screen and the balance sheet both end with it', async () => {
  await render(<BTCSearchScreen />);
  expect(readFooters()).toEqual(["Powered by Working Dev's Hero LLC"]);
  await act(async () => tree.unmount());

  await render(
    <BalanceModal
      visible
      onClose={() => {}}
      balanceData={null}
      isLoading
      address=""
    />,
  );
  expect(readFooters()).toEqual(['Data provided by mempool.space']);
});

// Space added below the footer would lift it higher than the one on the sheet.
test('the main screen leaves the bottom edge to the footer', async () => {
  jest.useFakeTimers();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  globalThis.fetch = jest.fn(async () => ({
    ok: true,
    json: async () => ({ USD: 100000 }),
  })) as unknown as typeof fetch;
  await render(<App />);
  await act(async () => {
    await jest.advanceTimersByTimeAsync(3000);
  });
  jest.useRealTimers();

  const [safeArea] = tree.root.findAll(node => node.props.edges);
  expect(safeArea.props.edges).not.toContain('bottom');
  const [screen] = tree.root.findByType(BTCSearchScreen).findAllByType(View);
  expect(StyleSheet.flatten(screen.props.style)).toMatchObject({
    paddingBottom: 0,
  });
});
