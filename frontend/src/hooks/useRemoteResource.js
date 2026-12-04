import { useEffect, useRef, useState } from 'react';
import { apiErrorMessage } from '../services/api';

// Callers memoize load; route-specific resources mount with their ID as React key.
export function useRemoteResource(load) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const alive = useRef(false);
  useEffect(() => {
    alive.current = true;
    let cancelled = false;
    const controller = new AbortController();
    load({ signal: controller.signal }).then((value) => {
      if (!cancelled) { setData(value); setError(''); }
    }).catch((failure) => {
      if (!cancelled) setError(apiErrorMessage(failure));
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; alive.current = false; controller.abort(); };
  }, [load, revision]);
  function retry() { setLoading(true); setError(''); setRevision((value) => value + 1); }
  function update(value) { if (alive.current) setData(value); }
  return { data, loading, error, retry, update };
}
