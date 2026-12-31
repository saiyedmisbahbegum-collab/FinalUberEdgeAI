import { firebaseAuth, firestoreDb } from '../firebase/native';
import Driver from '../models/DriverModel';
import VehicleRepository from './VehicleRepository';
import OnlineDriverRepository from './OnlineDriverRepository';

const DRIVERS_COLLECTION = 'drivers';

class DriverRepository {
  async getDriverProfile(uid = firebaseAuth.currentUser?.uid) {
    console.log('in get driver profile');
    if (!uid) {
      console.log('User is not authenticated.');
      throw new Error('User is not authenticated.');
    }

    const snapshot = await firestoreDb
      .collection(DRIVERS_COLLECTION)
      .where('uid', '==', uid)
      .limit(1)
      .get();

    if (snapshot.empty) {
      console.log('driver profile is empty');
      return null;
    }

    const driverDoc = snapshot.docs[0];

    const driver = Driver.fromFirestore(
      driverDoc.data(),
      driverDoc.id,
    );
    console.log('driver profile:', driver);
    return driver;
  }

  async driverUpload(driverData = {}) {
    console.log('in driver upload');
    const uid = firebaseAuth.currentUser?.uid;

    if (!uid) {
      throw new Error(
        'User is not authenticated. Please sign in again.',
      );
    }

    const now = new Date();
    const driverRef = firestoreDb.collection(DRIVERS_COLLECTION);

    const snapshot = await driverRef
      .where('uid', '==', uid)
      .limit(1)
      .get();

    const driverFields = {
      uid,
      state: driverData.state || '',
      city: driverData.city || '',
      vehicleType: driverData.vehicleType || '',
      registrationStatus: 'in_progress',
      registrationReason: '',
      isProfileComplete: false,
      isAvailable: false,
      approvedAt: null,
      approvedBy: '',
      updatedAt: now,
    };

    let savedDocId;

    if (!snapshot.empty) {
      const existingDoc = snapshot.docs[0];
      console.log('already register driver');
      await existingDoc.ref.update(driverFields);

      savedDocId = existingDoc.id;
    } else {
      console.log('creating new driver');
      const newDoc = driverRef.doc();
      const newDriver = new Driver({
        ...driverFields,
        did: newDoc.id,
        createdAt: now,
      });

      console.log('uploading driver is', newDriver);
      await newDoc.set(newDriver.toFirestore());
      savedDocId = newDoc.id;
    }

    const savedSnapshot = await driverRef
      .doc(savedDocId)
      .get();

    return {
      success: true,
      message: 'Driver profile saved successfully.',
      driver: Driver.fromFirestore(
        savedSnapshot.data(),
        savedDocId,
      ),
    };
  }

  async saveDriverProfile(driverData = {}) {
    const uid = driverData.uid || firebaseAuth.currentUser?.uid;

    if (!uid) {
      throw new Error('User is not authenticated.');
    }

    const existingDriver = await this.getDriverProfile(uid);
    const now = new Date();

    const driver = new Driver({
      ...driverData,
      uid,
      updatedAt: now,
      createdAt: existingDriver?.createdAt || now,
    });

    if (existingDriver?.did) {
      await firestoreDb
        .collection(DRIVERS_COLLECTION)
        .doc(existingDriver.did)
        .update(driver.toFirestore());

      return this.getDriverProfile(uid);
    }

    const newDoc = await firestoreDb
      .collection(DRIVERS_COLLECTION)
      .add(driver.toFirestore());

    return Driver.fromFirestore(
      driver.toFirestore(),
      newDoc.id,
    );
  }

  async updateDriverProfile(driverData = {}) {
    const uid = driverData.uid || firebaseAuth.currentUser?.uid;

    if (!uid) {
      throw new Error('User is not authenticated.');
    }

    const existingDriver = await this.getDriverProfile(uid);

    if (!existingDriver?.did) {
      throw new Error('Driver profile not found.');
    }

    const updates = {
      updatedAt: new Date(),
    };

    [
      'state',
      'city',
      'vehicleType',
      'registrationStatus',
      'registrationReason',
      'isProfileComplete',
      'isAvailable',
      'approvedAt',
      'approvedBy',
    ].forEach((field) => {
      if (driverData[field] !== undefined) {
        updates[field] = driverData[field];
      }
    });

    await firestoreDb
      .collection(DRIVERS_COLLECTION)
      .doc(existingDriver.did)
      .update(updates);

    return this.getDriverProfile(uid);
  }

