export const APP_CONFIG = {
  APP_NAME: import.meta.env.VITE_APP_NAME || 'SPET Education Portal',
  SHORT_NAME: import.meta.env.VITE_APP_SHORT_NAME || 'SPET',
  TRUST_NAME: 'Sardar Patel Education Trust',
  WHITE_LABEL_PARTNER: import.meta.env.VITE_WHITE_LABEL_PARTNER || 'HK Digiverse LLP',
  BILLING_RATE_PER_STUDENT_INR: 25,
  PARTNER_GSTIN: '24AABCH1234F1Z5',
  PARTNER_ADDRESS: '402, Titanium City Center, Satellite, Ahmedabad, Gujarat - 380015',
  DEFAULT_PAGE_SIZE: 10,
} as const;

export const CONFIDENCE_TAGS = [
  { id: '100_sure', label: '100% Sure', color: '#2563eb' },
  { id: 'logic_play', label: 'Logic Play', color: '#d97706' },
  { id: 'intuition', label: 'Intuition Hit', color: '#7c3aed' },
  { id: 'blind_fire', label: 'Blind Fire', color: '#dc2626' },
  { id: 'fear_driver_skip', label: 'Fear - Driver Skip', color: '#db2777' },
  { id: 'skip', label: 'Skip', color: '#475569' },
] as const;

export const MISTAKE_REASONS = [
  { id: 'silly_mistake', label: 'Silly Mistake', description: 'Misread question, negative marking slip, or calculation error', color: '#f59e0b' },
  { id: 'concept_mistake', label: 'Concept Mistake', description: 'Core conceptual misunderstanding in topic', color: '#ef4444' },
  { id: 'revision_lacking', label: 'Revision Lacking', description: 'Studied earlier but could not recall during exam', color: '#8b5cf6' },
  { id: 'out_of_material', label: 'Out of Material', description: 'Topic not covered in current study material', color: '#64748b' },
  { id: 'current_affair_not_read', label: 'Current Affairs Not Read', description: 'Current affairs topic was not covered or revised', color: '#10b981' },
] as const;

export const ACCURACY_BANDS = [
  { label: '0–20% (Very Weak)', min: 0, max: 20, color: '#ef4444', badge: 'danger' as const },
  { label: '20–40% (Weak)', min: 20, max: 40, color: '#f97316', badge: 'warning' as const },
  { label: '40–60% (Average)', min: 40, max: 60, color: '#eab308', badge: 'warning' as const },
  { label: '60–80% (Good)', min: 60, max: 80, color: '#3b82f6', badge: 'info' as const },
  { label: '80–100% (Strong)', min: 80, max: 100, color: '#10b981', badge: 'success' as const },
] as const;
