export interface SearchHistoryItem {
  id: string;
  address: string;
  timestamp: number;
}

export interface BitcoinAddressValidationResult {
  isValid: boolean;
  error?: string;
}

export interface BitcoinPriceData {
  USD: {
    last: number;
    buy: number;
    sell: number;
    symbol: string;
  };
}

export interface WalletBalanceData {
  balance: number; // Balance in satoshis
  btcBalance: number; // Balance in BTC
  usdBalance: number | null; // Balance in USD, or null without a price
  usdPrice: number | null; // USD per BTC, or null when the service has no price
}
