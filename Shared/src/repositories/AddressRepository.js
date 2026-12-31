import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from '@react-native-firebase/firestore';

import { firebaseAuth, firestoreDb } from '../firebase/native';
import AddressModel from '../models/AddressModel';

const ADDRESSES_COLLECTION = 'addresses';

class AddressRepository {
  async saveAddress(addressData = {}) {
    const currentUser = firebaseAuth.currentUser;
    const cid = addressData.cid || currentUser?.uid;

    if (!cid) {
      throw new Error('Customer is not authenticated.');
    }

    const isUpdate = Boolean(addressData.aid);
    const addressRef = isUpdate
      ? doc(firestoreDb, ADDRESSES_COLLECTION, addressData.aid)
      : doc(collection(firestoreDb, ADDRESSES_COLLECTION));

    const payload = AddressModel.toFirestore(
      {
        ...addressData,
        aid: addressRef.id,
        cid,
        isNew: !isUpdate,
      },
      serverTimestamp()
    );

    if (isUpdate) {
      await updateDoc(addressRef, payload);
    } else {
      await setDoc(addressRef, payload);
    }

    const savedSnap = await getDoc(addressRef);
    return AddressModel.create({ id: savedSnap.id, ...savedSnap.data() });
  }

  async deleteAddress(aid) {
    if (!aid) throw new Error('Address ID is required.');
    const addressRef = doc(firestoreDb, ADDRESSES_COLLECTION, aid);
    await deleteDoc(addressRef);
    return { success: true, aid };
  }

  async getCustomerAddresses(cid = firebaseAuth.currentUser?.uid) {
    if (!cid) return [];

    const q = query(
      collection(firestoreDb, ADDRESSES_COLLECTION),
      where('cid', '==', cid)
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((d) =>
      AddressModel.create({ id: d.id, ...d.data() })
    );
  }

  subscribeCustomerAddresses(cid = firebaseAuth.currentUser?.uid, onUpdate) {
    if (!cid || typeof onUpdate !== 'function') return () => {};

    const q = query(
      collection(firestoreDb, ADDRESSES_COLLECTION),
      where('cid', '==', cid)
    );

    return onSnapshot(q, (snapshot) => {
      const addresses = snapshot.docs.map((d) =>
        AddressModel.create({ id: d.id, ...d.data() })
      );
      onUpdate(addresses);
    });
  }
}

export default new AddressRepository();
