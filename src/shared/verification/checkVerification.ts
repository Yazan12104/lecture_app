import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { ApiError } from '@/shared/api';
import { updateSessionUser } from '@/shared/store/session';
import type { StudentUser } from '@/shared/types';

import { fetchAccountStatus } from './api';
import { verificationCopy } from './copy';

export type VerificationStatus = 'idle' | 'checking' | 'activating';

/** Long enough to read as a deliberate hand-over, short enough not to nag. */
const ACTIVATION_MS = 900;
/**
 * Automatic checks (mount, app resume) are skipped when one just ran. Several
 * pending tabs can be mounted at once and campus users share one IP behind the
 * rate limiter, so they must not each fire their own request.
 */
const AUTO_CHECK_MIN_GAP_MS = 20_000;

let inFlight: Promise<StudentUser> | null = null;
let lastStartedAt = 0;

/** One shared request, however many pending screens ask at the same time. */
function fetchStatusOnce(): Promise<StudentUser> {
  if (!inFlight) {
    lastStartedAt = Date.now();
    inFlight = fetchAccountStatus().finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
}

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'RATE_LIMITED') return verificationCopy.errors.rateLimited;
    if (
      error.code === 'NETWORK' ||
      error.code === 'TIMEOUT' ||
      error.code === 'NOT_CONFIGURED'
    ) {
      return verificationCopy.errors.network;
    }
  }
  return verificationCopy.errors.generic;
}

/**
 * Drives the "waiting for approval" screens.
 *
 * `check()` is the refresh button / pull-to-refresh. A quiet, throttled check
 * also runs on mount and when the app returns to the foreground. When the
 * server reports the account as verified the status becomes `activating` (the
 * screen shows a spinner), then the stored session is promoted, which swaps
 * the pending screens for the real ones.
 */
export function useVerificationCheck() {
  const [status, setStatus] = useState<VerificationStatus>('idle');
  const [error, setError] = useState('');
  const statusRef = useRef<VerificationStatus>('idle');

  const update = useCallback((next: VerificationStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  /** Apply what the server said: stay pending, or hand over to the real app. */
  const settle = useCallback(
    async (user: StudentUser) => {
      if (!user.is_verified) {
        update('idle');
        return;
      }

      update('activating');
      await new Promise((resolve) => setTimeout(resolve, ACTIVATION_MS));
      await updateSessionUser(user);
    },
    [update]
  );

  /** Refresh button / pull-to-refresh: visible progress, visible errors. */
  const check = useCallback(async () => {
    if (statusRef.current !== 'idle') return;

    update('checking');
    setError('');

    try {
      await settle(await fetchStatusOnce());
    } catch (err) {
      update('idle');
      // A rejection is handled globally (the app moves to the rejection
      // screen), so it must not flash a generic error first.
      if (!(err instanceof ApiError && err.code === 'REJECTED')) {
        setError(errorMessage(err));
      }
    }
  }, [settle, update]);

  /** Mount / app resume: silent, throttled, errors ignored. */
  const autoCheck = useCallback(async () => {
    if (statusRef.current !== 'idle') return;
    if (Date.now() - lastStartedAt < AUTO_CHECK_MIN_GAP_MS) return;

    try {
      await settle(await fetchStatusOnce());
    } catch {
      update('idle');
    }
  }, [settle, update]);

  useEffect(() => {
    // Starts a network request; state only changes after it resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void autoCheck();

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void autoCheck();
    });

    return () => subscription.remove();
  }, [autoCheck]);

  return { status, error, check };
}
