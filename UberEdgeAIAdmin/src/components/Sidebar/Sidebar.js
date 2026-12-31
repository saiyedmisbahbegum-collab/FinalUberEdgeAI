import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import LogoImage from '../../assets/logo/logo_round_light.png';
import { SIDEBAR_MENU_ITEMS } from '../../models/MenuItemModel';
import './Sidebar.css';

export default function Sidebar({
  isOpen,
  onToggle,
  onSelectMenu,
  onLogout,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleMenuClick = (item) => {
    if (onSelectMenu) onSelectMenu(item.id);
    navigate(item.path, { replace: true });
  };

  const handleLogoutClick = () => {
    if (onLogout) onLogout();
    navigate('/', { replace: true });
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      <aside className={`admin-sidebar ${isOpen ? 'open' : 'collapsed'}`}>
        {/* Top Brand Row */}
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="brand-square">
              <img src={LogoImage}
                alt="Uber EdgeAI"
                className="brand-logo-img"/>
            </div>
            <div className="brand-text-group">
              <div className="brand-wordmark">
                Uber <span className="gold-word">EdgeAI</span>
              </div>
              <p className="brand-subtitle">Smarter rides, powered by AI</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggle}
            className="sidebar-close-btn"
            aria-label="Close navigation menu"
          >
            <CloseIcon fontSize="small" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="sidebar-nav" aria-label="Admin Navigation">
          <ul className="nav-list">
            {SIDEBAR_MENU_ITEMS.map((item) => {
              const isActive =
                location.pathname.toLowerCase() === item.path.toLowerCase();
              const IconComponent = item.Icon;

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleMenuClick(item)}
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    title={item.label}
                  >
                    <IconComponent className="nav-icon" fontSize="small" />
                    <span className="nav-label">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom Logout */}
        <div className="sidebar-footer">
          <button
            type="button"
            onClick={handleLogoutClick}
            className="logout-btn"
            title="Logout"
          >
            <LogoutOutlinedIcon className="nav-icon" fontSize="small" />
            <span className="nav-label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export function SidebarToggleButton({ isOpen, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="hamburger-btn"
      aria-label={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
      aria-expanded={isOpen}
    >
      <MenuIcon fontSize="small" />
    </button>
  );
}
