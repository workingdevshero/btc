import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  Linking,
} from 'react-native';
import { SearchHistoryItem } from '../types';
import { validateBitcoinAddress } from '../utils/btcValidation';
import { SearchHistoryStorage } from '../utils/storage';

export const BTCSearchScreen: React.FC = () => {
  const [address, setAddress] = useState('');
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadSearchHistory();
  }, []);

  const loadSearchHistory = async () => {
    const history = await SearchHistoryStorage.getSearchHistory();
    setSearchHistory(history);
  };

  const handleSearch = async () => {
    if (!address.trim()) {
      Alert.alert('Error', 'Please enter a Bitcoin address');
      return;
    }

    const validation = validateBitcoinAddress(address.trim());
    if (!validation.isValid) {
      Alert.alert('Invalid Address', validation.error || 'Please enter a valid Bitcoin address');
      return;
    }

    setIsLoading(true);

    try {
      // Add to history
      await SearchHistoryStorage.addSearchHistoryItem(address.trim());

      // Open blockchain.com
      const blockchainUrl = `https://www.blockchain.com/explorer/addresses/BTC/${address.trim()}`;
      const supported = await Linking.canOpenURL(blockchainUrl);

      if (supported) {
        await Linking.openURL(blockchainUrl);
      } else {
        Alert.alert('Error', 'Unable to open blockchain explorer');
      }

      // Refresh history
      await loadSearchHistory();

      // Clear input
      setAddress('');
    } catch (error) {
      Alert.alert('Error', 'Failed to process search');
    } finally {
      setIsLoading(false);
    }
  };

  const handleHistoryItemPress = async (historyItem: SearchHistoryItem) => {
    setIsLoading(true);

    try {
      const blockchainUrl = `https://www.blockchain.com/explorer/addresses/BTC/${historyItem.address}`;
      const supported = await Linking.canOpenURL(blockchainUrl);

      if (supported) {
        await Linking.openURL(blockchainUrl);
      } else {
        Alert.alert('Error', 'Unable to open blockchain explorer');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open address');
    } finally {
      setIsLoading(false);
    }
  };

  const renderHistoryItem = ({ item }: { item: SearchHistoryItem }) => (
    <TouchableOpacity
      style={styles.historyItem}
      onPress={() => handleHistoryItemPress(item)}
      disabled={isLoading}
    >
      <Text style={styles.historyAddress} numberOfLines={1}>
        {item.address}
      </Text>
      <Text style={styles.historyTimestamp}>
        {new Date(item.timestamp).toLocaleDateString()}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Enter Bitcoin address"
          value={address}
          onChangeText={setAddress}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!isLoading}
        />
        <TouchableOpacity
          style={[styles.searchButton, isLoading && styles.searchButtonDisabled]}
          onPress={handleSearch}
          disabled={isLoading}
        >
          <Text style={styles.searchButtonText}>
            {isLoading ? '...' : '🔍'}
          </Text>
        </TouchableOpacity>
      </View>

      {searchHistory.length > 0 && (
        <View style={styles.historyContainer}>
          <Text style={styles.historyTitle}>Recent Searches</Text>
          <FlatList
            data={searchHistory}
            keyExtractor={(item) => item.id}
            renderItem={renderHistoryItem}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  textInput: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    backgroundColor: 'white',
    fontSize: 16,
  },
  searchButton: {
    width: 50,
    height: 50,
    backgroundColor: '#f7931a',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  searchButtonDisabled: {
    backgroundColor: '#ccc',
  },
  searchButtonText: {
    fontSize: 20,
    color: 'white',
  },
  historyContainer: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  historyItem: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  historyAddress: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: '#333',
    marginBottom: 5,
  },
  historyTimestamp: {
    fontSize: 12,
    color: '#666',
  },
});
