import { useState, useCallback } from 'react';
import CustomerRepository from '../repositories/CustomerRepository';
import AddressRepository from '../repositories/AddressRepository';

const useCustomerViewModel = () => {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getCustomerProfile = useCallback(async (uid) => {
    setLoading(true);
    setError(null);

    try {
      const result = await CustomerRepository.getCustomerProfile(uid);
      setCustomer(result);
      return result;
    } catch (err) {
      setError(err?.message || 'Something went wrong.');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const syncDefaultLocation = useCallback(async ({ state, defaultAddress }) => {
    setLoading(true);
    setError(null);

    try {
      const result = await CustomerRepository.syncDefaultLocation({
        state,
        defaultAddress,
      });
      setCustomer(result);
      return result;
    } catch (err) {
      setError(err?.message || 'Something went wrong.');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const initializeCustomerWithDefaultAddress = useCallback(
    async ({ uid, state, defaultAddress, addressDetails = {} }) => {
      setLoading(true);
      setError(null);

      try {
        const customerDoc = await CustomerRepository.syncDefaultLocation({
          state,
          defaultAddress,
        });

        const existingAddresses =
          await AddressRepository.getCustomerAddresses(uid);

        if (existingAddresses.length === 0) {
          await AddressRepository.saveAddress({
            cid: uid,
            isCoordinates: true,
            label: 'Home',
            houseNo: addressDetails.houseNo || '',
            streetName: addressDetails.streetName || defaultAddress,
            city: addressDetails.city || 'Surat',
            pincode: addressDetails.pincode || '',
            latitude: addressDetails.latitude || 0,
            longitude: addressDetails.longitude || 0,
          });
        }

        setCustomer(customerDoc);
        return customerDoc;
      } catch (err) {
        setError(err?.message || 'Something went wrong.');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );
    const checkCustomerAndAddressExist = useCallback(async (uid) => {
    setLoading(true);
    setError(null);

    try {
      const customerDoc = await CustomerRepository.getCustomerProfile(uid);

      if (!customerDoc) {
        return {
          isCreated: false,
          customer: null,
          address: [],
        };
      }

      const addressList = await AddressRepository.getCustomerAddresses(
        customerDoc.cid
      );

      const isCreated = Boolean(
        customerDoc && Array.isArray(addressList) && addressList.length > 0
      );

      return {
        isCreated,
        customer: customerDoc,
        address: addressList,
      };
    } catch (err) {
      setError(err?.message || 'Unable to check customer and address.');
      return {
        isCreated: false,
        customer: null,
        address: [],
      };
    } finally {
      setLoading(false);
    }
  }, []);



  const subscribeToCustomer = useCallback((uid, onUpdate) => {
    return CustomerRepository.subscribeToCustomer(uid, (data) => {
      setCustomer(data);
      if (typeof onUpdate === 'function') onUpdate(data);
    });
  }, []);

  return {
    customer,
    loading,
    error,
    getCustomerProfile,
    syncDefaultLocation,
    initializeCustomerWithDefaultAddress,
    subscribeToCustomer,
  };
};

export default useCustomerViewModel;
