import {
  collection,
  doc,
  getDocs,
  setDoc,
  query,
  where,
  serverTimestamp,
} from '@react-native-firebase/firestore';

import { firebaseAuth, firestoreDb } from '../firebase/native';
import TripEventModel from '../models/TripEventModel';

const TRIP_EVENTS_COLLECTION = 'tripEvents';

class TripEventRepository {
  async logEvent({
    tripId,
    eventType,
    description = '',
    latitude = null,
    longitude = null,
    performedBy = firebaseAuth.currentUser?.uid || 'system',
    actorRole = 'driver',
  }) {
    if (!tripId || !eventType) return null;

    const eventRef = doc(collection(firestoreDb, TRIP_EVENTS_COLLECTION));
    const payload = TripEventModel.toFirestore(
      {
        eventId: eventRef.id,
        tripId,
        eventType,
        description,
        latitude,
        longitude,
        performedBy,
        actorRole,
      },
      serverTimestamp()
    );

    await setDoc(eventRef, payload);
    return TripEventModel.create(payload);
  }

  async getEventsByTrip(tripId) {
    if (!tripId) return [];
    const q = query(
      collection(firestoreDb, TRIP_EVENTS_COLLECTION),
      where('tripId', '==', tripId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) =>
      TripEventModel.create({ id: d.id, ...d.data() })
    );
  }
}

export default new TripEventRepository();
