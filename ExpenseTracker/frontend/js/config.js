// Central frontend config: override window.API_BASE_URL / window.CASHFREE_MODE in production if needed
export const API_BASE_URL = window.API_BASE_URL || 'http://localhost:3000';
export const CASHFREE_MODE = window.CASHFREE_MODE || 'sandbox';
