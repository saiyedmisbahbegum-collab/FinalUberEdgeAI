import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { firebaseAuth } from '../firebase/native';
import { GoogleAuthProvider } from '@react-native-firebase/auth';

GoogleSignin.configure({
  webClientId:
    '697075018959-qveu2lertu5kllv1e5btdh26o5ebt248.apps.googleusercontent.com',
});

export const signInWithGoogle = async () => {
  try {
    await GoogleSignin.hasPlayServices({
      showPlayServicesUpdateDialog: true,
    });

    const response = await GoogleSignin.signIn();

    if (response.type !== 'success') {
      return {
        success: false,
        cancelled: true,
      };
    }

    const { idToken } = response.data;

    const googleCredential =
      GoogleAuthProvider.credential(idToken);

    const userCredential =
      await firebaseAuth.signInWithCredential(googleCredential);

    return {
      success: true,
      user: userCredential.user,
    };
  } catch (error) {
    return {
      success: false,
      cancelled: false,
      error: error.message,
    };
  }
};


export const verifyGoogleEmailOnly = async () => {
  try {
    await GoogleSignin.hasPlayServices({
      showPlayServicesUpdateDialog: true,
    });

    // Clear previous picker selection so user can pick any Gmail account
    await GoogleSignin.signOut().catch(() => {});

    const response = await GoogleSignin.signIn();

    if (response.type !== 'success') {
      return {
        success: false,
        cancelled: true,
      };
    }

    const googleUser = response.data?.user || response.user || {};
    const email = googleUser.email?.trim() || '';

    if (!email) {
      return {
        success: false,
        cancelled: false,
        error: 'Unable to retrieve Gmail address from Google.',
      };
    }

    return {
      success: true,
      email,
      photoURL: googleUser.photo || googleUser.photoURL || '',
    };
  } catch (error) {
    const isCancelled =
      error?.code === 'SIGN_IN_CANCELLED' || error?.code === '12501';

    return {
      success: false,
      cancelled: isCancelled,
      error: isCancelled ? '' : error.message,
    };
  }
};

export const signOutFromGoogle = async () => {
  try {
    await GoogleSignin.signOut();
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};
