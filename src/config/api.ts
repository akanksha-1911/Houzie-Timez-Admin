// api.ts

export const API_CONFIG = {
  BASE_URL: 'https://tambolatime.co.in/public/api',
} as const;

export const API_ENDPOINTS = {
  ADMIN: {
    REGISTER: '/admin/register',
    LOGIN: '/admin/login',
    LOGOUT: '/admin/logout',
    PROFILE: '/admin/profile',
    PROFILE_UPDATE: '/admin/profile/update',
    PATTERNS: '/admin/patterns',
    ADMIN_GAMES: '/admin/games/all'
  },
} as const;
