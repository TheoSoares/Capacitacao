import { useEffect, useRef, useState } from 'react';
import { clearToken, getToken, storeToken, apiErrorMessage } from '../services/api';
import * as authService from '../services/authService';
import { clearDraft } from '../utils/assessmentStorage';
import { AuthContext } from '../hooks/useAuth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getToken()));
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const currentUser = useRef(null);

  useEffect(() => {
    let cancelled = false;
    async function restore() {
      if (!getToken()) return;
      try {
        const data = await authService.getCurrentUser();
        if (!cancelled) { currentUser.current = data; setUser(data); setError(''); }
      } catch (failure) {
        if (!cancelled) setError(apiErrorMessage(failure));
      } finally { if (!cancelled) setLoading(false); }
    }
    function expired() {
      cancelled = true;
      // Preserve this tab's account-scoped draft so login can resume the assessment.
      currentUser.current = null;
      setUser(null);
      setLoading(false);
    }
    window.addEventListener('softskills-auth-expired', expired);
    function storageChanged(event) {
      if (event.key === 'softskills-access-token') expired();
    }
    window.addEventListener('storage', storageChanged);
    restore();
    return () => { cancelled = true; window.removeEventListener('softskills-auth-expired', expired); window.removeEventListener('storage', storageChanged); };
  }, [retry]);

  async function login(email, password, remember = false) {
    const data = await authService.login({ email, password });
    storeToken(data.access_token, remember);
    try {
      const profile = await authService.getCurrentUser();
      currentUser.current = profile;
      setUser(profile);
      setError('');
    } catch (failure) { clearToken(); throw failure; }
  }

  function logout() {
    clearDraft(currentUser.current?.id);
    currentUser.current = null;
    clearToken();
    setUser(null);
    setError('');
  }
  function retryAuth() { setLoading(true); setRetry((value) => value + 1); }
  return <AuthContext.Provider value={{ user, loading, error, login, logout, retryAuth }}>{children}</AuthContext.Provider>;
}
