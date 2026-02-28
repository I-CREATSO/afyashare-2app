/**
 * Development Configuration
 * 
 * ⚠️ DEV MODE ONLY - DO NOT USE IN PRODUCTION
 * 
 * This file contains development-only settings that allow
 * developers to bypass authentication and flow guards for testing.
 */

import type { User } from '@/services/AuthService';

/**
 * 🔓 DEV_AUTH_BYPASS
 * 
 * When enabled (true):
 * - Authentication is completely bypassed
 * - Mock admin user is automatically injected
 * - Login/Register screens are hidden
 * - All protected routes are accessible
 * - Flow guards are disabled
 * 
 * To DISABLE and restore authentication:
 * Set this to false
 */
export const DEV_AUTH_BYPASS = true;

/**
 * Mock Admin User
 * Used when DEV_AUTH_BYPASS is enabled
 */
export const MOCK_DEV_USER: User = {
  id: 'dev-admin-bypass',
  email: 'dev@afyashare.local',
  role: 'admin',
  isVerified: true,
  createdAt: new Date().toISOString(),
};

/**
 * Show visual indicator when dev mode is active
 */
export const SHOW_DEV_INDICATOR = false;
