import { useState, useCallback } from 'react';
import TripRepository from '../repositories/TripRepository';
import TripEventRepository from '../repositories/TripEventRepository';

const useTripFirestoreViewModel = () => {
  const [activeTrip, setActiveTrip] = useState(null);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createTripRequest = useCallback(async (tripData) => {
    setLoading(true);
    setError(null);
    try {
      const created = await TripRepository.createTripRequest(tripData);
      setActiveTrip(created);

      await TripEventRepository.logEvent({
        tripId: created.tripId,
        eventType: 'TRIP_REQUESTED',
        description: `Ride requested from ${created.pickupAddress} to ${created.destinationAddress}`,
        latitude: created.pickupLatitude,
        longitude: created.pickupLongitude,
        performedBy: created.customerId,
        actorRole: 'customer',
      });

      return { success: true, trip: created };
    } catch (err) {
      const message = err?.message || 'Unable to request ride.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const acceptTrip = useCallback(async (acceptPayload) => {
    setLoading(true);
    setError(null);
    try {
      const accepted = await TripRepository.acceptTrip(acceptPayload);
      setActiveTrip(accepted);

      await TripEventRepository.logEvent({
        tripId: acceptPayload.tripId,
        eventType: 'TRIP_ACCEPTED',
        description: `Driver ${accepted?.driverName || ''} accepted the ride`,
        performedBy: acceptPayload.driverId,
        actorRole: 'driver',
      });

      return { success: true, trip: accepted };
    } catch (err) {
      const message = err?.message || 'Unable to accept trip.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTripStatus = useCallback(
    async (tripId, tripStatus, extraFields = {}, actorRole = 'driver') => {
      setLoading(true);
      setError(null);
      try {
        await TripRepository.updateTripStatus(tripId, tripStatus, extraFields);
        setActiveTrip((prev) =>
          prev && prev.tripId === tripId
            ? { ...prev, tripStatus, ...extraFields }
            : prev
        );

        await TripEventRepository.logEvent({
          tripId,
          eventType: `STATUS_${tripStatus}`,
          description: `Trip transitioned to ${tripStatus}`,
          actorRole,
        });

        return { success: true };
      } catch (err) {
        const message = err?.message || 'Unable to update trip status.';
        setError(message);
        return { success: false, error: message };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const addStopNote = useCallback(async (tripId, noteObj) => {
    try {
      await TripRepository.addStopNote(tripId, noteObj);
      setActiveTrip((prev) =>
        prev && prev.tripId === tripId
          ? { ...prev, stopNotes: [...(prev.stopNotes || []), noteObj] }
          : prev
      );
      return { success: true };
    } catch (err) {
      return { success: false, error: err?.message };
    }
  }, []);

  const fetchDriverTrips = useCallback(async (driverId) => {
    setLoading(true);
    setError(null);
    try {
      const list = await TripRepository.getDriverTrips(driverId);
      setTrips(list);
      return list;
    } catch (err) {
      setError(err?.message || 'Unable to load driver trips.');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCustomerTrips = useCallback(async (customerId) => {
    setLoading(true);
    setError(null);
    try {
      const list = await TripRepository.getCustomerTrips(customerId);
      setTrips(list);
      return list;
    } catch (err) {
      setError(err?.message || 'Unable to load ride history.');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const subscribeToTrip = useCallback((tripId, onUpdate) => {
    return TripRepository.subscribeToTrip(tripId, (updated) => {
      setActiveTrip(updated);
      if (typeof onUpdate === 'function') onUpdate(updated);
    });
  }, []);

  const subscribeSearchingTrips = useCallback((onTrips) => {
    return TripRepository.subscribeSearchingTrips((list) => {
      setTrips(list);
      if (typeof onTrips === 'function') onTrips(list);
    });
  }, []);

  return {
    activeTrip,
    trips,
    loading,
    error,
    createTripRequest,
    acceptTrip,
    updateTripStatus,
    addStopNote,
    fetchDriverTrips,
    fetchCustomerTrips,
    subscribeToTrip,
    subscribeSearchingTrips,
  };
};

export default useTripFirestoreViewModel;
