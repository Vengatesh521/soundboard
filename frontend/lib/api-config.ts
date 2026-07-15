// When this is unset, features that need the backend (admin upload, live Popular
// section data) simply fall back to local/mock behavior instead of failing loudly.
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export function hasApi() {
  return API_BASE_URL.length > 0;
}
