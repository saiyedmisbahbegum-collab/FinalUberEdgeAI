
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from '@react-native-firebase/firestore';
import { useState, useCallback } from 'react';

import { firebaseAuth, firestoreDb } from '../firebase/native';
import User from '../models/UserModel';

const USERS_COLLECTION = 'users';

class UserRepository {
  async saveUserProfile(userData) {
    const currentUser = firebaseAuth.currentUser;

    if (!currentUser) {
      throw new Error('User is not authenticated.');
    }

    const uid = currentUser.uid;
    const userRef = doc(firestoreDb,USERS_COLLECTION, uid);
    const snapshot = await getDoc(userRef);

    if (snapshot.exists()) {
      const updates = {
        updatedAt: serverTimestamp(),
      };

      ['firstName', 'lastName', 'email', 'photoURL'].forEach((field) => {
        if (userData[field]) {
          updates[field] = userData[field];
        }
      });

      await updateDoc(userRef, updates);
    } else {
      const user = new User({
        ...userData,
        uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await setDoc(userRef, user.toFirestore());
    }

    return this.getUserProfile(uid);
  }

  async getUserProfile(uid = firebaseAuth.currentUser?.uid) {
    if (!uid) {
      throw new Error('User is not authenticated.');
    }

    const userRef = doc(firestoreDb,USERS_COLLECTION, uid);
    const snapshot = await getDoc(userRef);

    if (!snapshot.exists()) return null;

    return User.fromFirestore(snapshot.data(), uid);
  }

  async updateUserProfile(userData) {
    const currentUser = firebaseAuth.currentUser;

    if (!currentUser) {
      throw new Error('User is not authenticated.');
    }

    const updates = {
      updatedAt: serverTimestamp(),
    };

    [
      'firstName',
      'lastName',
      'email',
      'phoneNo',
      'photoURL',
    ].forEach((field) => {
      if (userData[field] !== undefined && userData[field] !== null) {
        updates[field] = userData[field];
      }
    });

    const userRef = doc(firestoreDb,USERS_COLLECTION, currentUser.uid);
    await updateDoc(userRef, updates);

    return this.getUserProfile(currentUser.uid);
  }
  async createCustomer(userData) {
    try {
      const currentUser = firebaseAuth.currentUser;

      if (!currentUser) {
        throw new Error('User is not authenticated.');
      }

      const uid = currentUser.uid;
      const userRef = doc(firestoreDb,USERS_COLLECTION, uid);
      const snapshot = await getDoc(userRef);

      const customer = new User({
        uid,
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        phoneNo: currentUser.phoneNumber || '',
        role: 'customer',
        authProvider: 'phone',
        phoneVerified: true,
        accountStatus: 'pending',
        createdAt: snapshot.exists()
          ? snapshot.data().createdAt
          : serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await setDoc(userRef, customer.toFirestore());

      return {
        success: true,
        user: customer,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }
  async userCheckExists(uid) {
    try {
      const userRef = doc(firestoreDb,USERS_COLLECTION, uid);
      const snapshot = await getDoc(userRef);

      return {
        success: true,
        exists: snapshot.exists(),
        userData: snapshot.exists() ? snapshot.data() : null,
      };
    } catch (error) {
      return {
        success: false,
        exists: false,
        message: error.message,
      };
    }
  }
  async getUsersByIds(uids = []) {
    const uniqueIds = [...new Set(uids.filter(Boolean))];
    if (uniqueIds.length === 0) return {};
    const userMap = {};
    await Promise.all(
      uniqueIds.map(async (uid) => {
        const doc = await firestoreDb.collection(USERS_COLLECTION).doc(uid).get();
        if (doc.exists) {
          userMap[uid] = doc.data();
        }
      })
    );
    return userMap;
  }
    async updateUserEmail(uid, newEmail) {
    if (!uid) {
      throw new Error('User ID is required.');
    }

    const trimmedEmail = String(newEmail || '').trim();
    if (!trimmedEmail) {
      throw new Error('Valid email address is required.');
    }

    const q = query(
      collection(firestoreDb, USERS_COLLECTION),
      where('email', '==', trimmedEmail),
      limit(1)
    );
    const duplicateSnap = await getDocs(q);

    if (!duplicateSnap.empty && duplicateSnap.docs[0].id !== uid) {
      throw new Error('This Gmail address is already linked to another account.');
    }

    const userRef = doc(firestoreDb, USERS_COLLECTION, uid);
    await updateDoc(userRef, {
      email: trimmedEmail,
      emailVerified: true,
      updatedAt: serverTimestamp(),
    });

    return {
      success: true,
      email: trimmedEmail,
      emailVerified: true,
    };
  }

}

export default new UserRepository();
