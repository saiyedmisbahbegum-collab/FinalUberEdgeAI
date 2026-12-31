const TripEventModel = {
  create(data = {}) {
    return {
      eventId: data.eventId || data.id || '',
      tripId: data.tripId || '',
      eventType: data.eventType || '',
      description: data.description || '',
      latitude: data.latitude != null ? Number(data.latitude) : null,
      longitude: data.longitude != null ? Number(data.longitude) : null,
      createdAt: data.createdAt || null,
      performedBy: data.performedBy || '',
      actorRole: data.actorRole || 'driver',
    };
  },

  toFirestore(event = {}, serverTimestamp) {
    return {
      eventId: event.eventId,
      tripId: event.tripId,
      eventType: event.eventType,
      description: String(event.description || '').trim(),
      latitude: event.latitude != null ? Number(event.latitude) : null,
      longitude: event.longitude != null ? Number(event.longitude) : null,
      createdAt: serverTimestamp,
      performedBy: event.performedBy,
      actorRole: event.actorRole || 'driver',
    };
  },
};

export default TripEventModel;
