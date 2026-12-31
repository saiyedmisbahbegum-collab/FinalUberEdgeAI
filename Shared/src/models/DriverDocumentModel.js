const resolveDocumentSection = ({
  verificationMode = null,
  number = '',
  dob = '',
  frontImagePath = '',
  backImagePath = '',
  status = null,
  rejectionReason = '',
  includeDob = false,
} = {}) => {
  const cleanNumber = String(number || '').trim();
  const hasPhotos = Boolean(frontImagePath && backImagePath);

  let mode = verificationMode;
  if (!mode) {
    if (hasPhotos) mode = 'document';
    else if (cleanNumber) mode = 'number';
    else mode = 'none';
  }

  const baseSection = {
    verificationMode: mode,
    number: mode === 'number' ? cleanNumber : '',
    ...(includeDob ? { dob: mode === 'number' ? String(dob || '') : '' } : {}),
    frontImagePath: mode === 'document' ? frontImagePath : '',
    backImagePath: mode === 'document' ? backImagePath : '',
    status: status || (mode !== 'none' ? 'pending' : 'not_submitted'),
    rejectionReason: rejectionReason || '',
  };

  return baseSection;
};

class DriverDocumentModel {
  constructor({
    did = '',
    uid = '',

    licenceVerificationMode = null,
    licenceNumber = '',
    licenceDob = '',
    licenceFrontImagePath = '',
    licenceBackImagePath = '',
    licenceStatus = null,
    licenceRejectionReason = '',

    aadhaarVerificationMode = null,
    aadhaarNumber = '',
    aadhaarFrontImagePath = '',
    aadhaarBackImagePath = '',
    aadhaarStatus = null,
    aadhaarRejectionReason = '',

    rcVerificationMode = null,
    rcNumber = '',
    rcFrontImagePath = '',
    rcBackImagePath = '',
    rcStatus = null,
    rcRejectionReason = '',

    profilePhotoPath = '',
    profilePhotoStatus = null,
    profilePhotoRejectionReason = '',

    overallStatus = 'pending',
    submittedAt = null,
    updatedAt = null,
  } = {}) {
    this.did = did;
    this.uid = uid;

    this.licence = resolveDocumentSection({
      verificationMode: licenceVerificationMode,
      number: licenceNumber,
      dob: licenceDob,
      frontImagePath: licenceFrontImagePath,
      backImagePath: licenceBackImagePath,
      status: licenceStatus,
      rejectionReason: licenceRejectionReason,
      includeDob: true,
    });

    this.aadhaar = resolveDocumentSection({
      verificationMode: aadhaarVerificationMode,
      number: aadhaarNumber,
      frontImagePath: aadhaarFrontImagePath,
      backImagePath: aadhaarBackImagePath,
      status: aadhaarStatus,
      rejectionReason: aadhaarRejectionReason,
    });

    this.vehicleRC = resolveDocumentSection({
      verificationMode: rcVerificationMode,
      number: rcNumber,
      frontImagePath: rcFrontImagePath,
      backImagePath: rcBackImagePath,
      status: rcStatus,
      rejectionReason: rcRejectionReason,
    });

    this.profilePhoto = {
      imagePath: profilePhotoPath || '',
      status:
        profilePhotoStatus ||
        (profilePhotoPath ? 'pending' : 'not_submitted'),
      rejectionReason: profilePhotoRejectionReason || '',
    };

    this.overallStatus = overallStatus;
    this.submittedAt = submittedAt;
    this.updatedAt = updatedAt;
  }

  toFirestore() {
    return {
      did: this.did,
      uid: this.uid,
      licence: this.licence,
      aadhaar: this.aadhaar,
      vehicleRC: this.vehicleRC,
      profilePhoto: this.profilePhoto,
      overallStatus: this.overallStatus,
      submittedAt: this.submittedAt,
      updatedAt: this.updatedAt,
    };
  }

  static fromFirestore(data = {}, did = null) {
    return new DriverDocumentModel({
      did: did || data.did || '',
      uid: data.uid || '',

      licenceVerificationMode: data.licence?.verificationMode || null,
      licenceNumber: data.licence?.number || '',
      licenceDob: data.licence?.dob || '',
      licenceFrontImagePath: data.licence?.frontImagePath || '',
      licenceBackImagePath: data.licence?.backImagePath || '',
      licenceStatus: data.licence?.status || 'not_submitted',
      licenceRejectionReason: data.licence?.rejectionReason || '',

      aadhaarVerificationMode: data.aadhaar?.verificationMode || null,
      aadhaarNumber: data.aadhaar?.number || '',
      aadhaarFrontImagePath: data.aadhaar?.frontImagePath || '',
      aadhaarBackImagePath: data.aadhaar?.backImagePath || '',
      aadhaarStatus: data.aadhaar?.status || 'not_submitted',
      aadhaarRejectionReason: data.aadhaar?.rejectionReason || '',

      rcVerificationMode: data.vehicleRC?.verificationMode || null,
      rcNumber: data.vehicleRC?.number || '',
      rcFrontImagePath: data.vehicleRC?.frontImagePath || '',
      rcBackImagePath: data.vehicleRC?.backImagePath || '',
      rcStatus: data.vehicleRC?.status || 'not_submitted',
      rcRejectionReason: data.vehicleRC?.rejectionReason || '',

      profilePhotoPath: data.profilePhoto?.imagePath || '',
      profilePhotoStatus: data.profilePhoto?.status || 'not_submitted',
      profilePhotoRejectionReason: data.profilePhoto?.rejectionReason || '',

      overallStatus: data.overallStatus || 'not_submitted',
      submittedAt: data.submittedAt || null,
      updatedAt: data.updatedAt || null,
    });
  }
}

export default DriverDocumentModel;
