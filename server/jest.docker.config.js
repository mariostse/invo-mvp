const baseConfig = require('./jest.config.js');

module.exports = {
  ...baseConfig,
  
  // Docker-specific optimizations
  testEnvironment: 'node',
  
  // Enhanced file watching for Docker
  watchman: false,
  useStderr: true,
  
  // Docker volume mount optimizations
  roots: ['<rootDir>'],
  
  // Coverage output for Docker volumes
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html', 'json', 'cobertura'],
  
  // Test results for Docker volumes
  testResultsProcessor: 'jest-junit',
  reporters: [
    'default',
    ['jest-junit', {
      outputDirectory: 'test-results',
      outputName: 'junit.xml',
      classNameTemplate: '{classname}',
      titleTemplate: '{title}',
      ancestorSeparator: ' › ',
      usePathForSuiteName: true
    }]
  ],
  
  // Performance optimizations for Docker
  maxWorkers: '50%',
  testTimeout: 60000,
  
  // Docker-specific test patterns
  testMatch: [
    '**/__tests__/**/*.ts',
    '**/?(*.)+(spec|test).ts',
    '**/tests/**/*.test.ts',
    '**/tests/**/*.spec.ts'
  ],
  
  // Exclude Docker-specific files
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/coverage/',
    '/test-results/',
    '/performance-reports/',
    '/tests/examples/',
    '/Dockerfile*',
    '/docker-compose*'
  ],
  
  // Setup files for Docker
  setupFilesAfterEnv: ['<rootDir>/tests/setup-simple.ts'],
  
  // Environment variables for Docker
  globals: {
    'ts-jest': {
      diagnostics: {
        ignoreCodes: [151001]
      }
    },
    TEST_ENV: 'docker',
    TEST_DB_PATH: ':memory:',
    NODE_ENV: 'test'
  },
  
  // Docker health check endpoint
  testEnvironmentOptions: {
    url: 'http://localhost:5000'
  }
};
