import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './DriverInfo.css';

// Material Icons
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import StarIcon from '@mui/icons-material/Star';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import CloseIcon from '@mui/icons-material/Close';

import Sidebar from '../../components/Sidebar/Sidebar';
import Topbar from '../../components/Topbar/Topbar';
import useDriverInfoViewModel from '../../viewmodels/useDriverInfoViewModel';
import { firebaseAuth } from '@uberedgeai/shared/firebase/web';

const TABS = [
  { key: 'profile', label: 'Profile' },
  { key: 'documents', label: 'Documents' },
  { key: 'trips', label: 'Trips' },
  { key: 'earnings', label: 'Earnings' },
  { key: 'activity', label: 'Activity' },
];

function DriverInfo() {
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [previewImage, setPreviewImage] = useState(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const did = location.state?.did || sessionStorage.getItem('selectedDriverDid');

  const {
    driver,
    joinedOnText,
    experienceText,
    vehicleNo,
    licenseNo,
    loading,
    error,
    fetchDriverDetails,
  } = useDriverInfoViewModel();

  const currentStatus = driver?.registrationStatus || driver?.status || '';

  const profilePhotoUrl =
    driver?.profilePhotoUrl ||
    driver?.documents?.profilePhotoPath ||
    '';

  useEffect(() => {
    setAvatarFailed(false);
  }, [profilePhotoUrl]);

  useEffect(() => {
    if (!did) {
      navigate('/DriverManagement', { replace: true });
      return;
    }

    sessionStorage.setItem('selectedDriverDid', did);

    const unsubscribe = firebaseAuth.onAuthStateChanged((user) => {
      if (user) {
        fetchDriverDetails(did);
      }
    });

    return () => unsubscribe();
  }, [did, fetchDriverDetails, navigate]);

  const formatStatus = (status) => {
    if (!status) return 'Pending';
    if (status === 'approved') return 'Active';
    return status
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  const handleTabClick = (tabKey) => {
    if (tabKey === 'documents') {
      const targetDid = driver?.did || did;
      sessionStorage.setItem('selectedDriverDid', targetDid);
      navigate('/DriverDocuments', { state: { did: targetDid } });
      return;
    }
    setActiveTab(tabKey);
  };

  const locationText =
    [driver?.city, driver?.state]
      .filter((v) => v && v !== '—')
      .join(', ') || '—';

  const ratingText = driver?.rating
    ? `${Number(driver.rating).toFixed(1)} (${driver.totalTrips || 0} trips)`
    : `0.0 (${driver?.totalTrips || 0} trips)`;

  return (
    <div className="dashboard-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
      />

      <main className="dashboard-main">
        <Topbar
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          title="Driver Details"
          subtitle="Review driver profile, vehicle details, and account status"
          rightContent={
            <button
              type="button"
              className="back-btn"
              onClick={() => navigate('/DriverManagement')}
            >
              <ArrowBackIcon fontSize="small" />
              <span>Back to Drivers</span>
            </button>
          }
        />

        <div className="page-body">
          {error && <div className="error-box">{error}</div>}

          {loading || !driver ? (
            <div className="DriverInfo-Shell center-text">
              {loading ? 'Loading driver details...' : 'Driver not found.'}
            </div>
          ) : (
            <div className="DriverInfo-Shell">
              {/* Header (Status display only — no status updates here) */}
              <div className="DriverInfo-HeaderRow">
                <div className="DriverInfo-LeftGroup">
                  {profilePhotoUrl && !avatarFailed ? (
                    <img
                      src={profilePhotoUrl}
                      alt={driver.name}
                      className="DriverInfo-Avatar"
                      onClick={() => setPreviewImage(profilePhotoUrl)}
                      onError={() => setAvatarFailed(true)}
                    />
                  ) : (
                    <div className="DriverInfo-AvatarLetter">
                      {(driver.name || 'D').charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="DriverInfo-Meta">
                    <div className="DriverInfo-TitleRow">
                      <h2 className="DriverInfo-Name">{driver.name}</h2>
                      <span
                        className={`DriverInfo-StatusBadge ${currentStatus}`}
                      >
                        {formatStatus(currentStatus)}
                      </span>
                    </div>

                    <p className="DriverInfo-MetaLine">
                      DID: <strong>{driver.did}</strong>
                    </p>
                    <p className="DriverInfo-MetaLine">
                      <PhoneOutlinedIcon sx={{ fontSize: 15 }} />
                      <span>{driver.phone || driver.phoneNumber || '—'}</span>
                    </p>
                    <p className="DriverInfo-MetaLine">
                      <LocationOnOutlinedIcon sx={{ fontSize: 15 }} />
                      <span>{locationText}</span>
                    </p>
                  </div>
                </div>
              </div>

              {currentStatus === 'rejected' && driver.registrationReason && (
                <div className="error-box">
                  <strong>Rejection Reason:</strong> {driver.registrationReason}
                </div>
              )}

              {/* Tabs */}
              <div className="DriverInfo-TabBar">
                {TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`DriverInfo-TabPill ${
                      activeTab === tab.key ? 'active' : ''
                    }`}
                    onClick={() => handleTabClick(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Profile Details Grid */}
              {activeTab === 'profile' && (
                <div className="DriverInfo-ProfileGrid">
                  <div className="DriverInfo-InfoCol">
                    <div className="DriverInfo-InfoItem">
                      <span className="DriverInfo-InfoIcon">
                        <DirectionsCarOutlinedIcon fontSize="small" />
                      </span>
                      <div className="DriverInfo-InfoText">
                        <span className="DriverInfo-InfoLabel">Vehicle Type</span>
                        <strong className="DriverInfo-InfoValue">
                          {driver.vehicleType || '—'}
                        </strong>
                      </div>
                    </div>

                    <div className="DriverInfo-InfoItem">
                      <span className="DriverInfo-InfoIcon">
                        <ConfirmationNumberOutlinedIcon fontSize="small" />
                      </span>
                      <div className="DriverInfo-InfoText">
                        <span className="DriverInfo-InfoLabel">Vehicle No.</span>
                        <strong className="DriverInfo-InfoValue">
                          {vehicleNo}
                        </strong>
                      </div>
                    </div>

                    <div className="DriverInfo-InfoItem">
                      <span className="DriverInfo-InfoIcon">
                        <BadgeOutlinedIcon fontSize="small" />
                      </span>
                      <div className="DriverInfo-InfoText">
                        <span className="DriverInfo-InfoLabel">License No.</span>
                        <strong className="DriverInfo-InfoValue">
                          {licenseNo}
                        </strong>
                      </div>
                    </div>

                    <div className="DriverInfo-InfoItem">
                      <span className="DriverInfo-InfoIcon">
                        <CalendarTodayOutlinedIcon fontSize="small" />
                      </span>
                      <div className="DriverInfo-InfoText">
                        <span className="DriverInfo-InfoLabel">Joined On</span>
                        <strong className="DriverInfo-InfoValue">
                          {joinedOnText}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="DriverInfo-InfoCol">
                    <div className="DriverInfo-InfoItem">
                      <span className="DriverInfo-InfoIcon">
                        <WorkOutlineOutlinedIcon fontSize="small" />
                      </span>
                      <div className="DriverInfo-InfoText">
                        <span className="DriverInfo-InfoLabel">Experience</span>
                        <strong className="DriverInfo-InfoValue">
                          {experienceText}
                        </strong>
                      </div>
                    </div>

                    <div className="DriverInfo-InfoItem">
                      <span className="DriverInfo-InfoIcon">
                        <StarIcon fontSize="small" className="DriverInfo-Star" />
                      </span>
                      <div className="DriverInfo-InfoText">
                        <span className="DriverInfo-InfoLabel">Rating</span>
                        <strong className="DriverInfo-InfoValue">
                          {ratingText}
                        </strong>
                      </div>
                    </div>

                    <div className="DriverInfo-InfoItem">
                      <span className="DriverInfo-InfoIcon">
                        <FiberManualRecordIcon
                          sx={{ fontSize: 12 }}
                          className={
                            driver.isAvailable
                              ? 'DriverInfo-DotOnline'
                              : 'DriverInfo-DotOffline'
                          }
                        />
                      </span>
                      <div className="DriverInfo-InfoText">
                        <span className="DriverInfo-InfoLabel">Availability</span>
                        <strong className="DriverInfo-InfoValue">
                          {driver.isAvailable ? 'Online' : 'Offline'}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {(activeTab === 'trips' ||
                activeTab === 'earnings' ||
                activeTab === 'activity') && (
                <div className="DriverInfo-EmptyTab">
                  <p>
                    {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} data
                    will appear here once the rides module is connected.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Full-Screen Avatar Preview Modal */}
        {previewImage && (
          <div className="modal" onClick={() => setPreviewImage(null)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="close-btn"
                onClick={() => setPreviewImage(null)}
              >
                <CloseIcon fontSize="small" />
              </button>
              <img src={previewImage} alt="Preview" />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default DriverInfo;
