import React from 'react';
import './ForgotPassword.css';
import BrandHeader from '../../components/logo/BrandHeader';
import shieldImage from '../../assets/ForgotPassword/ShieldImage.png';
import useForgotPasswordViewModel from '../../viewmodels/useForgotPasswordViewModel';

export default function ForgotPassword({ onBackToLogin }) {
  const {
    email,
    error,
    statusMessage,
    loading,
    handleEmailChange,
    handleSubmit,
    handleBackClick,
  } = useForgotPasswordViewModel(onBackToLogin);

  return (
    <div className="forgot-page">
      {/* Left Side */}
      <div className="left-side">
        <BrandHeader />

        <div className="shield-wrap">
          <div className="shield-glow" aria-hidden="true" />
          <img
            src={shieldImage}
            alt="Security Shield"
            className="shield-img"
          />
        </div>

        <div className="left-footer">
          <h2>Reset Your Password</h2>
          <p>
            Enter your email address and we&apos;ll send you a reset link.
          </p>
        </div>
      </div>

      {/* Right Side */}
      <div className="right-side">
        <div className="bg-glow top-right" />
        <div className="bg-glow bottom-left" />

        <div className="form-box">
          <h1>Forgot Password?</h1>
          <p className="subtitle">
            We&apos;ll send a link to reset your password
          </p>

          <form onSubmit={handleSubmit} className="forgot-form" noValidate>
            <div className="field-group">
              <div className={`input-field ${error ? 'has-error' : ''}`}>
                <span className="mail-icon" aria-hidden="true" />

                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  disabled={loading}
                />
              </div>

              {error && <span className="error-msg">{error}</span>}
              {statusMessage && (
                <span className="success-msg">{statusMessage}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="submit-btn"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>

          <a href="/" onClick={handleBackClick} className="back-link">
            <span className="arrow-icon" aria-hidden="true" />
            <span>Back to Login</span>
          </a>
        </div>
      </div>
    </div>
  );
}
