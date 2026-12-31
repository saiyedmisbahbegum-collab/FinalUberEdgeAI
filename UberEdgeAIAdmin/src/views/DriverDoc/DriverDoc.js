import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import CloseIcon from '@mui/icons-material/Close';
import './DriverDoc.css';
import Sidebar from '../../components/Sidebar/Sidebar';
import Topbar from '../../components/Topbar/Topbar';
import useDriverDocViewModel from '../../viewmodels/useDriverDocViewModel';
import { firebaseAuth } from '@uberedgeai/shared/firebase/web';
import DrivingLicenceCard from '../../components/DriverDocuments/Drivinglicense/DrivingLicenceCard';
import AadhaarCard from '../../components/DriverDocuments/Aadhaarcard/AadhaarCard';
import RCCard from '../../components/DriverDocuments/RCBook/RCCard';

const isPdfUrl = (url = '') => /\.pdf(\?|$)/i.test(url);

function DriverDoc() {
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const did = location.state?.did || sessionStorage.getItem('selectedDriverDid');

  const {
    driver,
    documentDetails,
    loading,
    error,
    loadDriverDocumentsPage,
    approveDriver,
    rejectDriver,
  } = useDriverDocViewModel();

  const currentStatus = driver?.registrationStatus || driver?.status || '';

  const profilePhotoUrl =
    documentDetails?.profilePhoto?.imagePath ||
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
        loadDriverDocumentsPage(did);
      }
    });

    return () => unsubscribe();
  }, [did, loadDriverDocumentsPage, navigate]);

  const formatStatus = (status) => {
    if (!status) return 'Pending';
    if (status === 'approved') return 'Verified';
    return status
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  const handleBackToDriverInfo = () => {
    navigate('/DriverInfo', { state: { did } });
  };

  const handleApprove = async () => {
    setSubmitting(true);
    try {
      const adminUid = firebaseAuth.currentUser?.uid || '';
      const ok = await approveDriver(did, adminUid);
      if (ok) {
        setShowRejectBox(false);
        setRejectReason('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    setSubmitting(true);
    try {
      const adminUid = firebaseAuth.currentUser?.uid || '';
      const ok = await rejectDriver(did, rejectReason.trim(), adminUid);
      if (ok) {
        setShowRejectBox(false);
        setRejectReason('');
      }
    } finally {
      setSubmitting(false);
    }
  };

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
          title="Driver Documents"
          subtitle="Review KYC documents, ID numbers, and profile verification"
          rightContent={
            <button
              type="button"
              className="back-btn"
              onClick={handleBackToDriverInfo}
            >
              <ArrowBackIcon fontSize="small" />
              <span>Back to Driver Details</span>
            </button>
          }
        />

        <div className="page-body">
          {error && <div className="error-box">{error}</div>}

          {loading || !driver ? (
            <div className="docs-shell center-text">
              {loading ? 'Loading driver documents...' : 'Driver not found.'}
            </div>
          ) : (
            <div className="docs-shell">
              {/* Header */}
              <div className="docs-header-row">
                <div className="docs-left-group">
                  {profilePhotoUrl && !avatarFailed ? (
                    <img
                      src={profilePhotoUrl}
                      alt={driver.name}
                      className="docs-avatar"
                      onClick={() => setPreviewImage(profilePhotoUrl)}
                      onError={() => setAvatarFailed(true)}
                    />
                  ) : (
                    <div className="docs-avatar-letter">
                      {(driver.name || 'D').charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="docs-driver-meta">
                    <div className="docs-title-row">
                      <h2 className="docs-name">{driver.name}</h2>
                      <span
                        className={`docs-status-pill ${currentStatus}`}
                      >
                        {formatStatus(currentStatus)}
                      </span>
                    </div>

                    <p className="docs-did">
                      DID: <strong>{driver.did}</strong>
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="btn-group">
                  {currentStatus !== 'rejected' && (
                    <button
                      type="button"
                      className="btn reject-btn"
                      disabled={submitting}
                      onClick={() => setShowRejectBox((prev) => !prev)}
                    >
                      <BlockOutlinedIcon fontSize="small" />
                      <span>Reject</span>
                    </button>
                  )}

                  {currentStatus !== 'approved' && (
                    <button
                      type="button"
                      className="btn approve-btn"
                      disabled={submitting}
                      onClick={handleApprove}
                    >
                      <CheckCircleOutlineOutlinedIcon fontSize="small" />
                      <span>Approve Driver</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Reject Reason Input */}
              {showRejectBox && (
                <div className="reject-panel">
                  <label className="label" htmlFor="rejectReason">
                    Rejection Reason
                  </label>
                  <div className="input-row">
                    <input
                      id="rejectReason"
                      className="input"
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Enter reason (e.g., Blurry driving licence photo)..."
                    />
                    <button
                      type="button"
                      className="btn reject-btn"
                      disabled={submitting || !rejectReason.trim()}
                      onClick={handleReject}
                    >
                      Confirm Reject
                    </button>
                  </div>
                </div>
              )}

              {currentStatus === 'rejected' && driver.registrationReason && (
                <div className="error-box">
                  <strong>Rejection Reason:</strong> {driver.registrationReason}
                </div>
              )}

              {/* 3 KYC Cards Grid (Driving Licence, Aadhaar Card, RC Card) */}
              {!documentDetails ? (
                <p className="subtitle">No KYC documents uploaded yet.</p>
              ) : (
                <div className="docs-grid">
                  <DrivingLicenceCard
                    licence={documentDetails.licence}
                    onPreview={setPreviewImage}
                  />

                  <AadhaarCard
                    aadhaar={documentDetails.aadhaar}
                    onPreview={setPreviewImage}
                  />

                  <RCCard
                    vehicleRC={documentDetails.vehicleRC}
                    onPreview={setPreviewImage}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Full-Screen Preview Modal */}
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

              {isPdfUrl(previewImage) ? (
                <iframe
                  src={previewImage}
                  title="Document Preview"
                  style={{ width: '80vw', height: '85vh', border: 0 }}
                />
              ) : (
                <img src={previewImage} alt="Preview" />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default DriverDoc;
