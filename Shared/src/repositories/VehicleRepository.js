import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from '@react-native-firebase/firestore';
import { firestoreDb } from '../firebase/native';
import VehicleModel from '../models/VehicleModel';

const VEHICLES_COLLECTION = 'vehicles';

export const VehicleRepository = {
  async saveVehicle(driverId, vehicleData = {}) {
    if (!driverId) throw new Error('driverId is required.');

    const model = VehicleModel.create({ ...vehicleData, driverId });
    const vehicleRef = doc(firestoreDb, VEHICLES_COLLECTION, driverId);
    const existing = await getDoc(vehicleRef).catch(() => null);

    const payload = {
      ...model,
      createdAt: existing?.exists()
        ? existing.data()?.createdAt || serverTimestamp()
        : serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(vehicleRef, payload, { merge: true });
    return model;
  },

  async getVehicleByDriverId(driverId) {
    if (!driverId) return null;
    const snap = await getDoc(doc(firestoreDb, VEHICLES_COLLECTION, driverId));
    return snap.exists()
      ? VehicleModel.create({ id: snap.id, ...snap.data() })
      : null;
  },

  async updateVehicle(driverId, updates = {}) {
    if (!driverId) return;
    await updateDoc(doc(firestoreDb, VEHICLES_COLLECTION, driverId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },
};

export default VehicleRepository;
