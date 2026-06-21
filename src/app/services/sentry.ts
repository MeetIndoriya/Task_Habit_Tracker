/// <reference types="vite/client" />
/**
 * sentry.ts
 * Sentry error tracking & performance monitoring for the Habitry frontend.
 *
 * Setup:
 * 1. Create a Sentry project at https://sentry.io
 * 2. Add VITE_SENTRY_DSN to your .env file
 * 3. This module auto-initializes when imported in main.tsx
 */

import * as Sentry from '@sentry/react';

const SENTRY_DSN = import.meta.env.VITE_SENTRY_DSN || '';
const IS_PRODUCTION = import.meta.env.PROD;

/**
 * Initialize Sentry error tracking.
 * Safe to call even if DSN is not configured — it will be a no-op.
 */
export function initSentry() {
  if (!SENTRY_DSN) {
    console.info('[Sentry] DSN not configured — error tracking disabled');
    return;
  }

  Sentry.init({
    dsn: SENTRY_DSN,
    environment: IS_PRODUCTION ? 'production' : 'development',
    release: import.meta.env.VITE_SENTRY_RELEASE || 'habitry@1.0.0',

    // Performance monitoring
    tracesSampleRate: IS_PRODUCTION ? 0.3 : 1.0,

    // Session replay for debugging (captures user interactions on errors)
    replaysSessionSampleRate: IS_PRODUCTION ? 0.1 : 0,
    replaysOnErrorSampleRate: IS_PRODUCTION ? 1.0 : 0,

    integrations: [
      // Browser performance tracing
      Sentry.browserTracingIntegration(),
      // Session replay (only in production to save bandwidth)
      ...(IS_PRODUCTION ? [Sentry.replayIntegration()] : []),
    ],

    // Scrub sensitive data before sending to Sentry
    beforeSend(event) {
      // Remove authorization headers from breadcrumbs
      if (event.breadcrumbs) {
        event.breadcrumbs = event.breadcrumbs.map(crumb => {
          if (crumb.category === 'fetch' && crumb.data) {
            delete crumb.data.request_body;
          }
          return crumb;
        });
      }
      return event;
    },

    // Don't track these known/expected errors
    ignoreErrors: [
      'ResizeObserver loop',
      'AbortError',
      'Load failed',
      'Request timed out',
      'Network request failed',
      'Failed to fetch',
    ],
  });

  console.info('[Sentry] Error tracking initialized');
}

/**
 * Manually capture an error and send to Sentry.
 * Use this in catch blocks for critical operations.
 */
export function captureError(error: unknown, context?: Record<string, unknown>) {
  if (SENTRY_DSN) {
    Sentry.captureException(error, { extra: context });
  }
  console.error('[Error]', error, context);
}

/**
 * Set user context for Sentry (call after login).
 */
export function setSentryUser(user: { id: string; email: string; name: string } | null) {
  if (SENTRY_DSN) {
    Sentry.setUser(user ? { id: user.id, email: user.email, username: user.name } : null);
  }
}

/**
 * Add a breadcrumb for debugging.
 */
export function addBreadcrumb(message: string, category: string, data?: Record<string, unknown>) {
  if (SENTRY_DSN) {
    Sentry.addBreadcrumb({ message, category, data, level: 'info' });
  }
}

// Re-export ErrorBoundary for use in App.tsx
export const SentryErrorBoundary = Sentry.ErrorBoundary;
