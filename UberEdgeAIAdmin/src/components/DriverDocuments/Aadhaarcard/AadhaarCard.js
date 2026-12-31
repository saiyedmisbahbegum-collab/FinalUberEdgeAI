import React from 'react';
import './AadhaarCard.css';

// Material Icons
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';

const isPdfUrl = (url = '') => /\.pdf(\?|$)/i.test(url);

const formatAadhaarNumber = (num = '') => {
  const digits = String(num).replace(/\s+/g, '');
  if (!digits) return '';
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
};

function AadhaarSideCard({ title, url, onPreview }) {
  return (
    <div className="AadhaarCard-Box">
      <div className="AadhaarCard-Top">
        <h4 className="AadhaarCard-Title">{title}</h4>
        <span className="AadhaarCard-Tag uploaded">Photo Upload</span>
      </div>

      <div
        className="AadhaarCard-ImgBox"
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
          <span className="AadhaarCard-ImgTag">
            <ZoomInIcon sx={{ fontSize: 14 }} /> View
          </span>
        )}
      </div>
    </div>
  );
}

function AadhaarCard({ aadhaar = {}, onPreview }) {
  const isDocUpload =
    aadhaar.verificationMode === 'document' ||
    Boolean(aadhaar.frontImagePath || aadhaar.backImagePath);
  const formattedNumber = formatAadhaarNumber(aadhaar.number);

  if (isDocUpload) {
    return (
      <>
        <AadhaarSideCard
          title="Aadhaar Card (Front)"
          url={aadhaar.frontImagePath}
          onPreview={onPreview}
        />
        <AadhaarSideCard
          title="Aadhaar Card (Back)"
          url={aadhaar.backImagePath}
          onPreview={onPreview}
        />
      </>
    );
  }

  return (
    <div className="AadhaarCard-Box">
      <div className="AadhaarCard-Top">
        <h4 className="AadhaarCard-Title">Aadhaar Card (Front)</h4>
        <span className="AadhaarCard-Tag">ID Number</span>
      </div>

      <div className="AadhaarCard-Mock">
        <div className="AadhaarCard-MockHeader">
          <ShieldOutlinedIcon sx={{ fontSize: 22, color: '#3B4963' }} />
          <div className="AadhaarCard-TricolorBar">
            <div
              className="AadhaarCard-BarSegment"
              style={{ backgroundColor: '#FF9933' }}
            />
            <div
              className="AadhaarCard-BarSegment"
              style={{ backgroundColor: '#FFFFFF' }}
            />
            <div
              className="AadhaarCard-BarSegment"
              style={{ backgroundColor: '#138808' }}
            />
          </div>
          <FingerprintIcon sx={{ fontSize: 22, color: '#D9534F' }} />
        </div>

        <div className="AadhaarCard-MockBody">
          <div className="AadhaarCard-PhotoPlaceholder">
            <BadgeOutlinedIcon sx={{ fontSize: 28, color: '#4A607A' }} />
          </div>

          <div className="AadhaarCard-Details">
            <div className="AadhaarCard-TextLineLong" />
            <div className="AadhaarCard-TextLineShort" />
            <span className="AadhaarCard-MaskedNumber">
              {formattedNumber || 'XXXX XXXX XXXX'}
            </span>
          </div>

          <QrCode2Icon sx={{ fontSize: 38, color: '#3B4963' }} />
        </div>
      </div>
    </div>
  );
}

export default AadhaarCard;
