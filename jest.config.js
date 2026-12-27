// These packages ship ES modules or TypeScript, so Babel has to transpile them
const PACKAGES_TO_TRANSPILE = [
  '(jest-)?react-native',
  '@react-native(-community)?',
  'react-native-safe-area-context',
  'bitcoin-address-validation',
  'base58-js',
];

module.exports = {
  preset: 'react-native',
  setupFiles: ['./jest.setup.js'],
  transformIgnorePatterns: [
    `node_modules/(?!(${PACKAGES_TO_TRANSPILE.join('|')})/)`,
  ],
  // base58-js only lists its entry point under "import", which Jest doesn't look up
  moduleNameMapper: {
    '^base58-js$': '<rootDir>/node_modules/base58-js/index.js',
  },
};
