import { useState, useCallback } from 'react';
import AddressRepository from '../repositories/AddressRepository';

const useAddressViewModel = () => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCustomerAddresses = useCallback(async (cid) => {
    setLoading(true);
    setError(null);
    try {
      const list = await AddressRepository.getCustomerAddresses(cid);
      setAddresses(list);
      return list;
    } catch (err) {
      setError(err?.message || 'Unable to load saved addresses.');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const saveAddress = useCallback(async (addressData) => {
    setLoading(true);
    setError(null);
    try {
      const saved = await AddressRepository.saveAddress(addressData);
      setAddresses((prev) => {
        const exists = prev.some((item) => item.aid === saved.aid);
        return exists
          ? prev.map((item) => (item.aid === saved.aid ? saved : item))
          : [saved, ...prev];
      });
      return { success: true, address: saved };
    } catch (err) {
      const message = err?.message || 'Unable to save address.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteAddress = useCallback(async (aid) => {
    setLoading(true);
    setError(null);
    try {
      await AddressRepository.deleteAddress(aid);
      setAddresses((prev) => prev.filter((item) => item.aid !== aid));
      return { success: true };
    } catch (err) {
      const message = err?.message || 'Unable to delete address.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const subscribeCustomerAddresses = useCallback((cid, onUpdate) => {
    return AddressRepository.subscribeCustomerAddresses(cid, (list) => {
      setAddresses(list);
      if (typeof onUpdate === 'function') onUpdate(list);
    });
  }, []);

  return {
    addresses,
    loading,
    error,
    fetchCustomerAddresses,
    saveAddress,
    deleteAddress,
    subscribeCustomerAddresses,
  };
};

export default useAddressViewModel;
