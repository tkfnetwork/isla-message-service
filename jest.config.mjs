/** @type {import('ts-jest').JestConfigWithTsJest} **/
export default {
  preset: 'ts-jest',
  transform: {
    '^.+\\.(ts|js)$': 'ts-jest',
  },
  transformIgnorePatterns: [
    'node_modules/(?!.*(@inversifyjs|inversify|@scalar|@faker-js)).*',
  ],
  coveragePathIgnorePatterns: ['index.ts', '_mocks'],
  coverageReporters: ['lcov', 'text', 'cobertura', 'json-summary'],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: -10,
    },
  },
};
