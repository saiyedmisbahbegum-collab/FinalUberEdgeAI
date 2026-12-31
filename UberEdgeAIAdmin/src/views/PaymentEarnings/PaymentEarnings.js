import React, { useState } from 'react';
import './PaymentEarnings.css';
import Sidebar, { SidebarToggleButton } from '../../components/Sidebar/Sidebar';

export default function PaymentEarnings({ onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="dashboard-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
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
            <h1 className="page-title">Payment & Earnings</h1>
          </div>

        </header>

        {/* Add your Driver Management table / cards below */}
      </main>
    </div>
  );
}
