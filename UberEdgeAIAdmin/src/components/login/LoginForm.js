import React from 'react';
import './LoginForm.css';

// Material Icons
import MailOutlinedIcon from '@mui/icons-material/MailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import HomeIcon from '@mui/icons-material/Home';

function LoginForm({
  email = '',
  password = '',
  showPassword = false,
  rememberMe = false,
  loading = false,
  error = null,
  handleEmailChange,
  handlePasswordChange,
  toggleShowPassword,
  toggleRememberMe,
  onSubmitLogin,
  onForgotPasswordClick,
  onBackToAppClick,
}) {
  return (
    <div className="LoginForm-Box">
      <h1 className="LoginForm-Title">Admin Login</h1>
      <p className="LoginForm-Subtitle">Sign in to your admin account</p>

      {error && (
        <div
          className="LoginForm-Error"
          style={{
            color: '#dc2626',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            padding: '10px 12px',
            fontSize: '13px',
            marginBottom: '14px',
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={onSubmitLogin} className="LoginForm-Form">
        <div className="LoginForm-InputGroup">
          <span className="LoginForm-InputIcon">
            <MailOutlinedIcon fontSize="small" />
          </span>
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => handleEmailChange?.(e.target.value)}
            disabled={loading}
            required
          />
        </div>

        <div className="LoginForm-InputGroup">
          <span className="LoginForm-InputIcon">
            <LockOutlinedIcon fontSize="small" />
          </span>
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            value={password}
            onChange={(e) => handlePasswordChange?.(e.target.value)}
            disabled={loading}
            required
          />
          <button
            type="button"
            className="LoginForm-ToggleBtn"
            onClick={toggleShowPassword}
            disabled={loading}
            aria-label="Toggle password visibility"
          >
            {showPassword ? (
              <VisibilityOutlinedIcon fontSize="small" />
            ) : (
              <VisibilityOffOutlinedIcon fontSize="small" />
            )}
          </button>
        </div>

        <div className="LoginForm-Options">
          <label className="LoginForm-Remember">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => toggleRememberMe?.(e.target.checked)}
              disabled={loading}
            />
            <span>Remember Me</span>
          </label>
          <a
            href="/forgot-password"
            onClick={onForgotPasswordClick}
            className="LoginForm-ForgotLink"
          >
            Forgot Password?
          </a>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="LoginForm-SubmitBtn"
          style={{ opacity: loading ? 0.7 : 1 }}
        >
          <span>{loading ? 'Logging in...' : 'Login'}</span>
          {!loading && <ArrowForwardIcon fontSize="small" />}
        </button>
      </form>

      <div className="LoginForm-Divider">
        <span>or</span>
      </div>

      <a
        href="/"
        onClick={onBackToAppClick}
        className="LoginForm-BackLink"
      >
        <HomeIcon fontSize="small" />
        <span>Back to App</span>
      </a>
    </div>
  );
}

export default LoginForm;
