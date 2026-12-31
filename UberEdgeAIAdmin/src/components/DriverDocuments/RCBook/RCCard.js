import React from 'react';
import './RCCard.css';

// Material Icons
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import QrCode2Icon from '@mui/icons-material/QrCode2';

const isPdfUrl = (url = '') => /\.pdf(\?|$)/i.test(url);

function RcSideCard({ title, url, onPreview }) {
  return (
    <div className="RCCard-Box">
      <div className="RCCard-Top">
        <h4 className="RCCard-Title">{title}</h4>
        <span className="RCCard-Tag uploaded">Photo Upload</span>
      </div>

      <div
        className="RCCard-ImgBox"
        onClick={() => url && onPreview?.(url)}
      >
        {url ? (
          isPdfUrl(url) ? (
            <iframe
              src={`${url}#toolbar=0&navpanes=0`}
              title={title}
              style={{ pointerEvents: 'none' }}
            />
          ) : (
            <img src={url} alt={title} />
          )
        ) : null}

        {url && (
          <span className="RCCard-ImgTag">
            <ZoomInIcon sx={{ fontSize: 14 }} /> View
          </span>
        )}
      </div>
    </div>
  );
}

function RCCard({ vehicleRC = {}, onPreview }) {
  const isDocUpload =
    vehicleRC.verificationMode === 'document' ||
    Boolean(vehicleRC.frontImagePath || vehicleRC.backImagePath);

  if (isDocUpload) {
    return (
      <>
        <RcSideCard
          title="Vehicle RC (Front)"
          url={vehicleRC.frontImagePath}
          onPreview={onPreview}
        />
        <RcSideCard
          title="Vehicle RC (Back)"
          url={vehicleRC.backImagePath}
          onPreview={onPreview}
        />
      </>
    );
  }

  return (
    <div className="RCCard-Box">
      <div className="RCCard-Top">
        <h4 className="RCCard-Title">Vehicle RC (Front)</h4>
        <span className="RCCard-Tag">ID Number</span>
      </div>

      <div className="RCCard-Mock">
        <div className="RCCard-MockHeader">
          <DirectionsCarOutlinedIcon sx={{ fontSize: 22, color: '#1F6E52' }} />
          <div className="RCCard-HeaderBar">
            <span className="RCCard-HeaderBarText">
              REGISTRATION CERTIFICATE
            </span>
          </div>
          <ConfirmationNumberOutlinedIcon
            sx={{ fontSize: 20, color: '#1F6E52' }}
          />
        </div>

        <div className="RCCard-MockBody">
          <div className="RCCard-PhotoPlaceholder">
            <DirectionsCarOutlinedIcon sx={{ fontSize: 28, color: '#1F6E52' }} />
          </div>

          <div className="RCCard-Details">
            <div className="RCCard-TextLineLong" />
            <div className="RCCard-TextLineShort" />
            <span className="RCCard-Number">
              {vehicleRC.number ? vehicleRC.number.toUpperCase() : 'NOT PROVIDED'}
            </span>
          </div>

          <QrCode2Icon sx={{ fontSize: 38, color: '#1F6E52' }} />
        </div>
      </div>
    </div>
  );
}

export default RCCard;
