# WDH BTC

A React Native application for checking Bitcoin addresses using mempool.space API with local search history.

## Features

- ✅ Bitcoin address validation
- 💰 Real-time Bitcoin balance checking using mempool.space API
- 📷 QR code scanner to scan Bitcoin addresses and bitcoin:// URLs
- 📋 Local search history (stores up to 10 recent searches)
- 📋 Tap on history items to quickly check balances again
- 🎨 Clean, modern UI with Bitcoin orange theme
- 💱 Live BTC/USD price conversion

## Getting Started

### Prerequisites

- Node.js (v20 or later)
- npm or yarn
- React Native development environment
- Xcode 15+ (for iOS development)
- Apple Developer Account (for physical device testing)
- Physical iPhone or iPad running iOS 12.0+

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd btc
```

2. Install dependencies:
```bash
npm install
```

3. For iOS, install CocoaPods dependencies:
```bash
cd ios && pod install && cd ..
```

### Running on iPhone

#### Method 1: Using npm scripts (Recommended)

1. **Start Metro bundler:**
```bash
npm start
```

2. **Connect your iPhone** to your Mac via USB cable

3. **Run on device:**
```bash
npm run ios -- --device
```
   - This will build and install the app on your connected iPhone
   - Make sure your iPhone is unlocked and you trust the computer

#### Method 2: Using Xcode (For more control)

1. **Open Xcode project:**
```bash
open ios/btc-checker.xcworkspace
```

2. **Select your device:**
   - In Xcode, click on the device dropdown (top center)
   - Select your connected iPhone

3. **Configure signing:**
   - Go to "Signing & Capabilities" tab
   - Select your Apple Developer account/team
   - Choose a provisioning profile

4. **Run the app:**
   - Click the ▶️ button or press `Cmd + R`
   - The app will build and install on your iPhone

#### Method 3: Using React Native CLI directly

```bash
# Build for device
npx react-native run-ios --device

# Or specify device name
npx react-native run-ios --device "Your iPhone Name"
```

### iPhone Setup Checklist

Before running on your iPhone, ensure:

- ✅ **Developer Mode** is enabled on your iPhone (Settings → Privacy & Security → Developer Mode)
- ✅ **Trust Computer** when prompted on your iPhone
- ✅ **Apple Developer Account** is configured in Xcode
- ✅ **USB Debugging** is enabled
- ✅ **iOS Deployment Target** matches your device (check in Xcode project settings)

### Troubleshooting iPhone Issues

**"No devices found" error:**
```bash
# Check connected devices
xcrun devicectl list devices

# Or use Xcode Device Manager
# Xcode → Window → Devices and Simulators
```

**Build failures:**
```bash
# Clean build
cd ios && rm -rf build && cd ..
npm run ios -- --device
```

**Metro bundler issues:**
```bash
# Reset Metro cache
npm start -- --reset-cache
```

**Permission errors:**
- Make sure Xcode has permission to access your iOS device
- Try unplugging and replugging your iPhone
- Restart Xcode and your iPhone

### Running the App

1. Start the Metro bundler:
```bash
npm start
```

2. Run on iOS:
```bash
npm run ios
```

3. Run on Android:
```bash
npm run android
```

## Usage

1. **Manual Entry**: Enter a valid Bitcoin address in the text field
2. **QR Code Scanning**: Tap the QR code icon to scan QR codes containing Bitcoin addresses or bitcoin:// URLs
3. **Search**: Tap the search icon to validate and check the balance of the Bitcoin address
4. **History**: Recent searches are automatically saved and displayed below the input field
5. **Quick Access**: Tap on any history item to quickly check its balance again
6. **Balance View**: View BTC balance, satoshi count, USD value, and current BTC/USD exchange rate

### QR Code Support

The app supports scanning:
- **Direct Bitcoin addresses** (plain text QR codes)
- **Bitcoin protocol URLs** (bitcoin:ADDRESS format)
- **Payment URIs** (bitcoin:ADDRESS?amount=X format)
- **bc1 addresses in capitals** (BITCOIN:BC1Q... format)

When scanning, the app will:
- Extract the Bitcoin address from the QR code
- Validate the address format
- Pre-fill the search field
- Offer to immediately search the address

**Note:** Camera permission will be requested when you first tap the QR scanner button. This is required to access your device's camera for scanning QR codes.

## Bitcoin Address Formats Supported

The app validates the following Bitcoin address formats:
- Legacy addresses (P2PKH): `1...`
- Pay-to-Script-Hash (P2SH): `3...`
- Bech32 (SegWit): `bc1...`

## Dependencies

- `@react-native-async-storage/async-storage` - Local storage for search history
- `bitcoin-address-validation` - Bitcoin address validation
- `react-native-safe-area-context` - Safe area handling
- `react-native-vector-icons` - Icons (MaterialIcons, Ionicons)
- `react-native-vision-camera` - QR code scanning functionality
- `react-native-bootsplash` - Splash screen

## Architecture

```
src/
├── components/
│   ├── BTCSearchScreen.tsx    # Main screen component
│   ├── BalanceModal.tsx       # Balance sheet for one address
│   ├── EmptyState.tsx         # Shown while there is no search history
│   ├── Footer.tsx             # The credit at the bottom of a screen
│   └── SplashScreen.tsx       # The burst, the hero and the name
├── types/
│   └── index.ts              # TypeScript type definitions
└── utils/
    ├── btcValidation.ts      # Bitcoin address validation
    ├── qrCode.ts             # Reads the address from a scanned QR code
    └── storage.ts           # AsyncStorage wrapper for search history
```

The picture in the empty state comes from the splash logo. `node scripts/make-empty-state-art.mjs` makes it again.

`node scripts/make-splash-art.mjs` draws the splash screen, for the app and for the iOS launch screen. Android 12 and later only allow one color and an icon while an app starts, so there the burst appears once the app has loaded.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Website

`website/` is https://btc.workingdevshero.com. Merging a change to it into `main` publishes it.
