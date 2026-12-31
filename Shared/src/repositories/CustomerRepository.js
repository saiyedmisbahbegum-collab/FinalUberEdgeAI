import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
} from '@react-native-firebase/firestore';

import { firebaseAuth, firestoreDb } from '../firebase/native';
import CustomerModel from '../models/CustomerModel';

const CUSTOMERS_COLLECTION = 'customers';

class CustomerRepository {
  async getCustomerProfile(uid = firebaseAuth.currentUser?.uid) {
    if (!uid) {
      throw new Error('Customer is not authenticated.');
    }

    const customerRef = doc(firestoreDb, CUSTOMERS_COLLECTION, uid);
    const snapshot = await getDoc(customerRef);

    if (!snapshot.exists()) return null;

    return CustomerModel.create({ id: snapshot.id, ...snapshot.data() });
  }

  async syncDefaultLocation({ state = '', defaultAddress = '' }) {
    const currentUser = firebaseAuth.currentUser;
    if (!currentUser) {
      throw new Error('Customer is not authenticated.');
    }

    const uid = currentUser.uid;
    const customerRef = doc(firestoreDb, CUSTOMERS_COLLECTION, uid);
    const snapshot = await getDoc(customerRef);

    if (snapshot.exists()) {
      const updates = {
        updatedAt: serverTimestamp(),
      };
      if (state) updates.state = String(state).trim();
      if (defaultAddress) updates.defaultAddress = String(defaultAddress).trim();

      await updateDoc(customerRef, updates);
    } else {
      const payload = CustomerModel.toFirestore(
        {
          cid: uid,
          uid,
          state,
          defaultAddress,
          isNew: true,
        },
        serverTimestamp()
      );
      await setDoc(customerRef, payload);
    }

    return this.getCustomerProfile(uid);
  }

  subscribeToCustomer(uid = firebaseAuth.currentUser?.uid, onUpdate) {
    if (!uid || typeof onUpdate !== 'function') return () => {};
    const customerRef = doc(firestoreDb, CUSTOMERS_COLLECTION, uid);

    return onSnapshot(customerRef, (snapshot) => {
      if (snapshot.exists()) {
        onUpdate(CustomerModel.create({ id: snapshot.id, ...snapshot.data() }));
      }
    });
  }
}

export default new CustomerRepository();