  async driverCheckExists(uid) {
    try {
      if (!uid) {
        return {
          success: false,
          exists: false,
          message: 'UID is required.',
        };
      }

      const driver = await this.getDriverProfile(uid);

      return {
        success: true,
        exists: Boolean(driver),
        driverData: driver,
      };
    } catch (error) {
      console.error('[DriverRepository] driverCheckExists:', error);

      return {
        success: false,
        exists: false,
        message:
          error?.message ||
          'Unable to check driver profile.',
      };
    }
  }

  async getAllDrivers() {
    const snapshot = await firestoreDb.collection(DRIVERS_COLLECTION).get();

    if (snapshot.empty) {
      return [];
    }

    return snapshot.docs.map((doc) =>
      Driver.fromFirestore(doc.data(), doc.id),
    );
  }

  async getDriverById(did) {
    if (!did) return null;

    const driverdata = await firestoreDb
      .collection(DRIVERS_COLLECTION)
      .where('did', '==', did)
      .limit(1)
      .get();

    if (driverdata.empty) {
      return null;
    }
    const doc = driverdata.docs[0];
    return Driver.fromFirestore(doc.data(), doc.id);
  }

  async updateDriverStatus(
    did,
    { registrationStatus, registrationReason = '', approvedBy = '' } = {}
  ) {
    if (!did) {
      throw new Error('Driver ID (did) is required.');
    }

    const allowedStatuses = ['in_progress', 'pending', 'approved', 'rejected', 'suspended'];
    if (!registrationStatus || !allowedStatuses.includes(registrationStatus)) {
      throw new Error(`Invalid registration status: ${registrationStatus}`);
    }

    const now = new Date();
    const isApproved = registrationStatus === 'approved';
    const isRejected = registrationStatus === 'rejected';

    const updates = {
      registrationStatus,
      registrationReason: isRejected ? registrationReason.trim() : '',
      updatedAt: now,
      approvedAt: isApproved ? now : null,
      approvedBy: isApproved ? approvedBy : '',
      ...(isApproved ? { isProfileComplete: true } : {}),
    };

    let driver = firestoreDb.collection(DRIVERS_COLLECTION).doc(did);
    let doc = await driver.get();

    if (!doc.exists) {
      const res = await firestoreDb
        .collection(DRIVERS_COLLECTION)
        .where('did', '==', did)
        .limit(1)
        .get();

      if (res.empty) {
        throw new Error(`Driver not found for DID: ${did}`);
      }

      driver = res.docs[0].ref;
    }

    await driver.update(updates);

    const updated = await driver.get();
    if (!updated.exists) {
      throw new Error('Failed to fetch updated driver document.');
    }

    return Driver.fromFirestore(updated.data(), updated.id);
  }

  // =========================================================
  // VEHICLES & ONLINE DRIVERS DELEGATION METHODS
  // =========================================================

  async saveVehicleProfile(driverId, vehicleData = {}) {
    return VehicleRepository.saveVehicle(driverId, vehicleData);
  }

  async getVehicleProfile(driverId) {
    return VehicleRepository.getVehicleByDriverId(driverId);
  }

  async setDriverOnline(driverId, presenceData = {}) {
    if (!driverId || driverId === 'drv_local_01') return null;

    // Also update `isAvailable: true` on `drivers/{did}` using your existing method
    await this.updateDriverProfile({ uid: driverId, isAvailable: true }).catch(
      () => {}
    );

    return OnlineDriverRepository.goOnline(driverId, presenceData);
  }

  async setOnlineDriverAvailability(driverId, isAvailable) {
    if (!driverId || driverId === 'drv_local_01') return;

    await this.updateDriverProfile({
      uid: driverId,
      isAvailable: Boolean(isAvailable),
    }).catch(() => {});

    return OnlineDriverRepository.setAvailability(driverId, isAvailable);
  }

  async updateOnlineDriverLocation(driverId, coords) {
    return OnlineDriverRepository.updateLocation(driverId, coords);
  }

  async setDriverOffline(driverId) {
    if (!driverId || driverId === 'drv_local_01') return;

    await this.updateDriverProfile({ uid: driverId, isAvailable: false }).catch(
      () => {}
    );

    return OnlineDriverRepository.goOffline(driverId);
  }
}

export default new DriverRepository();
