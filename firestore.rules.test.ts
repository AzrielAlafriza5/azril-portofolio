/**
 * Security Rule Invariant & Dirty Dozen Payload Verification Spec
 * Validates structural invariants enforced in firestore.rules against firebase-blueprint.json.
 */

export interface RuleAuditCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const dirtyDozenSecurityCases: RuleAuditCase[] = [
  {
    id: 1,
    name: 'Unauthenticated create on projects',
    collectionPath: '/projects/p1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified admin email spoofing on siteConfig/profile',
    collectionPath: '/siteConfig/profile',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Non-admin authenticated delete on projects',
    collectionPath: '/projects/mediconnect-pro',
    operation: 'delete',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Self-assigned admin privilege escalation on admins',
    collectionPath: '/admins/attackerUid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow ghost field injection on creativeWorks',
    collectionPath: '/creativeWorks/cw1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Invalid document ID poisoning',
    collectionPath: '/projects/bad$id',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Owner UID spoofing on portfolioMedia',
    collectionPath: '/portfolioMedia/m1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client-forged createdAt timestamp',
    collectionPath: '/projects/p2',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Immutable createdAt mutation on update',
    collectionPath: '/projects/p2',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Oversized media dataUrl exceeding 450KB cap',
    collectionPath: '/portfolioMedia/m2',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Unbounded array size exceeding limit',
    collectionPath: '/siteConfig/contact',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Public list scraping on portfolioMedia',
    collectionPath: '/portfolioMedia',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
];
