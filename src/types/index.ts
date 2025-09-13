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
  usdBalance: number; // Balance in USD
}
