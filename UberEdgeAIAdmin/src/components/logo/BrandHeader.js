import React from 'react';
import './BrandHeader.css';
import LogoImage from '../../assets/logo/logo_round_dark.png';

function BrandHeader() {
  return (
    <div className="BrandHeader-Container">
      <img
        src={LogoImage}
        className="Logo-Image"
        alt="Uber EdgeAI Logo"
      />

      <h1 className="TitleText">Uber EdgeAI</h1>

      <div className="Subtitle-Row">
        <span className="Header-Indicator"></span>
        <p className="SubtitleText">Smarter Rides, Powered by AI.</p>
        <span className="Header-Indicator"></span>
      </div>
    </div>
  );
}

export default BrandHeader;
