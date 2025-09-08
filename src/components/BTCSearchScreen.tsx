import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  Linking,
  Modal,
  Platform,
} from 'react-native';
import {
  Camera,
  useCameraPermission,
  useCameraDevice,
  useCodeScanner,
} from 'react-native-vision-camera';
import { SearchHistoryItem } from '../types';
import { validateBitcoinAddress } from '../utils/btcValidation';
import { SearchHistoryStorage } from '../utils/storage';

export const BTCSearchScreen: React.FC = () => {
  const [address, setAddress] = useState('');
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isQRScannerVisible, setIsQRScannerVisible] = useState(false);
  const [isProcessingQR, setIsProcessingQR] = useState(false);

  // Vision Camera hooks
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');

  const loadSearchHistory = useCallback(async () => {
    const history = await SearchHistoryStorage.getSearchHistory();
    setSearchHistory(history);
  }, []);

  useEffect(() => {
    loadSearchHistory();
  }, [loadSearchHistory]);

  const handleSearch = useCallback(async () => {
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
  }, [address, loadSearchHistory]);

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

  const parseBitcoinAddress = (qrData: string): string | null => {
    // Handle bitcoin:// protocol
    if (qrData.startsWith('bitcoin:')) {
      try {
        // Extract address from bitcoin:ADDRESS or bitcoin:ADDRESS?amount=X
        const url = new URL(qrData);
        const pathname = (url as any).pathname;
        return pathname?.substring(1) || null; // Remove leading slash
      } catch (error) {
        // If URL parsing fails, try to extract address directly
        const addressMatch = qrData.match(/bitcoin:([a-zA-Z0-9]+)/);
        return addressMatch ? addressMatch[1] : null;
      }
    }

    // Handle direct Bitcoin addresses
    return qrData.trim();
  };

  const handleQRCodeRead = useCallback((e: any) => {
    setIsQRScannerVisible(false);

    const qrData = e.data;
    const extractedAddress = parseBitcoinAddress(qrData);

    if (!extractedAddress) {
      Alert.alert('Error', 'Please enter a Bitcoin address');
      return;
    }

    // Validate the extracted address
    const validation = validateBitcoinAddress(extractedAddress);
    if (!validation.isValid) {
      Alert.alert('Error', 'Please enter a Bitcoin address');
      return;
    }

    // Set the address and automatically search
    setAddress(extractedAddress);
    
    // Trigger search automatically for valid Bitcoin address
    setTimeout(async () => {
      try {
        // Add to history
        await SearchHistoryStorage.addSearchHistoryItem(extractedAddress.trim());

        // Open blockchain.com
        const blockchainUrl = `https://www.blockchain.com/explorer/addresses/BTC/${extractedAddress.trim()}`;
        const supported = await Linking.canOpenURL(blockchainUrl);

        if (supported) {
          await Linking.openURL(blockchainUrl);
        } else {
          Alert.alert('Error', 'Unable to open blockchain explorer');
        }

        // Refresh history
        await loadSearchHistory();
      } catch (error) {
        Alert.alert('Error', 'Failed to process search');
      }
    }, 100); // Small delay to ensure state is updated
  }, [loadSearchHistory]);

  // Code scanner hook using built-in vision-camera scanner
  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: useCallback((codes) => {
      if (isProcessingQR) return; // Prevent multiple scans
      
      setIsProcessingQR(true);
      const qrData = codes[0]?.value;
      
      if (qrData) {
        handleQRCodeRead({ data: qrData });
      }
      
      // Reset processing flag after a delay
      setTimeout(() => setIsProcessingQR(false), 2000);
    }, [isProcessingQR, handleQRCodeRead]),
  });

  const openQRScanner = async () => {
    try {
      if (!device) {
        Alert.alert('Error', 'Camera not available');
        return;
      }

      if (!hasPermission) {
        const permission = await requestPermission();
        if (!permission) {
          Alert.alert(
            'Camera Permission Required',
            'Camera access is needed to scan QR codes. Please grant camera permission in your device settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Settings',
                onPress: () => {
                  if (Platform.OS === 'ios') {
                    Linking.openURL('app-settings:');
                  }
                }
              }
            ]
          );
          return;
        }
      }

      setIsQRScannerVisible(true);
      setIsProcessingQR(false); // Reset processing flag
    } catch (error) {
      console.error('Camera permission error:', error);
      Alert.alert('Error', `Failed to request camera permission: ${error instanceof Error ? error.message : 'Unknown error'}`);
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
          placeholder="Enter Bitcoin address or scan QR code"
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
        <TouchableOpacity
          style={[styles.qrButton, isLoading && styles.qrButtonDisabled]}
          onPress={openQRScanner}
          disabled={isLoading}
        >
          <Text style={styles.qrButtonText}>📱</Text>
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

      <Modal
        visible={isQRScannerVisible}
        animationType="slide"
        onRequestClose={() => setIsQRScannerVisible(false)}
      >
        <View style={styles.qrContainer}>
          {device && hasPermission && (
            <Camera
              style={styles.qrCamera}
              device={device}
              isActive={isQRScannerVisible}
              codeScanner={codeScanner}
            />
          )}
          
          <View style={styles.qrTopContent}>
            <Text style={styles.qrTitle}>Scan Bitcoin QR Code</Text>
            <Text style={styles.qrSubtitle}>
              Point your camera at a Bitcoin address QR code or bitcoin:// URL
            </Text>
          </View>

          <View style={styles.qrBottomContent}>
            <TouchableOpacity
              style={styles.qrCancelButton}
              onPress={() => setIsQRScannerVisible(false)}
            >
              <Text style={styles.qrCancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>

          {/* QR Scanner overlay */}
          <View style={styles.qrOverlay}>
            <View style={styles.qrMarker} />
          </View>
        </View>
      </Modal>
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
  qrButton: {
    width: 50,
    height: 50,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  qrButtonDisabled: {
    backgroundColor: '#ccc',
  },
  qrButtonText: {
    fontSize: 20,
    color: 'white',
  },
  qrContainer: {
    flex: 1,
    backgroundColor: 'black',
  },
  qrTopContent: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    zIndex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  qrTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
    textAlign: 'center',
  },
  qrSubtitle: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  qrBottomContent: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    zIndex: 1,
    alignItems: 'center',
  },
  qrCancelButton: {
    padding: 15,
    backgroundColor: '#f7931a',
    borderRadius: 8,
    paddingHorizontal: 30,
  },
  qrCancelButtonText: {
    fontSize: 18,
    color: 'white',
    textAlign: 'center',
  },
  qrCamera: {
    flex: 1,
  },
  qrOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -100 }, { translateY: -100 }],
    zIndex: 1,
  },
  qrMarker: {
    width: 200,
    height: 200,
    borderWidth: 3,
    borderColor: '#f7931a',
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
});
