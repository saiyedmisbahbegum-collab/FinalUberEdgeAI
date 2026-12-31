import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import './DriverManagement.css';
import Sidebar from '../../components/Sidebar/Sidebar';
import Topbar from '../../components/Topbar/Topbar';
import useDriverManagementViewModel from '../../viewmodels/useDriverManagementViewModel';
import { firebaseAuth } from '@uberedgeai/shared/firebase/web';

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'approved', label: 'Approved' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'rejected', label: 'Rejected' },
];

export default function DriverManagement({ onLogout }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openMenuDid, setOpenMenuDid] = useState(null);

  const {
    drivers,
    filteredDrivers,
    counts,
    loading,
    error,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    selectedIds,
    toggleSelectAll,
    toggleSelectOne,
    fetchAllDrivers,
    approveDriver,
    rejectDriver,
  } = useDriverManagementViewModel();

  useEffect(() => {
    const handleClickOutside = () => setOpenMenuDid(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleViewDriver = (did) => {
    sessionStorage.setItem('selectedDriverDid', did);
    navigate('/DriveInfo', { state: { did } });
  };

  const handleViewDocuments = (did) => {
    sessionStorage.setItem('selectedDriverDid', did);
    navigate('/DriverDocuments', { state: { did } });
  };

  const formatStatusLabel = (status) => {
    if (!status) return 'Unknown';
    return status
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <div className="dashboard-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
        onLogout={onLogout}
      />

      <main className="dashboard-main">
        <Topbar
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          title="Drivers"
          subtitle="Manage all drivers"
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search by name, phone, DID or city..."
          onFilterClick={fetchAllDrivers}
        />

        <div className="driver-content">
          {/* Status Filter Tabs */}
          <div className="driver-tabs">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`driver-tab ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label} ({counts[tab.key] || 0})
              </button>
            ))}
          </div>

          {error && <div className="driver-error-banner">{error}</div>}

          {/* Driver Table Card */}
          <div className="driver-table-card">
            <table className="driver-table">
              <thead>
                <tr>
                  <th>
                    <input
                      className="driver-checkbox"
                      type="checkbox"
                      checked={
                        filteredDrivers.length > 0 &&
                        selectedIds.length === filteredDrivers.length
                      }
                      onChange={(e) => toggleSelectAll(e.target.checked)}
                    />
                  </th>
                  <th>Driver</th>
                  <th>DID</th>
                  <th>Phone</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '24px' }}>
                      Loading drivers...
                    </td>
                  </tr>
                ) : filteredDrivers.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '24px' }}>
                      No drivers found.
                    </td>
                  </tr>
                ) : (
                  filteredDrivers.map((driver) => {
                    const currentStatus =
                      driver.registrationStatus || driver.status || '';
                    const adminUid = firebaseAuth.currentUser?.uid || '';

                    return (
                      <tr
                        key={driver.did}
                        className="driver-row-clickable"
                        onClick={() => handleViewDriver(driver.did)}
                      >
                        <td onClick={(e) => e.stopPropagation()}>
                          <input
                            className="driver-checkbox"
                            type="checkbox"
                            checked={selectedIds.includes(driver.did)}
                            onChange={() => toggleSelectOne(driver.did)}
                          />
                        </td>
                        <td>
                          <div className="driver-cell">
                            {driver.profilePhoto ? (
                              <img
                                src={driver.profilePhoto}
                                alt={driver.name}
                                className="driver-avatar"
                              />
                            ) : (
                              <div className="driver-avatar-fallback">
                                {(driver.name || 'D').charAt(0).toUpperCase()}
                              </div>
                            )}
                            <span className="driver-name">{driver.name}</span>
                          </div>
                        </td>
                        <td>{driver.did}</td>
                        <td>{driver.phone}</td>
                        <td>{driver.city}</td>
                        <td>
                          <span
                            className={`status-pill status-${currentStatus.toLowerCase()}`}
                          >
                            {formatStatusLabel(currentStatus)}
                          </span>
                        </td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <div className="action-menu-wrapper">
                            <button
                              type="button"
                              className="action-trigger-btn"
                              title="Actions"
                              onClick={() =>
                                setOpenMenuDid((prev) =>
                                  prev === driver.did ? null : driver.did
                                )
                              }
                            >
                              <MoreVertIcon fontSize="small" />
                            </button>
                            {openMenuDid === driver.did && (
                              <div className="action-dropdown">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuDid(null);
                                    handleViewDriver(driver.did);
                                  }}
                                >
                                  <VisibilityOutlinedIcon fontSize="small" />
                                  <span>View Details</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuDid(null);
                                    handleViewDocuments(driver.did);
                                  }}
                                >
                                  <BadgeOutlinedIcon fontSize="small" />
                                  <span>Verify Documents</span>
                                </button>

                                {currentStatus !== 'approved' && (
                                  <button
                                    type="button"
                                    className="menu-approve"
                                    onClick={() => {
                                      setOpenMenuDid(null);
                                      approveDriver(driver.did, adminUid);
                                    }}
                                  >
                                    <CheckCircleOutlineOutlinedIcon fontSize="small" />
                                    <span>Approve</span>
                                  </button>
                                )}

                                {currentStatus !== 'rejected' && (
                                  <button
                                    type="button"
                                    className="menu-reject"
                                    onClick={() => {
                                      setOpenMenuDid(null);
                                      rejectDriver(driver.did, '', adminUid);
                                    }}
                                  >
                                    <BlockOutlinedIcon fontSize="small" />
                                    <span>Reject</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            <div className="driver-table-footer">
              <span>
                Showing {filteredDrivers.length} of {drivers.length} drivers
              </span>
              <div className="pagination">
                <button type="button" title="Previous">
                  <ArrowBackIcon sx={{ fontSize: 15 }} />
                </button>
                <button type="button" className="active">
                  1
                </button>
                <button type="button">2</button>
                <button type="button">3</button>
                <span>...</span>
                <button type="button" title="Next">
                  <ArrowForwardIcon sx={{ fontSize: 15 }} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
