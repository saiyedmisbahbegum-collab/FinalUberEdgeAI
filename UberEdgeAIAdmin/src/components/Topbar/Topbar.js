import React from 'react';
import SearchIcon from '@mui/icons-material/Search';
import TuneIcon from '@mui/icons-material/Tune';
import { SidebarToggleButton } from '../Sidebar/Sidebar';
import './Topbar.css';

export default function Topbar({
  sidebarOpen,
  onToggleSidebar,
  title,
  subtitle,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  onFilterClick,
  rightContent,
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <SidebarToggleButton
          isOpen={sidebarOpen}
          onToggle={onToggleSidebar}
        />
        <div className="topbar-title-group">
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="topbar-right">
        {onSearchChange && (
          <div className="topbar-search-wrapper">
            <div className="topbar-search-box">
              <SearchIcon className="search-icon" fontSize="small" />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="topbar-search-input"
              />
            </div>
            {onFilterClick && (
              <button
                type="button"
                className="topbar-filter-btn"
                onClick={onFilterClick}
                title="Filter"
              >
                <TuneIcon fontSize="small" />
              </button>
            )}
          </div>
        )}
        {rightContent}
      </div>
    </header>
  );
}
