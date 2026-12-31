import { useState, useCallback, useEffect } from 'react';
import useDriverViewModel from '@uberedgeai/shared/viewmodels/useDriverViewModel';
import useDriverDocumentViewModel from '@uberedgeai/shared/viewmodels/useDriverDocumentViewModel';
import DriverRepository from '@uberedgeai/shared/repositories/DriverRepository';
import DriverDocumentRepository from '@uberedgeai/shared/repositories/DriverDocumentRepository';

const resolveDocImage = async (pathOrUrl = '') => {
  let clean = String(pathOrUrl || '').trim();
  if (!clean) return '';

  const match = clean.match(/^https?:\/\/([^/]+)\/(.+)$/i);
  if (match && !match[1].includes('.')) {
    clean = `${match[1]}/${match[2]}`;
  } else if (/^https?:\/\//i.test(clean)) {
    return clean;
  }

  return await DriverDocumentRepository.resolveImageUrl(clean);
};

const useDriverDocViewModel = () => {
  const {
    driver,
    loading: driverLoading,
    error: driverError,
    fetchDriverDetails,
  } = useDriverViewModel();

  const {
    documents,
    loading: docsLoading,
    error: docsError,
    fetchDriverDocuments,
  } = useDriverDocumentViewModel();

  const [actionError, setActionError] = useState(null);
  const [documentDetails, setDocumentDetails] = useState(null);

  useEffect(() => {
    let active = true;

    const buildDetails = async () => {
      if (!documents) {
        if (active) setDocumentDetails(null);
        return;
      }

      const [
        profileUrl,
        licenceFrontUrl,
        licenceBackUrl,
        aadhaarFrontUrl,
        aadhaarBackUrl,
        rcFrontUrl,
        rcBackUrl,
      ] = await Promise.all([
        resolveDocImage(
          documents.profilePhotoPath || documents.profilePhoto?.imagePath
        ),
        resolveDocImage(
          documents.licenceFrontImagePath || documents.licence?.frontImagePath
        ),
        resolveDocImage(
          documents.licenceBackImagePath || documents.licence?.backImagePath
        ),
        resolveDocImage(
          documents.aadhaarFrontImagePath || documents.aadhaar?.frontImagePath
        ),
        resolveDocImage(
          documents.aadhaarBackImagePath || documents.aadhaar?.backImagePath
        ),
        resolveDocImage(
          documents.rcFrontImagePath || documents.vehicleRC?.frontImagePath
        ),
        resolveDocImage(
          documents.rcBackImagePath || documents.vehicleRC?.backImagePath
        ),
      ]);

      if (!active) return;

      setDocumentDetails({
        did: documents.did || '',
        uid: documents.uid || '',
        overallStatus: documents.overallStatus || 'not_submitted',
        profilePhoto: {
          imagePath: profileUrl,
          status: documents.profilePhoto?.status || 'not_submitted',
          rejectionReason: documents.profilePhoto?.rejectionReason || '',
        },
        licence: {
          verificationMode: documents.licence?.verificationMode || 'none',
          number: documents.licence?.number || '',
          dob: documents.licence?.dob || '',
          frontImagePath: licenceFrontUrl,
          backImagePath: licenceBackUrl,
          status: documents.licence?.status || 'not_submitted',
          rejectionReason: documents.licence?.rejectionReason || '',
        },
        aadhaar: {
          verificationMode: documents.aadhaar?.verificationMode || 'none',
          number: documents.aadhaar?.number || '',
          frontImagePath: aadhaarFrontUrl,
          backImagePath: aadhaarBackUrl,
          status: documents.aadhaar?.status || 'not_submitted',
          rejectionReason: documents.aadhaar?.rejectionReason || '',
        },
        vehicleRC: {
          verificationMode: documents.vehicleRC?.verificationMode || 'none',
          number: documents.vehicleRC?.number || '',
          frontImagePath: rcFrontUrl,
          backImagePath: rcBackUrl,
          status: documents.vehicleRC?.status || 'not_submitted',
          rejectionReason: documents.vehicleRC?.rejectionReason || '',
        },
      });
    };

    buildDetails();
    return () => {
      active = false;
    };
  }, [documents]);

  const loadDriverDocumentsPage = useCallback(
    async (did) => {
      if (!did) return null;
      setActionError(null);

      const res = await fetchDriverDetails(did);
      if (res?.did) {
        await fetchDriverDocuments(res.did, res.uid);
      }

      return res;
    },
    [fetchDriverDetails, fetchDriverDocuments]
  );

  const approveDriver = useCallback(
    async (did, adminUid = '') => {
      if (!did) return false;
      setActionError(null);

      try {
        await DriverRepository.updateDriverStatus(did, {
          registrationStatus: 'approved',
          registrationReason: '',
          approvedBy: adminUid,
        });
        await fetchDriverDetails(did);
        return true;
      } catch (err) {
        console.error('[useDriverDocViewModel] approveDriver:', err);
        setActionError(err?.message || 'Failed to approve driver.');
        return false;
      }
    },
    [fetchDriverDetails]
  );

  const rejectDriver = useCallback(
    async (did, reason = '', adminUid = '') => {
      if (!did) return false;
      setActionError(null);

      try {
        await DriverRepository.updateDriverStatus(did, {
          registrationStatus: 'rejected',
          registrationReason: reason,
          approvedBy: adminUid,
        });
        await fetchDriverDetails(did);
        return true;
      } catch (err) {
        console.error('[useDriverDocViewModel] rejectDriver:', err);
        setActionError(err?.message || 'Failed to reject driver.');
        return false;
      }
    },
    [fetchDriverDetails]
  );

  return {
    driver,
    documentDetails,
    loading: driverLoading || docsLoading,
    error: actionError || driverError || docsError,
    loadDriverDocumentsPage,
    approveDriver,
    rejectDriver,
  };
};

export default useDriverDocViewModel;
