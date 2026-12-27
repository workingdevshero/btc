/**
 * @format
 */

import { readAddressFromQRCode } from '../src/utils/qrCode';

const LEGACY = '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa';
const SCRIPT = '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy';
const SEGWIT = 'bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq';

test.each([
  ['an address alone', LEGACY, LEGACY],
  ['a bitcoin: link', `bitcoin:${LEGACY}`, LEGACY],
  ['a bitcoin: link in capitals', `BITCOIN:${SCRIPT}`, SCRIPT],
  ['a link with slashes', `bitcoin://${SEGWIT}`, SEGWIT],
  [
    'a payment link',
    `bitcoin:${SEGWIT}?amount=0.015&label=Rent%20for%20May`,
    SEGWIT,
  ],
  [
    'a payment link in capitals',
    `BITCOIN:${SEGWIT.toUpperCase()}?AMOUNT=0.015&LABEL=RENT`,
    SEGWIT,
  ],
  ['a bc1 address in capitals', SEGWIT.toUpperCase(), SEGWIT],
  ['stray spaces and line breaks', ` bitcoin:${LEGACY}\n`, LEGACY],
])('reads the address from %s', (_, text, address) => {
  expect(readAddressFromQRCode(text)).toBe(address);
});

test.each([
  ['nothing', ''],
  ['a link without an address', 'bitcoin:?lightning=lnbc1'],
  ['a website', 'https://example.com/1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa'],
  ['another coin', 'ethereum:0x00000000219ab540356cBB839Cbe05303d7705Fa'],
])('finds no address in %s', (_, text) => {
  expect(readAddressFromQRCode(text)).toBeNull();
});
