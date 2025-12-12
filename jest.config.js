// jest.config.js
module.exports = {
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  transform: {
    '^.+\\.(ts|tsx|js|jsx)$': 'babel-jest',
  },
  moduleNameMapper: {
    '^../lib/firebase$': '<rootDir>/__mocks__/firebase.ts',
    '^../services/(.*)$': '<rootDir>/services/$1',
  },
  transformIgnorePatterns: [
    'node_modules/',
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
  ],
  testEnvironment: 'node',
  verbose: true,
  clearMocks: true,
};
