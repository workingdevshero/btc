# BTC Balance Checker

A React Native application for checking Bitcoin addresses on blockchain.com with local search history.

## Features

- ✅ Bitcoin address validation
- 🔍 Search icon button to open addresses on blockchain.com
- 📱 Local search history (stores up to 10 recent searches)
- 📋 Tap on history items to quickly re-open addresses
- 🎨 Clean, modern UI with Bitcoin orange theme

## Getting Started

### Prerequisites

- Node.js (v14 or later)
- npm or yarn
- React Native development environment
- Xcode (for iOS) or Android Studio (for Android)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd BTCChecker
```

2. Install dependencies:
```bash
npm install
```

3. For iOS, install CocoaPods dependencies:
```bash
cd ios && pod install && cd ..
```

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

1. Enter a valid Bitcoin address in the text field
2. Tap the search icon (🔍) to validate and open the address on blockchain.com
3. Recent searches are automatically saved and displayed below the input field
4. Tap on any history item to quickly re-open that address

## Bitcoin Address Formats Supported

The app validates the following Bitcoin address formats:
- Legacy addresses (P2PKH): `1...`
- Pay-to-Script-Hash (P2SH): `3...`
- Bech32 (SegWit): `bc1...`

## Dependencies

- `@react-native-async-storage/async-storage` - Local storage for search history
- `bitcoin-address-validation` - Bitcoin address validation
- `react-native-safe-area-context` - Safe area handling
- `@react-native-clipboard/clipboard` - Clipboard functionality (future use)

## Architecture

```
src/
├── components/
│   └── BTCSearchScreen.tsx    # Main screen component
├── types/
│   └── index.ts              # TypeScript type definitions
└── utils/
    ├── btcValidation.ts      # Bitcoin address validation
    └── storage.ts           # AsyncStorage wrapper for search history
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.