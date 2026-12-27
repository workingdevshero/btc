/**
 * Finds the address in the text of a QR code, which is either the address alone
 * or a payment link such as `bitcoin:ADDRESS?amount=0.1&label=Rent`.
 *
 * React Native's URL class can't do this: it only reads paths of http links.
 */
export function readAddressFromQRCode(text: string): string | null {
  const match = text
    .trim()
    .match(/^(?:bitcoin:(?:\/\/)?)?([a-z0-9]+)(?:\?.*)?$/i);
  if (!match) {
    return null;
  }

  // Some wallets write bc1 addresses in capitals to get a simpler QR code. They
  // mean the same in lowercase, but in addresses that start with 1 or 3 the
  // case matters.
  const address = match[1];
  return /^BC1[A-Z0-9]+$/.test(address) ? address.toLowerCase() : address;
}
