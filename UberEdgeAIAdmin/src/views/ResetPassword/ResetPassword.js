import React from 'react';
import './ResetPassword.css';
import LoginLeftImage from '../../assets/login/login_left.jpg';
import BrandHeader from '../../components/logo/BrandHeader';

// Material Icons
import MailOutlinedIcon from '@mui/icons-material/MailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import useResetPasswordViewModel from '../../viewmodels/useResetPasswordViewModel';

function ResetPassword() {
  const {
    verifiedEmail,
    verifyingCode,
    codeError,
    newPassword,
    confirmPassword,
    showNewPassword,
    showConfirmPassword,
    loading,
    error,
    successMessage,
    handleNewPasswordChange,
    handleConfirmPasswordChange,
    toggleShowNewPassword,
    toggleShowConfirmPassword,
    handleResetSubmit,
    onBackToLoginClick,
    onRequestNewLinkClick,
  } = useResetPasswordViewModel();

  return (
    <div className="ResetPassword-Container">
      {/* Left Side Image & Brand Header */}
      <div className="ResetPassword-LeftContainer">
        <img
          src={LoginLeftImage}
          alt="Uber EdgeAI Admin Portal"
          className="ResetPassword-LeftImage"
        />
        <div className="ResetPassword-BrandOverlay">
          <BrandHeader />
        </div>
      </div>

      {/* Right Side Reset Password Form */}
      <div className="ResetPassword-RightContainer">
        <div className="ResetPassword-Box">
          <h1 className="ResetPassword-Title">Reset Password</h1>
          <p className="ResetPassword-Subtitle">
            Create a new password for your admin account
          </p>

          {verifyingCode ? (
            <p className="ResetPassword-StatusText">Verifying reset link...</p>
          ) : codeError ? (
            <div>
              <div className="ResetPassword-ErrorBanner">{codeError}</div>

              <button
                type="button"
                onClick={onRequestNewLinkClick}
                className="ResetPassword-SubmitBtn"
              >
                <span>Request New Link</span>
                <ArrowForwardIcon fontSize="small" />
              </button>
            </div>
          ) : (
            <>
              {error && (
                <div className="ResetPassword-ErrorBanner">{error}</div>
              )}

              {successMessage && (
                <div className="ResetPassword-SuccessBanner">
                  {successMessage}
                </div>
              )}

              <form
                onSubmit={handleResetSubmit}
                className="ResetPassword-Form"
              >
                {/* Disabled Email Box (Display Only) */}
                <div className="ResetPassword-InputGroup ResetPassword-InputGroup--disabled">
                  <span className="ResetPassword-InputIcon">
                    <MailOutlinedIcon fontSize="small" />
                  </span>
                  <input
                    type="email"
                    value={verifiedEmail}
                    disabled
                    readOnly
                  />
                </div>

                {/* New Password Input */}
                <div className="ResetPassword-InputGroup">
                  <span className="ResetPassword-InputIcon">
                    <LockOutlinedIcon fontSize="small" />
                  </span>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => handleNewPasswordChange(e.target.value)}
                    disabled={loading}
                    required
                  />
                  <button
                    type="button"
                    className="ResetPassword-ToggleBtn"
                    onClick={toggleShowNewPassword}
                    disabled={loading}
                    aria-label="Toggle new password visibility"
                  >
                    {showNewPassword ? (
                      <VisibilityOutlinedIcon fontSize="small" />
                    ) : (
                      <VisibilityOffOutlinedIcon fontSize="small" />
                    )}
                  </button>
                </div>

                {/* Confirm Password Input */}
                <div className="ResetPassword-InputGroup">
                  <span className="ResetPassword-InputIcon">
                    <LockOutlinedIcon fontSize="small" />
                  </span>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) =>
                      handleConfirmPasswordChange(e.target.value)
                    }
                    disabled={loading}
                    required
                  />
                  <button
                    type="button"
                    className="ResetPassword-ToggleBtn"
                    onClick={toggleShowConfirmPassword}
                    disabled={loading}
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? (
                      <VisibilityOutlinedIcon fontSize="small" />
                    ) : (
                      <VisibilityOffOutlinedIcon fontSize="small" />
                    )}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="ResetPassword-SubmitBtn"
                >
                  <span>
                    {loading ? 'Updating Password...' : 'Update Password'}
                  </span>
                  {!loading && <ArrowForwardIcon fontSize="small" />}
                </button>
              </form>
            </>
          )}

          <div className="ResetPassword-Divider">
            <span>or</span>
          </div>

          <a
            href="/"
            onClick={onBackToLoginClick}
            className="ResetPassword-BackLink"
          >
            <ArrowBackIcon fontSize="small" />
            <span>Back to Login</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
