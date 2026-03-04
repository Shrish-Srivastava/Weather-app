import { NavLink } from 'react-router-dom';
import SearchBar from './SearchBar';
import './Header.css';

const navItems = [
  { to: '/', label: 'Current' },
  { to: '/forecast', label: 'Forecast' },
  { to: '/historical', label: 'Historical' },
  { to: '/marine', label: 'Marine' },
];

export default function Header() {
  return (
    <header className="header glass-header">
      <div className="header-inner">
        <NavLink to="/" className="header-logo">
          Weather
        </NavLink>
        <div className="header-search">
          <SearchBar />
        </div>
        <nav className="header-nav">
          {navItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `header-link ${isActive ? 'header-link-active' : ''}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
