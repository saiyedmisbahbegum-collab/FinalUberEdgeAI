
import {signInWithPhoneNumber, getIdTokenResult, signOut,} from '@react-native-firebase/auth';
import { firebaseAuth } from '../firebase/native';

class PhoneAuthRepository {
  confirmation = null;

  async sendPhoneOTP(phoneNumber) {
    try {
      this.confirmation = await signInWithPhoneNumber(
        firebaseAuth,
        phoneNumber
      );

      return { success: true };

    } catch (error) {
      this.confirmation = null;

      return {
        success: false,
        message: error.message,
        code: error.code,
      };
    }
  }

 
  async verifyPhoneOTP(otp) {
    try {
      if (!this.confirmation) {
        return {
          success: false,
          message: 'Verification session expired. Request a new OTP.',
        };
      }

      const result = await this.confirmation.confirm(otp);
      this.confirmation = null;

      const tokenResult = await getIdTokenResult(result.user, true);

      return {
        success: true,
        user: result.user,
        customClaims: tokenResult.claims,
      };

    } catch (error) {
      return {
        success: false,
        message: error.message,
        code: error.code,
      };
    }
  }

  async getAuthDetails() {
    try {
      const currentUser = firebaseAuth.currentUser;

      if (!currentUser) {
        return {
          success: false,
          message: 'No authenticated user found.',
        };
      }

      const tokenResult = await getIdTokenResult(currentUser, true);

      const providerData = currentUser.providerData || [];

      const authProvider = providerData.some(
        provider => provider.providerId === 'google.com'
      )
        ? 'google'
        : 'phone';

      const user = {
        uid: currentUser.uid,
        email: currentUser.email || '',
        phoneNo: currentUser.phoneNumber || '',
        photoURL: currentUser.photoURL || '',
        displayName: currentUser.displayName || '',
        authProvider,
        emailVerified: currentUser.emailVerified || false,
        phoneVerified: authProvider === 'phone'
          ? !!currentUser.phoneNumber
          : false,
        customClaims: tokenResult.claims,
      };

      return {
        success: true,
        user,
      };

    } catch (error) {
      console.error('Repository Get Auth Details Error:', error);

      return {
        success: false,
        message: error.message,
        code: error.code,
      };
    }
  }

  async resendPhoneOTP(phoneNumber) {
    return this.sendPhoneOTP(phoneNumber);
  }

  async logout() {
    try {
      await signOut(firebaseAuth);
      this.confirmation = null;

      return { success: true };

    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }
}

export default new PhoneAuthRepository();
