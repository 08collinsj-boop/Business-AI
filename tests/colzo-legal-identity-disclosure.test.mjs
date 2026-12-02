import assert from 'node:assert/strict';
import test from 'node:test';
import legalPublic, { providerIdentityConfigured } from '../lib/legal-public-handler.js';

const configuration = {
  LEGAL_OPERATOR_NAME: 'Fictional Pilot Operator',
  LEGAL_TRADING_NAME: 'Colzo',
  LEGAL_OPERATOR_TYPE: 'sole_trader',
  LEGAL_OPERATOR_ADDRESS: 'Fictional Service Address',
  LEGAL_OPERATOR_ADDRESS_PUBLIC_CONFIRMED: 'true',
  LEGAL_CONTACT_EMAIL: 'pilot@example.invalid',
  LEGAL_CONTACT_PHONE: '01234 000000',
  LEGAL_COMPANY_NUMBER: '',
  LEGAL_VAT_NUMBER: 'Fictional registration',
  LEGAL_IDENTITY_PUBLIC_CONFIRMED: 'true'
};

function publicIdentity(overrides) {
  const previous = Object.fromEntries(Object.keys(configuration).map(key => [key, process.env[key]]));
  try {
    for (const [key, value] of Object.entries({...configuration, ...overrides})) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    let body;
    const res = { setHeader() {}, status(code) { assert.equal(code, 200); return this; },
      json(value) { body = value; } };
    legalPublic({method: 'GET'}, res);
    assert.equal(providerIdentityConfigured(), body.legal.identity_configured);
    return body.legal;
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test('staged identity values stay private until all disclosure approvals and required fields are present', () => {
  for (const overrides of [
    {LEGAL_IDENTITY_PUBLIC_CONFIRMED: undefined},
    {LEGAL_IDENTITY_PUBLIC_CONFIRMED: 'false'},
    {LEGAL_OPERATOR_ADDRESS_PUBLIC_CONFIRMED: 'false'},
    {LEGAL_CONTACT_PHONE: ' '}
  ]) {
    const identity = publicIdentity(overrides);
    assert.equal(identity.identity_configured, false);
    for (const key of ['operator_name', 'operator_address', 'contact_email', 'contact_phone', 'company_number', 'vat_number']) {
      assert.equal(identity[key], '', key);
    }
  }
});

test('complete approved fictional identity is consistently public', () => {
  const identity = publicIdentity({});
  assert.equal(identity.identity_configured, true);
  assert.equal(identity.operator_name, configuration.LEGAL_OPERATOR_NAME);
  assert.equal(identity.operator_address, configuration.LEGAL_OPERATOR_ADDRESS);
  assert.equal(identity.contact_email, configuration.LEGAL_CONTACT_EMAIL);
  assert.equal(identity.contact_phone, configuration.LEGAL_CONTACT_PHONE);
});
