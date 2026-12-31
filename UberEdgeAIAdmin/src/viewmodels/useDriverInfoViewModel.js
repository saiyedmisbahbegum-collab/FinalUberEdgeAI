import { useCallback, useMemo } from 'react';
import useDriverViewModel from '@uberedgeai/shared/viewmodels/useDriverViewModel';
import useDriverDocumentViewModel from '@uberedgeai/shared/viewmodels/useDriverDocumentViewModel';

const parseDate = (value) => {
  if (!value) return null;
  if (typeof value?.toDate === 'function') return value.toDate();
  if (typeof value?.seconds === 'number') return new Date(value.seconds * 1000);
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

const formatJoinedDate = (value) => {
  const date = parseDate(value);
  if (!date) return '—';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const calculateExperience = (driver) => {
  const status = driver?.registrationStatus || driver?.status;
  if (!driver || status !== 'approved') {
    return '0';
  }

  const approvedDate = parseDate(driver.approvedAt);
  if (!approvedDate) {
    return '0';
  }

  const now = new Date();
  const diffMs = Math.max(0, now.getTime() - approvedDate.getTime());
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (days < 30) {
    return days === 0 ? '0 Days' : `${days} ${days === 1 ? 'Day' : 'Days'}`;
  }

  const months = Math.floor(days / 30);
  if (months < 12) {
    return `${months} ${months === 1 ? 'Month' : 'Months'}`;
  }

  const years = Math.floor(days / 365);
  return `${years}+ ${years === 1 ? 'Year' : 'Years'}`;
};

const useDriverInfoViewModel = () => {
  const {
    driver,
    loading,
    error: driverError,
    fetchDriverDetails: fetchBaseDriverDetails,
  } = useDriverViewModel();

  const {
    documents,
    fetchDriverDocuments,
  } = useDriverDocumentViewModel();

  const joinedOnText = useMemo(
    () =>
      formatJoinedDate(
        driver?.createdAt ||
          driver?.createdOn ||
          driver?.created_at ||
          driver?.joinedAt ||
          driver?.registeredAt ||
          driver?.submittedAt
      ),
    [driver]
  );

  const experienceText = useMemo(
    () => calculateExperience(driver),
    [driver]
  );

  const vehicleNo = useMemo(() => {
    const raw =
      documents?.vehicleRC?.number ||
      driver?.vehicleNumber ||
      driver?.vehicleNo ||
      '';
    return String(raw).trim() ? String(raw).trim().toUpperCase() : '—';
  }, [documents, driver]);

  const licenseNo = useMemo(() => {
    const raw =
      documents?.licence?.number ||
      driver?.licenceNumber ||
      driver?.licenseNumber ||
      '';
    return String(raw).trim() ? String(raw).trim().toUpperCase() : '—';
  }, [documents, driver]);

  const fetchDriverDetails = useCallback(
    async (did) => {
      if (!did) return null;

      const res = await fetchBaseDriverDetails(did);
      if (res?.did) {
        await fetchDriverDocuments(res.did, res.uid);
      }

      return res;
    },
    [fetchBaseDriverDetails, fetchDriverDocuments]
  );

  return {
    driver,
    joinedOnText,
    experienceText,
    vehicleNo,
    licenseNo,
    loading,
    error: driverError,
    fetchDriverDetails,
  };
};

export default useDriverInfoViewModel;
