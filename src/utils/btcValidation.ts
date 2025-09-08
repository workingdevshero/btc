import { validate } from 'bitcoin-address-validation';
import { BitcoinAddressValidationResult } from '../types';

export function validateBitcoinAddress(address: string): BitcoinAddressValidationResult {
  try {
    const result = validate(address);

    if (result) {
      return { isValid: true };
    } else {
      return { isValid: false, error: 'Invalid Bitcoin address format' };
    }
  } catch (error) {
    return { isValid: false, error: 'Invalid Bitcoin address format' };
  }
}

export function isValidBitcoinAddress(address: string): boolean {
  return validateBitcoinAddress(address).isValid;
}
