module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>'],
  testMatch: [
    '**/__tests__/**/*.ts',
    '**/?(*.)+(spec|test).ts',
    '**/tests/**/*.test.ts',
    '**/tests/**/*.spec.ts'
  ],
  transform: {
    '^.+\\.ts$': 'ts-jest'
  },
  collectCoverageFrom: [
    'controllers/**/*.ts',
    'services/**/*.ts',
    'middleware/**/*.ts',
    'routes/**/*.ts',
    'types/**/*.ts',
    'models/**/*.ts',
    'utils/**/*.ts',
    'helpers/**/*.ts',
    '!**/*.d.ts',
    '!server.ts',
    '!migrations/**',
    '!seeders/**',
    '!tests/**',
    '!**/mocks/**',
    '!**/examples/**'
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html', 'json', 'cobertura'],
  coverageThreshold: {
    global: {
      branches: 85,
      functions: 90,
      lines: 90,
      statements: 90
    },
    './controllers/': {
      branches: 90,
      functions: 95,
      lines: 95,
      statements: 95
    },
    './services/': {
      branches: 90,
      functions: 95,
      lines: 95,
      statements: 95
    },
    './middleware/': {
      branches: 90,
      functions: 95,
      lines: 95,
      statements: 95
    }
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  testTimeout: 60000, // Increased for comprehensive tests
  verbose: true,
  clearMocks: true,
  restoreMocks: true,
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1',
    '^@helpers/(.*)$': '<rootDir>/tests/helpers/$1',
    '^@mocks/(.*)$': '<rootDir>/tests/mocks/$1'
  },
  // Better test organization
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/coverage/',
    '/tests/examples/' // Exclude example tests from regular runs
  ],
  // Performance optimizations
  maxWorkers: '50%',
  // Better error reporting
  errorOnDeprecated: true,
  // Test results
  testResultsProcessor: 'jest-junit',
  reporters: [
    'default',
    ['jest-junit', {
      outputDirectory: 'coverage',
      outputName: 'junit.xml',
      classNameTemplate: '{classname}',
      titleTemplate: '{title}',
      ancestorSeparator: ' › ',
      usePathForSuiteName: true
    }]
  ],
  // Enhanced test environment
  testEnvironmentOptions: {
    url: 'http://localhost:3000'
  },
  // Coverage exclusions for test files
  coveragePathIgnorePatterns: [
    '/node_modules/',
    '/tests/',
    '/mocks/',
    '/examples/',
    '/coverage/',
    '/dist/',
    '/migrations/',
    '/seeders/'
  ],
  // Performance monitoring
  globals: {
    'ts-jest': {
      diagnostics: {
        ignoreCodes: [151001]
      }
    }
  },
  // Test suite organization
  projects: [
    {
      displayName: 'unit',
      testMatch: [
        '<rootDir>/tests/**/*.test.ts',
        '!<rootDir>/tests/**/*.integration.test.ts',
        '!<rootDir>/tests/**/*.e2e.test.ts'
      ]
    },
    {
      displayName: 'integration',
      testMatch: [
        '<rootDir>/tests/**/*.integration.test.ts'
      ]
    },
    {
      displayName: 'e2e',
      testMatch: [
        '<rootDir>/tests/**/*.e2e.test.ts'
      ]
    }
  ]
};
