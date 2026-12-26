export const APP_NAME = 'Lost & Found';
export const UNIVERSITY_NAME = 'Bharati Vidyapeeth College of Engineering, Navi Mumbai';

// values must match the category enum in server/models/Item.js
export const CATEGORIES = [
  'id-card',
  'phone',
  'wallet',
  'books',
  'bottle',
  'keys',
  'bag',
  'other',
];

const CATEGORY_LABELS = {
  'id-card': 'ID Card',
  phone: 'Phone',
  wallet: 'Wallet',
  books: 'Books',
  bottle: 'Bottle',
  keys: 'Keys',
  bag: 'Bag',
  other: 'Other',
};

export const formatCategory = (category) => CATEGORY_LABELS[category] || category;

export const ITEMS_PER_PAGE = 6;

export const TOKEN_STORAGE_KEY = 'bvcoe_lf_token';

export const BADGE_STYLES = {
  lost: 'bg-error-container text-on-error-container',
  found: 'bg-success-container text-on-success-container',
  returned: 'bg-warning-container text-on-warning-container',
  active: 'bg-success-container text-on-success-container',
  pending: 'bg-warning-container text-on-warning-container',
  approved: 'bg-success-container text-on-success-container',
  rejected: 'bg-error-container text-on-error-container',
};