import React from 'react';
import './Login.css';
import LoginLeftImage from '../../assets/login/login_left.jpg';
import BrandHeader from '../../components/logo/BrandHeader';
import LoginForm from '../../components/login/LoginForm';
import useLoginViewModel from '../../viewmodels/useLoginViewModel';

function Login() {
  const loginVM = useLoginViewModel();

  return (
    <div className="Login-Container">
      <div className="Login-LeftContainer">
        <img
          src={LoginLeftImage}
          alt="Uber EdgeAI Admin Portal"
          className="Login-LeftImage"
        />
        <div className="Login-BrandOverlay">
          <BrandHeader />
        </div>
      </div>

      <div className="Login-RightContainer">
        <LoginForm {...loginVM} />
      </div>
    </div>
  );
}

export default Login;
