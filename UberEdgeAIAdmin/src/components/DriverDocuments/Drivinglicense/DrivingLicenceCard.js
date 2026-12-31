import React from 'react';
import './DrivingLicenceCard.css';

// Material Icons
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import QrCode2Icon from '@mui/icons-material/QrCode2';

const isPdfUrl = (url = '') => /\.pdf(\?|$)/i.test(url);

function DlSideCard({ title, url, onPreview }) {
  return (
    <div className="DrivingLicenceCard-Box">
      <div className="DrivingLicenceCard-Top">
        <h4 className="DrivingLicenceCard-Title">{title}</h4>
        <span className="DrivingLicenceCard-Tag uploaded">Photo Upload</span>
      </div>

      <div
        className="DrivingLicenceCard-ImgBox"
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
          <span className="DrivingLicenceCard-ImgTag">
            <ZoomInIcon sx={{ fontSize: 14 }} /> View
          </span>
        )}
      </div>
    </div>
  );
}

function DrivingLicenceCard({ licence = {}, onPreview }) {
  const isDocUpload =
    licence.verificationMode === 'document' ||
    Boolean(licence.frontImagePath || licence.backImagePath);

  if (isDocUpload) {
    return (
      <>
        <DlSideCard
          title="Driving Licence (Front)"
          url={licence.frontImagePath}
          onPreview={onPreview}
        />
        <DlSideCard
          title="Driving Licence (Back)"
          url={licence.backImagePath}
          onPreview={onPreview}
        />
      </>
    );
  }

  return (
    <div className="DrivingLicenceCard-Box">
      <div className="DrivingLicenceCard-Top">
        <h4 className="DrivingLicenceCard-Title">Driving Licence (Front)</h4>
        <span className="DrivingLicenceCard-Tag">ID Number</span>
      </div>

      <div className="DrivingLicenceCard-Mock">
        <div className="DrivingLicenceCard-MockHeader">
          <DirectionsCarOutlinedIcon sx={{ fontSize: 22, color: '#2B548A' }} />
          <div className="DrivingLicenceCard-HeaderBar">
            <span className="DrivingLicenceCard-HeaderBarText">
              DRIVING LICENCE
            </span>
          </div>
          <VerifiedUserOutlinedIcon sx={{ fontSize: 20, color: '#2B548A' }} />
        </div>

        <div className="DrivingLicenceCard-MockBody">
          <div className="DrivingLicenceCard-PhotoPlaceholder">
            <div className="DrivingLicenceCard-GoldChip" />
          </div>

          <div className="DrivingLicenceCard-Details">
            <div className="DrivingLicenceCard-TextLineLong" />
            <span className="DrivingLicenceCard-Number">
              {licence.number ? licence.number.toUpperCase() : 'NOT PROVIDED'}
            </span>
            {licence.dob && (
              <span className="DrivingLicenceCard-Dob">DOB: {licence.dob}</span>
            )}
          </div>

          <QrCode2Icon sx={{ fontSize: 38, color: '#2B548A' }} />
        </div>
      </div>
    </div>
  );
}

export default DrivingLicenceCard;
