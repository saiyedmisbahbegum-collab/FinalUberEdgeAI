import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from '@react-native-firebase/firestore';
import { firestoreDb } from '../firebase/native';
import OnlineDriverModel from '../models/OnlineDriverModel';
import { normalizeVehicleType } from '../models/VehicleModel';

const ONLINE_DRIVERS_COLLECTION = 'onlineDrivers';

export const OnlineDriverRepository = {
  // Creates or updates the single presence doc `onlineDrivers/{driverId}`
  async goOnline(driverId, presenceData = {}) {
    if (!driverId || driverId === 'drv_local_01') return null;

    const normalizedType = normalizeVehicleType(presenceData.vehicleType);
    const payload = {
      driverId: String(driverId),
      driverName: String(presenceData.driverName || 'Driver Partner'),
      driverPhone: String(presenceData.driverPhone || ''),
      vehicleType: normalizedType,
      vehicleModel: String(presenceData.vehicleModel || ''),
      vehicleNumber: String(
        presenceData.vehicleNumber || 'GJ-05-AB-1234'
      ).toUpperCase(),
      isAvailable: true,
      latitude: Number(presenceData.latitude || 21.1702),
      longitude: Number(presenceData.longitude || 72.8311),
      city: String(presenceData.city || 'Surat'),
      onlineSince: serverTimestamp(),
      lastHeartbeatAt: serverTimestamp(),
    };

    await setDoc(
      doc(firestoreDb, ONLINE_DRIVERS_COLLECTION, driverId),
      payload,
      { merge: true }
    );

    return OnlineDriverModel.create(payload);
  },

  async setAvailability(driverId, isAvailable) {
    if (!driverId || driverId === 'drv_local_01') return;
    await updateDoc(doc(firestoreDb, ONLINE_DRIVERS_COLLECTION, driverId), {
      isAvailable: Boolean(isAvailable),
      lastHeartbeatAt: serverTimestamp(),
    }).catch(() => {});
  },

  async updateLocation(driverId, coords) {
    if (!driverId || driverId === 'drv_local_01' || !Array.isArray(coords)) return;
    await updateDoc(doc(firestoreDb, ONLINE_DRIVERS_COLLECTION, driverId), {
      longitude: Number(coords[0]),
      latitude: Number(coords[1]),
      lastHeartbeatAt: serverTimestamp(),
    }).catch(() => {});
  },

  async goOffline(driverId) {
    if (!driverId || driverId === 'drv_local_01') return;
    await deleteDoc(doc(firestoreDb, ONLINE_DRIVERS_COLLECTION, driverId)).catch(
      () => {}
    );
  },

  async getOnlineDriver(driverId) {
    if (!driverId) return null;
    const snap = await getDoc(
      doc(firestoreDb, ONLINE_DRIVERS_COLLECTION, driverId)
    );
    return snap.exists()
      ? OnlineDriverModel.create({ id: snap.id, ...snap.data() })
      : null;
  },

  // Subscribe to online available drivers (optionally filtered by vehicleType)
  subscribeAvailableDrivers(vehicleType, onUpdate) {
    const callback = typeof vehicleType === 'function' ? vehicleType : onUpdate;
    const constraints = [where('isAvailable', '==', true)];

    if (typeof vehicleType === 'string' && vehicleType) {
      constraints.push(
        where('vehicleType', '==', normalizeVehicleType(vehicleType))
      );
    }

    const q = query(
      collection(firestoreDb, ONLINE_DRIVERS_COLLECTION),
      ...constraints
    );

    return onSnapshot(q, (snapshot) => {
      const drivers = snapshot.docs.map((d) =>
        OnlineDriverModel.create({ id: d.id, ...d.data() })
      );
      if (typeof callback === 'function') callback(drivers);
    });
  },
};

export default OnlineDriverRepository;
