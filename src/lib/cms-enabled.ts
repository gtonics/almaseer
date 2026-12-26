import { storage } from '../../keystatic.config';

/**
 * Local storage mode has no sign-in and writes to disk, so it must never be reachable in production.
 * GitHub mode asks editors to sign in and is safe to expose.
 */
export const cmsEnabled = storage.kind === 'github' || process.env.NODE_ENV === 'development';
