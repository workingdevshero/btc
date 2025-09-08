import AsyncStorage from '@react-native-async-storage/async-storage';
import { SearchHistoryItem } from '../types';

const STORAGE_KEYS = {
  SEARCH_HISTORY: '@search_history',
};

export class SearchHistoryStorage {
  static async getSearchHistory(): Promise<SearchHistoryItem[]> {
    try {
      const history = await AsyncStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error('Error getting search history:', error);
      return [];
    }
  }

  static async addSearchHistoryItem(address: string): Promise<void> {
    try {
      const history = await this.getSearchHistory();

      // Check if address already exists, if so, move it to the top
      const existingIndex = history.findIndex(item => item.address === address);

      if (existingIndex !== -1) {
        // Remove existing item
        history.splice(existingIndex, 1);
      }

      // Add new item at the beginning
      const newItem: SearchHistoryItem = {
        id: Date.now().toString(),
        address,
        timestamp: Date.now(),
      };

      history.unshift(newItem);

      // Keep only the last 10 items
      const trimmedHistory = history.slice(0, 10);

      await AsyncStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(trimmedHistory));
    } catch (error) {
      console.error('Error adding search history item:', error);
    }
  }

  static async removeSearchHistoryItem(itemId: string): Promise<void> {
    try {
      const history = await this.getSearchHistory();
      const filteredHistory = history.filter(item => item.id !== itemId);
      await AsyncStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(filteredHistory));
    } catch (error) {
      console.error('Error removing search history item:', error);
    }
  }

  static async clearSearchHistory(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.SEARCH_HISTORY);
    } catch (error) {
      console.error('Error clearing search history:', error);
    }
  }
}
