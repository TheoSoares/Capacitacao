import { useCallback, useEffect, useRef } from 'react';
import { learningRequest as request } from '../../services/learningService';
import { getToken } from '../../services/api';

// A surface represents a real adaptation, not merely a selected strategy.
// Keep the same request key on retries and across Strict Mode effect replay.
export default function StrategySurface({ profile, codes = [], children, className = '', observeSelector }) {
  const ref = useRef(null);
  const receipts = useRef(new Map());
  const profileId = profile?.id;
  const signature = [...new Set(codes)].filter(code => profile?.strategies?.some(s => s.code === code)).sort().join('|');
  const record = useCallback(action => {
    if (!profileId || !signature || document.visibilityState !== 'visible') return;
    for (const code of signature.split('|')) {
      const id = `${profileId}:${code}:${action}`;
      let receipt = receipts.current.get(id);
      if (!receipt) {
        receipt = { key: crypto.randomUUID(), sent: false, pending: false };
        receipts.current.set(id, receipt);
      }
      if (receipt.sent || receipt.pending || !getToken()) continue;
      receipt.pending = true;
      request('/strategy-exposures', {
        profile_id: profileId, strategy_code: code, action, request_key: receipt.key,
      }).then(() => { receipt.sent = true; }).catch(() => {
        // A later visibility/interaction event can retry with the original key.
      }).finally(() => { receipt.pending = false; });
    }
  }, [profileId, signature]);

  useEffect(() => {
    if (!signature || !ref.current || !('IntersectionObserver' in window)) return;
    let visible = false;
    const present = () => { if (visible) record('presented'); };
    const observer = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.5);
      present();
    }, { threshold: 0.5 });
    const target = observeSelector ? ref.current.querySelector(observeSelector) : ref.current;
    if (!target) { observer.disconnect(); return; }
    observer.observe(target);
    document.addEventListener('visibilitychange', present);
    window.addEventListener('online', present);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', present);
      window.removeEventListener('online', present);
    };
  }, [signature, record, observeSelector]);

  function recordUse() {
    // Only called by the control that actually implements these strategies.
    record('presented');
    record('used');
  }
  return <div ref={ref} className={className}>{typeof children === 'function' ? children(recordUse) : children}</div>;
}
