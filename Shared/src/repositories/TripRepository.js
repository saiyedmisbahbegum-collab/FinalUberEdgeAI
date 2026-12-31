import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from '@react-native-firebase/firestore';
import { firestoreDb, firebaseAuth } from '../firebase/native';
import TripModel, { TRIP_STATUS_ENUM } from '../models/TripModel';
import { normalizeVehicleType } from '../models/VehicleModel';
import { GATEWAY_HTTP_URL } from '../config/gatewayConfig';

const TRIPS_COLLECTION = 'trips';

function notifyTripGateway(event, trip) {
  const url = `${GATEWAY_HTTP_URL}/v1/trips/notify`;
  console.log(
    '[FCM Step 2] POST',
    url,
    '| event:',
    event,
    '| tripId:',
    trip?.tripId,
    '| customerId:',
    trip?.customerId
  );

  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, trip }),
  })
    .then(async (res) => {
      const bodyText = await res.text();
      console.log('[FCM Step 2 Response]', res.status, bodyText);
    })
    .catch((err) => {
      console.error('[FCM Step 2 ERROR] Gateway fetch failed:', err?.message);
    });
}

export const TripRepository = {
  async createTripRequest(tripData) {
    const tripRef = doc(collection(firestoreDb, TRIPS_COLLECTION));
    const generatedOtp = String(Math.floor(1000 + Math.random() * 9000));
    const normalizedType = normalizeVehicleType(tripData.vehicleType);

    const payload = {
      tripId: tripRef.id,
      customerId: tripData.customerId || firebaseAuth.currentUser?.uid || '',
      customerName: tripData.customerName || 'Customer',
      customerPhone: tripData.customerPhone || '',
      driverId: null,
      driverName: null,
      driverPhone: null,
      vehicleType: normalizedType,
      vehicleNumber: null,
      vehicleModel: null,
      pickupAddress: tripData.pickupAddress || '',
      pickupLatitude: Number(tripData.pickupLatitude || 0),
      pickupLongitude: Number(tripData.pickupLongitude || 0),
      destinationAddress: tripData.destinationAddress || '',
      destinationLatitude: Number(tripData.destinationLatitude || 0),
      destinationLongitude: Number(tripData.destinationLongitude || 0),
      distance: Number(tripData.distance || 0),
      estimatedDuration: Number(tripData.estimatedDuration || 0),
      actualDuration: null,
      estimatedFare: Number(tripData.estimatedFare || 0),
      finalFare: null,
      surgeMultiplier: Number(tripData.surgeMultiplier || 1),
      paymentMethod: tripData.paymentMethod || 'CASH',
      paymentStatus: 'PENDING',
      otp: generatedOtp,
      tripStatus: TRIP_STATUS_ENUM?.SEARCHING || 'SEARCHING',
      stopNotes: [],
      cancellationReason: null,
      requestedAt: serverTimestamp(),
      acceptedAt: null,
      startedAt: null,
      completedAt: null,
      cancelledAt: null,
    };

    await setDoc(tripRef, payload);

    // Notification 1: Notify online drivers matching `payload.vehicleType`
    notifyTripGateway('TRIP_REQUESTED', payload);

    return TripModel.create({ ...payload, id: tripRef.id });
  },

  async acceptTrip(tripId, driverInfo = {}) {
    const uid = firebaseAuth.currentUser?.uid || driverInfo.driverId || '';
    if (!tripId || !uid) {
      throw new Error('tripId and authenticated driver UID are required.');
    }

    const tripRef = doc(firestoreDb, TRIPS_COLLECTION, tripId);
    const nextStatus =
      TRIP_STATUS_ENUM?.EN_ROUTE_TO_PICKUP ||
      TRIP_STATUS_ENUM?.ROUTE_TO_PICKUP ||
      'EN_ROUTE_TO_PICKUP';

    const updatePayload = {
      driverId: String(uid),
      driverName: String(driverInfo.driverName || 'Driver Partner'),
      driverPhone: String(driverInfo.driverPhone || ''),
      vehicleNumber: String(driverInfo.vehicleNumber || 'GJ-05-AB-1234'),
      vehicleModel: String(driverInfo.vehicleModel || ''),
      tripStatus: String(nextStatus),
      acceptedAt: serverTimestamp(),
    };

    await updateDoc(tripRef, updatePayload);
    return updatePayload;
  },

  async updateTripStatus(tripId, nextStatus, extraFields = {}) {
    if (!tripId) throw new Error('tripId is required.');
    const resolvedStatus = String(nextStatus || 'EN_ROUTE_TO_PICKUP');
    const tripRef = doc(firestoreDb, TRIPS_COLLECTION, tripId);

    const timestamps = {};
    if (resolvedStatus === (TRIP_STATUS_ENUM?.ON_TRIP || 'ON_TRIP')) {
      timestamps.startedAt = serverTimestamp();
    } else if (resolvedStatus === (TRIP_STATUS_ENUM?.COMPLETED || 'COMPLETED')) {
      timestamps.completedAt = serverTimestamp();
    } else if (resolvedStatus === (TRIP_STATUS_ENUM?.CANCELLED || 'CANCELLED')) {
      timestamps.cancelledAt = serverTimestamp();
    }

    const cleanExtra = Object.fromEntries(
      Object.entries(extraFields || {}).filter(([, v]) => v !== undefined)
    );

    const updatePayload = {
      tripStatus: resolvedStatus,
      ...timestamps,
      ...cleanExtra,
    };

    await updateDoc(tripRef, updatePayload);

    // Notification 2 & 3: Driver Arrived and Ride Started
    if (
      resolvedStatus === (TRIP_STATUS_ENUM?.ARRIVED_AT_PICKUP || 'ARRIVED_AT_PICKUP') ||
      resolvedStatus === (TRIP_STATUS_ENUM?.ON_TRIP || 'ON_TRIP')
    ) {
      const snap = await getDoc(tripRef).catch(() => null);
      const latestTrip = snap?.data() || { tripId, ...updatePayload };
      const eventName =
        resolvedStatus === (TRIP_STATUS_ENUM?.ARRIVED_AT_PICKUP || 'ARRIVED_AT_PICKUP')
          ? 'DRIVER_ARRIVED'
          : 'TRIP_STARTED';
      notifyTripGateway(eventName, latestTrip);
    }

    return updatePayload;
  },

  // Filters SEARCHING trips by Driver's registered `vehicleType` ('auto' | 'bike' | 'car')
  subscribeSearchingTrips(driverVehicleType, onUpdate) {
    const callback =
      typeof driverVehicleType === 'function' ? driverVehicleType : onUpdate;
    const filterType =
      typeof driverVehicleType === 'string' && driverVehicleType
        ? normalizeVehicleType(driverVehicleType)
        : null;

    const constraints = [
      where('tripStatus', '==', TRIP_STATUS_ENUM?.SEARCHING || 'SEARCHING'),
    ];
    if (filterType) {
      constraints.push(where('vehicleType', '==', filterType));
    }

    const q = query(collection(firestoreDb, TRIPS_COLLECTION), ...constraints);

    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snapshot) => {
        const list = snapshot.docs.map((d) =>
          TripModel.create({ id: d.id, ...d.data() })
        );
        if (typeof callback === 'function') callback(list);
      },
      (err) => {
        console.warn('[TripRepository] subscribeSearchingTrips error:', err?.message);
      }
    );
  },

  subscribeToTrip(tripId, onUpdate) {
    if (!tripId) return () => {};
    const tripRef = doc(firestoreDb, TRIPS_COLLECTION, tripId);

    return onSnapshot(
      tripRef,
      { includeMetadataChanges: true },
      (snapshot) => {
        if (snapshot.exists() && typeof onUpdate === 'function') {
          onUpdate(TripModel.create({ id: snapshot.id, ...snapshot.data() }));
        }
      },
      (err) => {
        console.warn('[TripRepository] subscribeToTrip error:', err?.message);
      }
    );
  },

  async getCustomerTrips(customerId) {
    const q = query(
      collection(firestoreDb, TRIPS_COLLECTION),
      where('customerId', '==', customerId),
      orderBy('requestedAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) =>
      TripModel.create({ id: d.id, ...d.data() })
    );
  },

  async getDriverTrips(driverId) {
    const q = query(
      collection(firestoreDb, TRIPS_COLLECTION),
      where('driverId', '==', driverId),
      orderBy('requestedAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) =>
      TripModel.create({ id: d.id, ...d.data() })
    );
  },
};

export default TripRepository;
