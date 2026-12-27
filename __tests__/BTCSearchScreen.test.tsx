/**
 * @format
 */

import React from 'react';
import {
  Alert,
  FlatList,
  Image,
  Keyboard,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { BalanceModal } from '../src/components/BalanceModal';
import { BTCSearchScreen } from '../src/components/BTCSearchScreen';
import { EmptyState } from '../src/components/EmptyState';
import { refreshPriceCache } from '../src/utils/api';

const GENESIS_ADDRESS = '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa';
const HISTORY_KEY = '@search_history';

let screen: ReactTestRenderer.ReactTestRenderer;
let dismiss: jest.SpyInstance;

async function renderScreen() {
  await act(async () => {
    screen = ReactTestRenderer.create(<BTCSearchScreen />);
  });
}

async function saveHistory(...addresses: string[]) {
  const items = addresses.map((address, i) => ({
    id: String(i),
    address,
    timestamp: 1,
  }));
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(items));
}

const isEmptyStateShown = () =>
  screen.root.findAllByType(EmptyState).length === 1;

const buttonWithIcon = (name: string) =>
  screen.root
    .findAllByType(TouchableOpacity)
    .find(
      button => button.findAll(node => node.props.name === name).length > 0,
    )!;

function mockLookups({ price = 100000, satoshis = 200000000 } = {}) {
  globalThis.fetch = jest.fn(async (url: string) => ({
    ok: true,
    json: async () =>
      url.endsWith('/prices')
        ? { USD: price }
        : {
            chain_stats: {
              funded_txo_sum: satoshis + 50000000,
              spent_txo_sum: 50000000,
            },
          },
  })) as unknown as typeof fetch;
}

async function scan(value: string) {
  await act(async () => buttonWithIcon('qr-code').props.onPress());
  const [camera] = screen.root.findAll(
    node => (node.type as unknown) === 'Camera',
  );
  await act(async () => camera.props.codeScanner.onCodeScanned([{ value }]));
}

beforeEach(async () => {
  await AsyncStorage.clear();
  dismiss = jest.spyOn(Keyboard, 'dismiss');
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  mockLookups();
});

afterEach(async () => {
  await act(async () => screen.unmount());
  jest.restoreAllMocks();
});

describe('empty state', () => {
  test('tells people what to do when there is no history', async () => {
    await renderScreen();

    const texts = screen.root
      .findByType(EmptyState)
      .findAllByType(Text)
      .map(text => text.props.children);
    expect(texts).toEqual([
      'No wallets yet',
      'Paste an address or scan a QR code to see its balance.',
    ]);
  });

  test('hides the picture from screen readers', async () => {
    await renderScreen();

    expect(
      screen.root.findByType(EmptyState).findByType(Image).props,
    ).toMatchObject({
      accessible: false,
      accessibilityElementsHidden: true,
      importantForAccessibility: 'no',
    });
  });

  test('stays away until the history has been read', async () => {
    let finishReading!: (saved: string | null) => void;
    jest.spyOn(AsyncStorage, 'getItem').mockReturnValueOnce(
      new Promise(resolve => {
        finishReading = resolve;
      }),
    );

    await renderScreen();
    expect(isEmptyStateShown()).toBe(false);

    await act(async () => finishReading(null));
    expect(isEmptyStateShown()).toBe(true);
  });

  test('gives way to the history, and comes back when the last item is deleted', async () => {
    await saveHistory(GENESIS_ADDRESS);
    await renderScreen();
    expect(isEmptyStateShown()).toBe(false);

    await act(async () => buttonWithIcon('delete').props.onPress());
    expect(isEmptyStateShown()).toBe(true);
  });

  test('keeps clear of the keyboard', async () => {
    const listeners: Record<string, (event: unknown) => void> = {};
    jest.spyOn(Keyboard, 'addListener').mockImplementation(((
      name: string,
      listener: any,
    ) => {
      listeners[name] = listener;
      return { remove: jest.fn() };
    }) as any);
    jest
      .spyOn(Keyboard, 'scheduleLayoutAnimation')
      .mockImplementation(() => {});

    await renderScreen();
    const container = screen.root.findByType(EmptyState).findAllByType(View)[0];
    const bottomPadding = () => container.props.style[1].paddingBottom;
    // From 110 to 610 points down the window
    container.instance.measureInWindow = (
      callback: (...frame: number[]) => void,
    ) => callback(20, 110, 335, 500);
    expect(bottomPadding()).toBe(0);

    await act(async () =>
      listeners.keyboardWillShow({ endCoordinates: { screenY: 407 } }),
    );
    expect(bottomPadding()).toBe(203);

    await act(async () => listeners.keyboardWillHide({}));
    expect(bottomPadding()).toBe(0);
  });
});

