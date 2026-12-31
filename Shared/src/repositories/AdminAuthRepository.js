import {
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { firebaseAuth, firestoreDb } from '../firebase/web';

const USERS_COLLECTION = 'users';

class AdminAuthRepository {
  async loginAdmin(email, password) {
    const cleanEmail = String(email || '').trim().toLowerCase();

    if (!cleanEmail || !password) {
      throw new Error('Email and password are required.');
    }

    const credential = await signInWithEmailAndPassword(
      firebaseAuth,
      cleanEmail,
      password
    );

    const authUser = credential.user;

    if (!authUser?.uid) {
      throw new Error('Authentication failed. No user ID returned.');
    }

    // Verify user exists in Firestore and has role === 'admin'
    const userDocRef = doc(firestoreDb, USERS_COLLECTION, authUser.uid);
    const userSnap = await getDoc(userDocRef);

    if (!userSnap.exists()) {
      await signOut(firebaseAuth);
      throw new Error('Admin profile not found. Access denied.');
    }

    const userData = userSnap.data();

    if (userData?.role !== 'admin') {
      await signOut(firebaseAuth);
      throw new Error('Access denied. You do not have admin privileges.');
    }

    if (
      userData?.accountStatus === 'suspended' ||
      userData?.accountStatus === 'blocked'
    ) {
      await signOut(firebaseAuth);
      throw new Error('This admin account has been disabled.');
    }

    return {
      success: true,
      admin: {
        uid: authUser.uid,
        email: authUser.email || cleanEmail,
        firstName: userData.firstName || 'Admin',
        lastName: userData.lastName || '',
        role: userData.role,
        photoURL: userData.photoURL || '',
      },
    };
  }

  async getCurrentAdmin() {
    const authUser = firebaseAuth.currentUser;
    if (!authUser?.uid) return null;

    const userDocRef = doc(firestoreDb, USERS_COLLECTION, authUser.uid);
    const userSnap = await getDoc(userDocRef);

    if (!userSnap.exists() || userSnap.data()?.role !== 'admin') {
      return null;
    }

    const userData = userSnap.data();
    return {
      uid: authUser.uid,
      email: authUser.email || '',
      firstName: userData.firstName || 'Admin',
      lastName: userData.lastName || '',
      role: userData.role,
      photoURL: userData.photoURL || '',
    };
  }

  async resetAdminPassword(email) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) {
      throw new Error('Please enter your admin email address.');
    }

    await sendPasswordResetEmail(firebaseAuth, cleanEmail);
    return { success: true };
  }

  async logoutAdmin() {
    await signOut(firebaseAuth);
    return { success: true };
  }
}

export default new AdminAuthRepository();
