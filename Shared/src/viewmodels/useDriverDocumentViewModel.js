import { useState, useCallback } from 'react';
import DriverDocumentRepository from '../repositories/DriverDocumentRepository';
import DriverRepository from '../repositories/DriverRepository';

const useDriverDocumentViewModel = () => {
  const [documents, setDocuments] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDriverDocuments = useCallback(async (did, uid) => {
    if (!did && !uid) {
      setError('Driver ID (did) is required.');
      return null;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await DriverDocumentRepository.getDriverDocuments(did, uid);
      setDocuments(result);
      return result;
    } catch (err) {
      console.error('[useDriverDocumentViewModel] fetchDriverDocuments:', err);
      setError(err?.message || 'Failed to fetch driver documents.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const submitDriverDocuments = useCallback(
    async ({ did, uid, savedRouteData = {}, uploadPhoto }) => {
      setLoading(true);
      setError(null);

      try {
        if (!did || !uid) {
          throw new Error('Driver ID (did) and User ID (uid) are required.');
        }

        const {
          drivingLicenseData = {},
          aadharData = {},
          rcData = {},
          profilePhotoData = {},
        } = savedRouteData;

        const uploadSidePhotos = async (docData, folder) => {
          const hasPhotos = Boolean(
            docData?.front?.uri && docData?.back?.uri
          );
          if (!hasPhotos) return { frontPath: '', backPath: '' };

          if (typeof uploadPhoto !== 'function') {
            throw new Error('Image upload service is not configured.');
          }

          const [frontPath, backPath] = await Promise.all([
            uploadPhoto(docData.front, `${uid}/${folder}`),
            uploadPhoto(docData.back, `${uid}/${folder}`),
          ]);

          return { frontPath, backPath };
        };

        const hasLicencePhotos = Boolean(
          drivingLicenseData?.front?.uri && drivingLicenseData?.back?.uri
        );
        const licencePhotos = hasLicencePhotos
          ? await uploadSidePhotos(drivingLicenseData, 'licence')
          : { frontPath: '', backPath: '' };

        const hasAadhaarPhotos = Boolean(
          aadharData?.front?.uri && aadharData?.back?.uri
        );
        const aadhaarPhotos = hasAadhaarPhotos
          ? await uploadSidePhotos(aadharData, 'aadhaar')
          : { frontPath: '', backPath: '' };

        const hasRcPhotos = Boolean(
          rcData?.front?.uri && rcData?.back?.uri
        );
        const rcPhotos = hasRcPhotos
          ? await uploadSidePhotos(rcData, 'rc')
          : { frontPath: '', backPath: '' };

        if (!profilePhotoData?.uri) {
          throw new Error('Profile photo is required.');
        }
        if (typeof uploadPhoto !== 'function') {
          throw new Error('Image upload service is not configured.');
        }
        const profilePhotoPath = await uploadPhoto(
          profilePhotoData,
          `${uid}/profile`
        );

        const payload = {
          did,
          uid,

          licenceVerificationMode: hasLicencePhotos ? 'document' : 'number',
          licenceNumber: hasLicencePhotos
            ? ''
            : savedRouteData.licenseNumber || drivingLicenseData.number || '',
          licenceDob: hasLicencePhotos
            ? ''
            : savedRouteData.dob || drivingLicenseData.dob || '',
          licenceFrontImagePath: licencePhotos.frontPath,
          licenceBackImagePath: licencePhotos.backPath,

          aadhaarVerificationMode: hasAadhaarPhotos ? 'document' : 'number',
          aadhaarNumber: hasAadhaarPhotos ? '' : aadharData.number || '',
          aadhaarFrontImagePath: aadhaarPhotos.frontPath,
          aadhaarBackImagePath: aadhaarPhotos.backPath,

          rcVerificationMode: hasRcPhotos ? 'document' : 'number',
          rcNumber: hasRcPhotos
            ? ''
            : savedRouteData.rcNumber || rcData.number || '',
          rcFrontImagePath: rcPhotos.frontPath,
          rcBackImagePath: rcPhotos.backPath,

          profilePhotoPath,
        };

        const response =
          await DriverDocumentRepository.saveDriverDocuments(payload);

        if (response?.documents) {
          setDocuments(response.documents);
        }

        return response;
      } catch (err) {
        console.log('[useDriverDocumentViewModel] submitDriverDocuments:', err);
        setError(err?.message || 'Failed to submit driver documents.');
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const approveDriver = useCallback(async (did, adminUid = '') => {
    if (!did) return null;
    setLoading(true);
    setError(null);

    try {
      const res = await DriverRepository.updateDriverStatus(did, {
        registrationStatus: 'approved',
        registrationReason: '',
        approvedBy: adminUid,
      });
      return res;
    } catch (err) {
      console.error('[useDriverDocumentViewModel] approveDriver:', err);
      setError(err?.message || 'Failed to approve driver.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const rejectDriver = useCallback(async (did, reason = '', adminUid = '') => {
    if (!did) return null;
    setLoading(true);
    setError(null);

    try {
      const res = await DriverRepository.updateDriverStatus(did, {
        registrationStatus: 'rejected',
        registrationReason: reason,
        approvedBy: adminUid,
      });
      return res;
    } catch (err) {
      console.error('[useDriverDocumentViewModel] rejectDriver:', err);
      setError(err?.message || 'Failed to reject driver.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    documents,
    loading,
    error,
    fetchDriverDocuments,
    submitDriverDocuments,
    approveDriver,
    rejectDriver,
  };
};

export default useDriverDocumentViewModel;
