module.exports = {
  testEnvironment: 'node',
  testTimeout: 90000,
  verbose: true,
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/index.js',
    '!src/scripts/**',
    '!src/services/seed.js',
  ],
};
