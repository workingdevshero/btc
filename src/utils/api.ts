import { WalletBalanceData } from '../types';

/**
 * Fetch Bitcoin price data from mempool.space
 * Returns USD price per BTC, or null when the service has no price right now
 */
export const fetchBitcoinPrice = async (): Promise<number | null> => {
  try {
    const response = await fetch('https://mempool.space/api/v1/prices');
    if (!response.ok) {
      throw new Error('Failed to fetch Bitcoin price');
    }

    const data = await response.json();
    // mempool.space sends -1 until it has a price
    return data.USD > 0 ? data.USD : null;
  } catch (error) {
    console.error('Error fetching Bitcoin price:', error);
    throw error;
  }
};

/**
 * Fetch wallet balance from mempool.space
 * @param address Bitcoin address to check
 */
export const fetchWalletBalance = async (address: string): Promise<number> => {
  try {
    const response = await fetch(`https://mempool.space/api/address/${address}`);
    if (!response.ok) {
      throw new Error('Failed to fetch wallet balance');
    }

    const data = await response.json();
    const funded = data.chain_stats.funded_txo_sum || 0;
    const spent = data.chain_stats.spent_txo_sum || 0;
    return funded - spent;
  } catch (error) {
    console.error('Error fetching wallet balance:', error);
    throw error;
  }
};

// Price cache - stores price and timestamp
let priceCache: { price: number; timestamp: number } | null = null;
const PRICE_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

/**
 * Get cached Bitcoin price or fetch new one if cache is expired
 */
export const getCachedBitcoinPrice = async (): Promise<number | null> => {
  const now = Date.now();

  // Return cached price if it's still valid
  if (priceCache && (now - priceCache.timestamp) < PRICE_CACHE_DURATION) {
    return priceCache.price;
  }

  return refreshPriceCache();
};

/**
 * Force refresh the price cache
 */
export const refreshPriceCache = async (): Promise<number | null> => {
  const price = await fetchBitcoinPrice();
  priceCache = price === null ? null : { price, timestamp: Date.now() };
  return price;
};

/**
 * Get complete wallet balance data including BTC and USD values
 * @param address Bitcoin address to check
 */
export const getWalletBalanceData = async (address: string): Promise<WalletBalanceData> => {
  try {
    const [balanceInSatoshis, usdPrice] = await Promise.all([
      fetchWalletBalance(address),
      getCachedBitcoinPrice(),
    ]);

    const btcBalance = balanceInSatoshis / 100000000; // Convert satoshis to BTC
    const usdBalance = usdPrice === null ? null : btcBalance * usdPrice;

    return {
      balance: balanceInSatoshis,
      btcBalance,
      usdBalance,
      usdPrice,
    };
  } catch (error) {
    console.error('Error getting wallet balance data:', error);
    throw error;
  }
};
