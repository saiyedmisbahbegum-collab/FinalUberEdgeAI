import React, { useState } from 'react';
import './Dashboard.css';
import Sidebar, { SidebarToggleButton } from '../../components/Sidebar/Sidebar';

const KPI_DATA = [
  { label: 'Total Rides', value: '24,892', trend: '+12.4%', isUp: true, badge: 'R' },
  { label: 'Active Drivers', value: '1,428', trend: '+8.2%', isUp: true, badge: 'D' },
  { label: 'Total Revenue', value: '$184,520', trend: '+15.8%', isUp: true, badge: '$' },
  { label: 'Pending Issues', value: '19', trend: '-4.1%', isUp: false, badge: '!' },
];

const WEEKLY_RIDES = [
  { day: 'Mon', height: '58%' },
  { day: 'Tue', height: '74%' },
  { day: 'Wed', height: '65%' },
  { day: 'Thu', height: '88%' },
  { day: 'Fri', height: '95%' },
  { day: 'Sat', height: '82%' },
  { day: 'Sun', height: '68%' },
];

const RECENT_RIDES = [
  { id: '#RD-9041', rider: 'Aarav Patel', driver: 'Vikram Singh', route: 'Airport T2 → Downtown', fare: '$34.50', status: 'Completed' },
  { id: '#RD-9042', rider: 'Neha Sharma', driver: 'Rohan Desai', route: 'Tech Park → Westside', fare: '$18.20', status: 'Active' },
  { id: '#RD-9043', rider: 'Kabir Mehta', driver: 'Arjun Verma', route: 'Central Mall → Station', fare: '$12.00', status: 'Completed' },
  { id: '#RD-9044', rider: 'Priya Nair', driver: 'Suresh Kumar', route: 'Greenfield → City Center', fare: '$24.80', status: 'Cancelled' },
];

export default function Dashboard ({ onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('dashboard');

  return (
    <div className="dashboard-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
        activeMenu={activeMenu}
        onSelectMenu={setActiveMenu}
        onLogout={onLogout}
      />

      <main className="dashboard-main">
        {/* Top Header */}
        <header className="topbar">
          <div className="topbar-left">
            <SidebarToggleButton
              isOpen={sidebarOpen}
              onToggle={() => setSidebarOpen((prev) => !prev)}
            />
            <h1 className="page-title">Dashboard</h1>
          </div>

          <div className="topbar-right">
            <div className="search-box">
              <span className="search-icon" aria-hidden="true" />
              <input type="text" placeholder="Search rides, drivers..." />
            </div>

            <button type="button" className="notif-btn" aria-label="Notifications">
              <span className="bell-icon" aria-hidden="true" />
              <span className="notif-dot" />
            </button>

            <div className="admin-profile">
              <div className="admin-avatar">A</div>
              <div className="admin-info">
                <span className="admin-name">Admin User</span>
                <span className="admin-role">Super Admin</span>
              </div>
            </div>
          </div>
        </header>

      </main>
    </div>
  );
}
