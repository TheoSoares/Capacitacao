import Glyph from '../common/Glyph';
import { NavLink, useLocation } from 'react-router-dom';

const items = [
  { to: '/', icon: 'home', label: 'Início' },
  { to: '/resultado', icon: 'chart', label: 'Resultado' },
  { to: '/trilhas', icon: 'target', label: 'Trilhas' },
  { to: '/progresso', icon: 'progress', label: 'Progresso' },
  { to: '/perfil', icon: 'user', label: 'Perfil' },
];
export default function BottomNav() {
  const { pathname } = useLocation();
  if (pathname === '/entrar') return null;
  return <nav aria-label="Navegação principal" className="ss-nav">
    <ul className="ss-container ss-nav-list">{items.map(({ to, label, icon }) => <li key={to} className="flex-1">
      <NavLink to={to} end={to === '/'} className={({ isActive }) => `ss-nav-link${isActive ? ' is-active' : ''}`}><Glyph name={icon} size={20}/>{label}</NavLink>
    </li>)}</ul>
  </nav>;
}
