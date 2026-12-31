import { useState, useCallback } from 'react';
import TripEventRepository from '../repositories/TripEventRepository';

const useTripEventViewModel = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const logEvent = useCallback(async (eventData) => {
    try {
      const created = await TripEventRepository.logEvent(eventData);
      if (created) {
        setEvents((prev) => [created, ...prev]);
      }
      return created;
    } catch (err) {
      setError(err?.message || 'Unable to log trip event.');
      return null;
    }
  }, []);

  const fetchEventsByTrip = useCallback(async (tripId) => {
    setLoading(true);
    setError(null);
    try {
      const list = await TripEventRepository.getEventsByTrip(tripId);
      setEvents(list);
      return list;
    } catch (err) {
      setError(err?.message || 'Unable to load trip events.');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    events,
    loading,
    error,
    logEvent,
    fetchEventsByTrip,
  };
};

export default useTripEventViewModel;
