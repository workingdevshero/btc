export interface SearchHistoryItem {
  id: string;
  address: string;
  timestamp: number;
}

export interface BitcoinAddressValidationResult {
  isValid: boolean;
  error?: string;
}
