import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="ss-container ss-header">
      <div className="ss-header-inner">
        <Link to="/" className="ss-brand"><span aria-hidden="true" className="ss-brand-mark">◈</span><span>SoftSkills Lab</span></Link>
        {user ? <button onClick={() => { logout(); navigate('/entrar', { replace: true }); }} className="ss-header-action">Sair</button>
          : <Link to="/entrar" className="ss-header-action">Entrar</Link>}
      </div>
    </header>
  );
}
