import { useState, useCallback } from 'react';
import Driver from '../models/DriverModel';
import DriverRepository from '../repositories/DriverRepository';
import DriverDocumentRepository from '../repositories/DriverDocumentRepository';
import UserRepository from '../repositories/UserRepository';
import { useDriverRegistrationContext } from '../context/DriverRegistrationContext';

const useDriverViewModel = () => {
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [drivers, setDrivers] = useState([]);

  const registrationContext = useDriverRegistrationContext();
  const driverData = registrationContext?.driverData ?? null;
  const updateDriverData = registrationContext?.updateDriverData ?? (() => {});
  const resetDriverData = registrationContext?.resetDriverData ?? (() => {});

  const run = useCallback(async (operation) => {
    setLoading(true);
    setError(null);
    try {
      const result = await operation();
      if (result !== undefined) setDriver(result);
      return result;
    } catch (err) {
      setError(err?.message || 'Something went wrong.');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const driverCheckExists = async (uid) => {
    console.log('useDriverViewModel in driverCheckExists');
    setLoading(true);
    setError(null);

    try {
      const response = await DriverRepository.driverCheckExists(uid);

      if (!response.success) {
        setError(response.message);
        return null;
      }

      return response;
    } catch (err) {
      console.error('DriverCheck ViewModel Error:', err);
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getDriverProfile = useCallback(
    () => run(() => DriverRepository.getDriverProfile()),
    [run],
  );

  const saveDriverProfile = useCallback(
    (data) => run(() => DriverRepository.saveDriverProfile(data)),
    [run],
  );

  const updateDriverProfile = useCallback(
    (data) => run(() => DriverRepository.updateDriverProfile(data)),
    [run],
  );

  const submitDriverRegistration = async (uid, finalFields = {}) => {
    if (loading) return null;
    console.log('in driver submission useDriverViewModel');
    setLoading(true);
    setError(null);

    try {
      if (!uid) {
        throw new Error('User UID is required.');
      }

      const completeDriver = new Driver({
        ...(driverData || {}),
        ...finalFields,
        uid,
        isProfileComplete: false,
        registrationStatus: 'in_progress',
        registrationReason: '',
        isAvailable: false,
        approvedAt: null,
        approvedBy: '',
      });

      const savedDriver = await DriverRepository.driverUpload(completeDriver);
      setDriver(savedDriver);
      console.log('useDriverViewModel: saved driver profile', savedDriver);

      return savedDriver;
    } catch (err) {
      console.error('Driver registration error:', err);
      setError(err?.message || 'Failed to register driver.');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const fetchAllDrivers = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const driverList = await DriverRepository.getAllDrivers();
      console.log('1. Drivers OK:', driverList.length);

      const photoMap = await DriverDocumentRepository.getAllDriverProfilePhotos();
      console.log('2. Photos OK:', Object.keys(photoMap).length);

      const uids = driverList.map((d) => d.uid);
      const userMap = await UserRepository.getUsersByIds(uids);
      console.log('3. Users OK:', Object.keys(userMap).length);

      const combinedDrivers = driverList.map((d) => {
        const user = userMap?.[d.uid] || {};
        const fullName = [user.firstName, user.lastName]
          .filter(Boolean)
          .join(' ')
          .trim();

        return {
          did: d.did,
          uid: d.uid,
          name: fullName || 'Unknown Driver',
          email: user.email || '',
          phone: user.phoneNo || '—',
          city: d.city || '—',
          status: d.registrationStatus || 'in_progress',
          profilePhoto: photoMap?.[d.did] || '',
        };
      });

      setDrivers(combinedDrivers);
      return combinedDrivers;
    } catch (err) {
      console.error('Fetch all drivers error:', err);
      setError(err?.message || 'Failed to load drivers.');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDriverDetails = useCallback(async (did) => {
    if (!did) return null;
    setLoading(true);
    setError(null);

    try {
      const driverObj = await DriverRepository.getDriverById(did);

      if (!driverObj || driverObj.error) {
        console.log('Driver data not found:', driverObj?.error);
        setError(driverObj?.error?.message || 'Driver not found.');
        setDriver(null);
        return null;
      }

     const [docObj, userMap] = await Promise.all([
      DriverDocumentRepository.getDriverDocuments(driverObj.did || did, driverObj.uid),
      UserRepository.getUsersByIds([driverObj.uid]),
    ]);

      const user = userMap?.[driverObj.uid] || {};
      const fullName = [user.firstName, user.lastName]
        .filter(Boolean)
        .join(' ')
        .trim();
      console.log("docObj=",docObj);
      const merged = {
        did: driverObj.did,
        uid: driverObj.uid,
        name: fullName || 'Unknown Driver',
        email: user.email || '—',
        phone: user.phoneNo || '—',
        state: driverObj.state || '—',
        city: driverObj.city || '—',
        vehicleType: driverObj.vehicleType || '—',
        status: driverObj.registrationStatus || 'in_progress',
        registrationReason: driverObj.registrationReason || '',
        isAvailable: Boolean(driverObj.isAvailable),
        isProfileComplete: Boolean(driverObj.isProfileComplete),
        createdAt:driverObj.createdAt,
        documents: docObj || null,
      };

      setDriver(merged);
      return merged;
    } catch (err) {
      console.error('[useDriverViewModel] fetchDriverDetails:', err);
      setError(err?.message || 'Failed to load driver details.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

    const updateDriverStatus = useCallback(
    async (did, { registrationStatus, registrationReason = '', approvedBy = '' } = {}) => {
      if (!did) return null;
      setLoading(true);
      setError(null);

      try {
        const res = await DriverRepository.updateDriverStatus(did, {
          registrationStatus,
          registrationReason,
          approvedBy,
        });
        setDriver(res);
        setDrivers((prev) =>
          prev.map((item) => (item.did === did ? res : item))
        );
        return res;
      } catch (err) {
        console.error('[useDriverViewModel] updateDriverStatus:', err);
        setError(err?.message || 'Failed to update driver status.');
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const approveDriver = useCallback(
    async (did, approvedBy = '') => {
      return await updateDriverStatus(did, {
        registrationStatus: 'approved',
        registrationReason: '',
        approvedBy,
      });
    },
    [updateDriverStatus]
  );

  const rejectDriver = useCallback(
    async (did, registrationReason = '', approvedBy = '') => {
      return await updateDriverStatus(did, {
        registrationStatus: 'rejected',
        registrationReason,
        approvedBy,
      });
    },
    [updateDriverStatus]
  );

  return {
    drivers,
    driver,
    driverData,
    updateDriverData,
    resetDriverData,
    loading,
    error,
    fetchAllDrivers,
    fetchDriverDetails,
    saveDriverProfile,
    getDriverProfile,
    updateDriverProfile,
    driverCheckExists,
    submitDriverRegistration,
  };
};

export default useDriverViewModel;