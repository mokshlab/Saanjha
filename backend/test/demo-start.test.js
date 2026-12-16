const assert = require('node:assert/strict');
const test = require('node:test');
const { validateDemoEnvironment } = require('../scripts/start-demo');

test('demo environment refuses production and non-development modes', () => {
  assert.throws(
    () => validateDemoEnvironment({ NODE_ENV: 'production' }),
    /only run with NODE_ENV=development/
  );
  assert.throws(
    () => validateDemoEnvironment({ NODE_ENV: 'test' }),
    /only run with NODE_ENV=development/
  );
});

test('demo environment accepts the campus domain and a valid port', () => {
  assert.deepEqual(
    validateDemoEnvironment({
      NODE_ENV: 'development',
      CAMPUS_EMAIL_DOMAIN: 'Example.EDU',
      CAMPUS_NAME: 'Example Campus',
      PORT: '3200'
    }),
    {
      campusEmailDomain: 'example.edu',
      campusName: 'Example Campus',
      port: 3200
    }
  );
});

test('demo environment rejects invalid campus domains and ports', () => {
  assert.throws(
    () => validateDemoEnvironment({ NODE_ENV: 'development', CAMPUS_EMAIL_DOMAIN: 'not a domain' }),
    /CAMPUS_EMAIL_DOMAIN must be a valid domain/
  );
  assert.throws(
    () => validateDemoEnvironment({ NODE_ENV: 'development', PORT: '70000' }),
    /PORT must be a valid TCP port number/
  );
});
