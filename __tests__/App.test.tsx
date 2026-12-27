/**
 * @format
 */

import React from 'react';
import { Keyboard, Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../App';
import { BTCSearchScreen } from '../src/components/BTCSearchScreen';

beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  globalThis.fetch = jest.fn(async () => ({
    ok: true,
    json: async () => ({ USD: 100000 }),
  })) as unknown as typeof fetch;
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

async function renderApp() {
  let app!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    app = ReactTestRenderer.create(<App />);
  });
  return app;
}

async function finishSplash() {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(3000);
  });
}

test('shows the app name on the splash screen', async () => {
  const app = await renderApp();

  const texts = app.root
    .findAllByType(Text)
    .map(text => [text.props.children].flat().join(''));
  expect(new Set(texts)).toEqual(new Set(['WDH BTC']));

  await act(async () => app.unmount());
});

test('puts the keyboard away when a tap lands outside every control', async () => {
  const dismiss = jest.spyOn(Keyboard, 'dismiss');
  const app = await renderApp();
  await finishSplash();

  const [background] = app.root.findAll(
    node =>
      node.props.onPress && node.findAllByType(BTCSearchScreen).length === 1,
  );
  // A screen reader has to reach the controls inside, not one big button.
  expect(background.props.accessible).toBe(false);

  await act(async () => background.props.onPress());
  expect(dismiss).toHaveBeenCalledTimes(1);

  await act(async () => app.unmount());
});
