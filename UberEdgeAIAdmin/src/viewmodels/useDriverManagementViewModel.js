import { useState, useEffect, useMemo, useCallback } from 'react';
import useDriverViewModel from '@uberedgeai/shared/viewmodels/useDriverViewModel';

const useDriverManagementViewModel = () => {
  const {
    drivers,
    loading,
    error,
    fetchAllDrivers,
    approveDriver: baseApproveDriver,
    rejectDriver: baseRejectDriver,
  } = useDriverViewModel();

  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    fetchAllDrivers();
  }, [fetchAllDrivers]);

  const counts = useMemo(
    () => ({
      all: drivers.length,
      approved: drivers.filter(
        (d) => (d.registrationStatus || d.status) === 'approved'
      ).length,
      in_progress: drivers.filter(
        (d) => (d.registrationStatus || d.status) === 'in_progress'
      ).length,
      rejected: drivers.filter(
        (d) => (d.registrationStatus || d.status) === 'rejected'
      ).length,
    }),
    [drivers]
  );

  const filteredDrivers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return drivers.filter((driver) => {
      const currentStatus = driver.registrationStatus || driver.status;
      const matchesTab = activeTab === 'all' || currentStatus === activeTab;

      const matchesSearch =
        !q ||
        (driver.name || '').toLowerCase().includes(q) ||
        (driver.did || '').toLowerCase().includes(q) ||
        (driver.phone || '').toLowerCase().includes(q) ||
        (driver.city || '').toLowerCase().includes(q);

      return matchesTab && matchesSearch;
    });
  }, [drivers, activeTab, searchQuery]);

  const toggleSelectAll = (checked) => {
    setSelectedIds(checked ? filteredDrivers.map((d) => d.did) : []);
  };

  const toggleSelectOne = (did) => {
    setSelectedIds((prev) =>
      prev.includes(did) ? prev.filter((id) => id !== did) : [...prev, did]
    );
  };

  const approveDriver = useCallback(
    async (did, adminUid = '') => {
      const res = await baseApproveDriver(did, adminUid);
      if (res) await fetchAllDrivers();
      return Boolean(res);
    },
    [baseApproveDriver, fetchAllDrivers]
  );

  const rejectDriver = useCallback(
    async (did, reason = '', adminUid = '') => {
      const res = await baseRejectDriver(did, reason, adminUid);
      if (res) await fetchAllDrivers();
      return Boolean(res);
    },
    [baseRejectDriver, fetchAllDrivers]
  );

  return {
    drivers,
    filteredDrivers,
    counts,
    loading,
    error,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    selectedIds,
    toggleSelectAll,
    toggleSelectOne,
    fetchAllDrivers,
    approveDriver,
    rejectDriver,
  };
};

export default useDriverManagementViewModel;
