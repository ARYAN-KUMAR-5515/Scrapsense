import { useState, useEffect, useCallback } from 'react';

/**
 * useRequest
 * Generic hook for async data fetching with loading / error / refetch state.
 *
 * @param {Function} fetcher   — async function returning the data
 * @param {Array}    deps      — dependencies that trigger a re-fetch (default [])
 * @param {boolean}  lazy     — if true, does NOT auto-fetch on mount; call fetch() manually
 *
 * @returns {{ data, loading, error, fetch }}
 *
 * Usage:
 *   const { data, loading, error, fetch: reload } = useRequest(getUserRequests);
 */
export function useRequest(fetcher, deps = [], { lazy = false } = {}) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(!lazy);
  const [error, setError]     = useState(null);

  const run = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetcher(...args);
      // Support both raw data and axios { data } wrapper
      setData(res?.data ?? res);
      return res?.data ?? res;
    } catch (err) {
      setError(err.message || 'Unknown error');
      throw err;
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (!lazy) run();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lazy, ...deps]);

  return { data, loading, error, fetch: run };
}
