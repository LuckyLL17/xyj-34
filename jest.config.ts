/** @type {import('ts-jest').JestConfigWithTsJest} */
export default {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testMatch: [
    '**/__tests__/**/*.test.(ts|tsx)',
    '**/?(*.)+(spec|test).(ts|tsx)',
  ],
  collectCoverageFrom: [
    'src/utils/dateFormatter.ts',
    'src/utils/idGenerator.ts',
    'src/services/chatService.ts',
  ],
  coverageThreshold: {
    'src/utils/**/*.{ts,tsx}': {
      lines: 80,
      functions: 80,
      branches: 80,
      statements: 80,
    },
    'src/services/chatService.ts': {
      lines: 70,
      functions: 70,
      branches: 70,
      statements: 70,
    },
  },
  coverageReporters: ['text', 'lcov', 'html'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
};
