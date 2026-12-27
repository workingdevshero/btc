import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { WalletBalanceData } from '../types';
import { Footer } from './Footer';

// An iPhone SE is 667 tall, and the next taller iPhone 812
const SHORT_SCREEN_HEIGHT = 700;

interface BalanceModalProps {
  visible: boolean;
  onClose: () => void;
  balanceData: WalletBalanceData | null;
  isLoading: boolean;
  address: string;
}

export const BalanceModal: React.FC<BalanceModalProps> = ({
  visible,
  onClose,
  balanceData,
  isLoading,
  address,
}) => {
  const isShortScreen = useWindowDimensions().height < SHORT_SCREEN_HEIGHT;

  const formatBalance = (balance: number, decimals: number = 8): string => {
    return balance.toFixed(decimals);
  };

  const formatUSD = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Wallet Balance</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Icon name="close" size={24} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Address */}
        <View style={styles.addressContainer}>
          <Text style={styles.addressLabel}>Address:</Text>
          <Text style={styles.address} selectable>
            {address}
          </Text>
        </View>

        {/* Content */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#f7931a" />
            <Text style={styles.loadingText}>Fetching balance...</Text>
          </View>
        ) : balanceData ? (
          <ScrollView
            style={styles.balanceScroll}
            contentContainerStyle={[
              styles.balanceContainer,
              isShortScreen && styles.balanceContainerShort,
            ]}
            alwaysBounceVertical={false}
          >
            {/* BTC Balance */}
            <View style={styles.balanceCard}>
              <View style={styles.balanceHeader}>
                <Icon name="currency-bitcoin" size={24} color="#f7931a" />
                <Text style={styles.balanceLabel}>Bitcoin Balance</Text>
              </View>
              <Text style={styles.btcAmount}>
                {formatBalance(balanceData.btcBalance)} BTC
              </Text>
              <Text style={styles.satoshisText}>
                {new Intl.NumberFormat().format(balanceData.balance)} satoshis
              </Text>
            </View>

            {/* USD Balance */}
            {balanceData.usdBalance !== null && (
              <View style={styles.balanceCard}>
                <View style={styles.balanceHeader}>
                  <Icon name="attach-money" size={24} color="#4CAF50" />
                  <Text style={styles.balanceLabel}>USD Value</Text>
                </View>
                <Text style={styles.usdAmount}>
                  {formatUSD(balanceData.usdBalance)}
                </Text>
              </View>
            )}

            {/* Current BTC Price */}
            {balanceData.usdPrice !== null && (
              <View style={styles.priceCard}>
                <View style={styles.balanceHeader}>
                  <Icon name="trending-up" size={24} color="#2196F3" />
                  <Text style={styles.balanceLabel}>BTC/USD Rate</Text>
                </View>
                <Text style={styles.priceAmount}>
                  {formatUSD(balanceData.usdPrice)}
                </Text>
              </View>
            )}
          </ScrollView>
        ) : (
          <View style={styles.errorContainer}>
            <Icon name="error" size={48} color="#f44336" />
            <Text style={styles.errorText}>Failed to load balance data</Text>
            <TouchableOpacity style={styles.retryButton} onPress={onClose}>
              <Text style={styles.retryButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        )}

        <Footer
          label="Data provided by"
          linkText="mempool.space"
          url="https://mempool.space"
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 8,
  },
  addressContainer: {
    backgroundColor: 'white',
    margin: 20,
    marginBottom: 10,
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  addressLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  address: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: '#333',
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  },
  balanceScroll: {
    flex: 1,
  },
  balanceContainer: {
    padding: 20,
    paddingBottom: 8, // room for the last card's shadow
    gap: 15,
  },
  balanceContainerShort: {
    paddingTop: 8,
    gap: 10,
  },
  balanceCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  priceCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  balanceLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 10,
  },
  btcAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#f7931a',
    marginBottom: 5,
  },
  satoshisText: {
    fontSize: 14,
    color: '#666',
  },
  usdAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  priceAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    marginTop: 15,
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#f7931a',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