describe('with the keyboard open', () => {
  test('the history list lets the first tap through', async () => {
    await saveHistory(GENESIS_ADDRESS);
    await renderScreen();

    expect(
      screen.root.findByType(FlatList).props.keyboardShouldPersistTaps,
    ).toBe('handled');
  });

  test('dragging the history list puts the keyboard away', async () => {
    await saveHistory(GENESIS_ADDRESS);
    await renderScreen();

    await act(async () =>
      screen.root.findByType(FlatList).props.onScrollBeginDrag(),
    );

    expect(dismiss).toHaveBeenCalledTimes(1);
  });

  test('a history item puts the keyboard away and looks up its balance', async () => {
    await saveHistory(GENESIS_ADDRESS);
    await renderScreen();

    const item = screen.root
      .findByType(FlatList)
      .findAllByType(TouchableOpacity)[0];
    await act(async () => item.props.onPress());

    expect(dismiss).toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledWith(
      `https://mempool.space/api/address/${GENESIS_ADDRESS}`,
    );
  });

  test('the delete button puts the keyboard away and deletes the item', async () => {
    await saveHistory(
      GENESIS_ADDRESS,
      'bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq',
    );
    await renderScreen();

    await act(async () => buttonWithIcon('delete').props.onPress());

    expect(dismiss).toHaveBeenCalled();
    expect(await AsyncStorage.getItem(HISTORY_KEY)).not.toContain(
      GENESIS_ADDRESS,
    );
  });

  test('the search button puts the keyboard away and looks up the address', async () => {
    await renderScreen();

    await act(async () =>
      screen.root.findByType(TextInput).props.onChangeText(GENESIS_ADDRESS),
    );
    await act(async () => buttonWithIcon('search').props.onPress());

    expect(dismiss).toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledWith(
      `https://mempool.space/api/address/${GENESIS_ADDRESS}`,
    );
  });

  test('the search button refuses an invalid address without sending it anywhere', async () => {
    await renderScreen();

    await act(async () =>
      screen.root.findByType(TextInput).props.onChangeText('not an address'),
    );
    await act(async () => buttonWithIcon('search').props.onPress());

    expect(Alert.alert).toHaveBeenCalledWith(
      'Invalid Address',
      'Invalid Bitcoin address format',
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  test('the QR button puts the keyboard away and opens the scanner', async () => {
    await renderScreen();

    await act(async () => buttonWithIcon('qr-code').props.onPress());

    expect(dismiss).toHaveBeenCalled();
    expect(
      screen.root.findAll(node => (node.type as unknown) === 'Camera'),
    ).toHaveLength(1);
  });
});

describe('scanning a QR code', () => {
  test('looks up the address in a payment link', async () => {
    await renderScreen();

    await scan(`bitcoin:${GENESIS_ADDRESS}?amount=0.1&label=Rent`);

    expect(Alert.alert).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledWith(
      `https://mempool.space/api/address/${GENESIS_ADDRESS}`,
    );
  });

  test('refuses a code without an address, and sends it nowhere', async () => {
    await renderScreen();

    await scan('https://example.com');

    expect(Alert.alert).toHaveBeenCalledWith(
      'Error',
      'Please enter a Bitcoin address',
    );
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe('the balance', () => {
  async function balanceTexts() {
    await refreshPriceCache();
    await saveHistory(GENESIS_ADDRESS);
    await renderScreen();
    const item = screen.root
      .findByType(FlatList)
      .findAllByType(TouchableOpacity)[0];
    await act(async () => item.props.onPress());
    return screen.root
      .findByType(BalanceModal)
      .findAllByType(Text)
      .map(text => [text.props.children].flat().join(''));
  }

  test('shows the value in dollars and the rate', async () => {
    const texts = await balanceTexts();

    expect(texts).toContain('2.00000000 BTC');
    expect(texts).toContain('$200,000.00');
    expect(texts).toContain('$100,000.00');
  });

  test('shows the rate for an empty wallet too', async () => {
    mockLookups({ satoshis: 0 });

    const texts = await balanceTexts();

    expect(texts).toContain('0.00000000 BTC');
    expect(texts).toContain('$0.00');
    expect(texts).toContain('$100,000.00');
  });

  test('leaves out the dollars when there is no price', async () => {
    mockLookups({ price: -1 });

    const texts = await balanceTexts();

    expect(texts).toContain('2.00000000 BTC');
    expect(texts).not.toContain('USD Value');
    expect(texts).not.toContain('BTC/USD Rate');
  });
});
