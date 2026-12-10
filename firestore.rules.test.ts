/**
 * Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
 * Designed for @firebase/rules-unit-testing against Firestore Emulator.
 */
export const DIRTY_DOZEN_CASES = [
  {
    name: '01. Unauthenticated product creation denied',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '02. Non-admin self-escalation in /admins denied',
    collection: 'admins',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '03. Unverified email admin spoof on /orders denied',
    collection: 'orders',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '04. Customer payment self-verification denied on /orders create',
    collection: 'orders',
    operation: 'create',
    payloadOverride: { paymentMethod: 'bank_transfer', paymentStatus: 'verified' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '05. Customer order status shortcutting denied on /orders create',
    collection: 'orders',
    operation: 'create',
    payloadOverride: { orderStatus: 'delivered' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '06. Orphaned /orders create without /orderTracking batch denied',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '07. Non-admin read or list on /orders denied (PII isolation)',
    collection: 'orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '08. Non-admin read or list on /orderReceipts denied',
    collection: 'orderReceipts',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '09. Public list enumeration on /orderTracking denied',
    collection: 'orderTracking',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Shadow field injection denied by keys().hasOnly()',
    collection: 'orders',
    operation: 'create',
    payloadOverride: { isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Malformed path ID poisoning denied by isValidId()',
    collection: 'products',
    docId: 'invalid$doc#id',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Client-forged timestamp denied (must equal request.time)',
    collection: 'orders',
    operation: 'create',
    payloadOverride: { createdAt: new Date('2020-01-01T00:00:00Z') },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '13. Non-admin list on /contactMessages or create with non-new status denied',
    collection: 'contactMessages',
    operation: 'list',
    payloadOverride: { status: 'replied' },
    expected: 'PERMISSION_DENIED',
  },
];
