import { useEffect } from 'react';
import { learningRequest as request } from '../services/learningService';
import { useAuth } from './useAuth';

// One focused tab owns the server session. The Web Lock spans start, signals and close.
export function useInteractionSignals(attemptId, closed) {
  const { user } = useAuth();
  useEffect(() => {
    if (closed || !user || !navigator.locks) return;
    let disposed = false, acquiring = false, release = null, lastInput = 0;
    const eligible = () => !disposed && document.visibilityState === 'visible' && document.hasFocus();
    const input = () => { lastInput = Date.now(); };
    async function acquire() {
      if (!eligible() || acquiring) return;
      acquiring = true;
      try {
        await navigator.locks.request(`softskills-interaction-${user.id}`, { ifAvailable: true }, async lock => {
          if (!lock || !eligible()) return;
          let session, timer, sequence = 0, stopped = false, chain = Promise.resolve();
          const ended = new Promise(resolve => { release = () => { stopped = true; resolve(); }; });
          try {
            session = await request('/interaction-sessions', { attempt_id: attemptId });
            sequence = session.last_sequence;
            const signal = () => {
              chain = chain.then(async () => {
                if (stopped || !eligible()) return;
                await request(`/interaction-sessions/${session.id}/signals`, { sequence: ++sequence, active: Date.now() - lastInput < 45000 });
              }).catch(() => release?.());
            };
            if (!eligible()) release();
            signal(); timer = setInterval(signal, 20000);
            await ended;
          } finally {
            clearInterval(timer); await chain;
            if (session) await request(`/interaction-sessions/${session.id}/close`, {}).catch(() => {});
            release = null;
          }
        });
      } catch { /* No fabricated duration when connectivity is unavailable. */ }
      finally { acquiring = false; }
    }
    const focus = () => { if (!eligible()) { lastInput = 0; release?.(); } else acquire(); };
    const events = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
    events.forEach(event => window.addEventListener(event, input, { passive: true }));
    window.addEventListener('focus', focus); window.addEventListener('blur', focus);
    document.addEventListener('visibilitychange', focus);
    const retry = setInterval(acquire, 2000); acquire();
    return () => {
      disposed = true; release?.(); clearInterval(retry);
      events.forEach(event => window.removeEventListener(event, input));
      window.removeEventListener('focus', focus); window.removeEventListener('blur', focus);
      document.removeEventListener('visibilitychange', focus);
    };
  }, [attemptId, closed, user]);
}
