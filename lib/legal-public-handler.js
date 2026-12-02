function safe(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function getPublicLegalIdentity() {
  const publicAddressConfirmed = process.env.LEGAL_OPERATOR_ADDRESS_PUBLIC_CONFIRMED === 'true';
  const legal = {
    operator_name: safe(process.env.LEGAL_OPERATOR_NAME, 200),
    trading_name: safe(process.env.LEGAL_TRADING_NAME, 200),
    operator_type: safe(process.env.LEGAL_OPERATOR_TYPE, 80),
    operator_address: safe(process.env.LEGAL_OPERATOR_ADDRESS, 500),
    contact_email: safe(process.env.LEGAL_CONTACT_EMAIL, 320),
    contact_phone: safe(process.env.LEGAL_CONTACT_PHONE, 80),
    company_number: safe(process.env.LEGAL_COMPANY_NUMBER, 80),
    vat_number: safe(process.env.LEGAL_VAT_NUMBER, 80)
  };
  legal.identity_configured = Boolean(
    process.env.LEGAL_IDENTITY_PUBLIC_CONFIRMED === 'true' &&
    legal.operator_name &&
    legal.trading_name &&
    legal.operator_type &&
    publicAddressConfirmed &&
    legal.operator_address &&
    legal.contact_email &&
    legal.contact_phone
  );
  if (!legal.identity_configured) {
    for (const field of ['operator_name', 'operator_address', 'contact_email', 'contact_phone', 'company_number', 'vat_number']) {
      legal[field] = '';
    }
  }
  return legal;
}

export function providerIdentityConfigured() {
  return getPublicLegalIdentity().identity_configured;
}

export default function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const legal = getPublicLegalIdentity();
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, noarchive, nosnippet');
  return res.status(200).json({ legal });
}
