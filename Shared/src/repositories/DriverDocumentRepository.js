import { firebaseAuth, firestoreDb } from '../firebase/native';
import DriverDocumentModel from '../models/DriverDocumentModel';
import SupabaseStorageService, { DOCUMENTS_BUCKET } from '../services/SupabaseStorageService';

const DRIVER_DOCUMENTS_COLLECTION = 'driverDocuments';
const SIGNED_URL_EXPIRY_SECONDS = 3600; // 1 hour

const docExists = (snap) =>
  typeof snap?.exists === 'function' ? snap.exists() : Boolean(snap?.exists);

const extractStoragePath = (value, bucket = DOCUMENTS_BUCKET) => {
  if (!value) return '';

  let normalized = String(value).trim();

  // Fix malformed "https://<uid>/..." strings that lack a domain name (no dot in host)
  const malformedMatch = normalized.match(/^https?:\/\/([^/]+)\/(.+)$/i);
  if (malformedMatch && !malformedMatch[1].includes('.')) {
    normalized = `${malformedMatch[1]}/${malformedMatch[2]}`;
  }

  // Clean leading slashes and accidental bucket prefix if stored in Firestore
  if (!normalized.startsWith('http://') && !normalized.startsWith('https://')) {
    const cleaned = normalized.replace(/^\/+/, '');
    const bucketPrefix = `${bucket}/`;
    return cleaned.startsWith(bucketPrefix)
      ? cleaned.slice(bucketPrefix.length)
      : cleaned;
  }

  const marker = `/${bucket}/`;
  const index = normalized.indexOf(marker);
  if (index !== -1) {
    const afterBucket = normalized.slice(index + marker.length);
    return decodeURIComponent(afterBucket.split('?')[0]);
  }

  return null;
};

export class DriverDocumentRepository {
  async resolveImageUrl(pathOrUrl) {
    if (!pathOrUrl) return '';

    const storagePath = extractStoragePath(pathOrUrl, DOCUMENTS_BUCKET);
    if (storagePath === null) {
      return pathOrUrl;
    }

    try {
      const signedUrl = await SupabaseStorageService.getSignedDocumentUrl(
        storagePath,
        SIGNED_URL_EXPIRY_SECONDS
      );
      return signedUrl || '';
    } catch (err) {
      console.error(
        `[DriverDocumentRepository] Failed to sign "${storagePath}":`,
        err
      );
      return '';
    }
  }

  async getDriverDocuments(did, uid) {
    if (!did && !uid) {
      throw new Error('Driver ID (did) is required.');
    }

    const colRef = firestoreDb.collection(DRIVER_DOCUMENTS_COLLECTION);
    let docSnap = null;

    if (did) {
      const byDidSnap = await colRef.doc(did).get();
      if (docExists(byDidSnap)) {
        docSnap = byDidSnap;
      }
    }

    if (!docSnap && uid) {
      const byUidSnap = await colRef.doc(uid).get();
      if (docExists(byUidSnap)) {
        docSnap = byUidSnap;
      }
    }

    // 3. Fallback: query by did field
    if (!docSnap && did) {
      const querySnap = await colRef.where('did', '==', did).limit(1).get();
      if (querySnap && !querySnap.empty) {
        docSnap = querySnap.docs[0];
      }
    }

    // 4. Fallback: query by uid field (matches your folder structure zLBh9W89RWSwLF7ov3KT9VEYY5r2/...)
    if (!docSnap && uid) {
      const queryByUidSnap = await colRef.where('uid', '==', uid).limit(1).get();
      if (queryByUidSnap && !queryByUidSnap.empty) {
        docSnap = queryByUidSnap.docs[0];
      }
    }

    if (!docSnap || !docExists(docSnap)) {
      return null;
    }

    const docModel = DriverDocumentModel.fromFirestore(
      docSnap.data(),
      docSnap.id
    );

    // Resolve all nested paths from DriverDocumentModel
    const [
      profilePhotoUrl,
      licenceFrontUrl,
      licenceBackUrl,
      aadhaarFrontUrl,
      aadhaarBackUrl,
      rcFrontUrl,
      rcBackUrl,
    ] = await Promise.all([
      this.resolveImageUrl(docModel.profilePhoto?.imagePath),
      this.resolveImageUrl(docModel.licence?.frontImagePath),
      this.resolveImageUrl(docModel.licence?.backImagePath),
      this.resolveImageUrl(docModel.aadhaar?.frontImagePath),
      this.resolveImageUrl(docModel.aadhaar?.backImagePath),
      this.resolveImageUrl(docModel.vehicleRC?.frontImagePath),
      this.resolveImageUrl(docModel.vehicleRC?.backImagePath),
    ]);

    return {
      ...docModel,
      uid: uid || docModel.uid,
      profilePhotoPath: profilePhotoUrl,
      licenceFrontImagePath: licenceFrontUrl,
      licenceBackImagePath: licenceBackUrl,
      aadhaarFrontImagePath: aadhaarFrontUrl,
      aadhaarBackImagePath: aadhaarBackUrl,
      rcFrontImagePath: rcFrontUrl,
      rcBackImagePath: rcBackUrl,
      profilePhoto: {
        ...docModel.profilePhoto,
        imagePath: profilePhotoUrl,
      },
      licence: {
        ...docModel.licence,
        frontImagePath: licenceFrontUrl,
        backImagePath: licenceBackUrl,
      },
      aadhaar: {
        ...docModel.aadhaar,
        frontImagePath: aadhaarFrontUrl,
        backImagePath: aadhaarBackUrl,
      },
      vehicleRC: {
        ...docModel.vehicleRC,
        frontImagePath: rcFrontUrl,
        backImagePath: rcBackUrl,
      },
    };
  }

  async saveDriverDocuments(documentData = {}) {
    const uid = documentData.uid || firebaseAuth.currentUser?.uid;
    const did = documentData.did;

    if (!uid) {
      throw new Error('User is not authenticated.');
    }

    if (!did) {
      throw new Error('Driver ID (did) is required to save documents.');
    }

    const now = new Date();
    const docRef = firestoreDb
      .collection(DRIVER_DOCUMENTS_COLLECTION)
      .doc(did);

    let existingSubmittedAt = null;
    try {
      const existingSnap = await docRef.get();
      if (docExists(existingSnap)) {
        existingSubmittedAt = existingSnap.data()?.submittedAt || null;
      }
    } catch (_readError) {
      // Document does not exist yet; proceed with initial creation
    }

    const documentModel = new DriverDocumentModel({
      ...documentData,
      did,
      uid,
      overallStatus: 'pending',
      submittedAt: existingSubmittedAt || now,
      updatedAt: now,
    });

    await docRef.set(documentModel.toFirestore(), { merge: true });

    const savedSnap = await docRef.get();

    return {
      success: true,
      message: 'Driver documents saved successfully.',
      documents: DriverDocumentModel.fromFirestore(
        savedSnap.data(),
        savedSnap.id
      ),
    };
  }

  async getAllDriverProfilePhotos() {
    const snapshot = await firestoreDb
      .collection(DRIVER_DOCUMENTS_COLLECTION)
      .get();

    const entries = await Promise.all(
      snapshot.docs.map(async (doc) => {
        const data = doc.data();
        const key = data.did || doc.id;
        const rawPath = data.profilePhoto?.imagePath || data.profilePhotoPath || '';
        const url = await this.resolveImageUrl(rawPath);
        return [key, url];
      })
    );

    return Object.fromEntries(entries);
  }

  static resolveImageUrl(pathOrUrl) {
    return driverDocumentRepository.resolveImageUrl(pathOrUrl);
  }

  static getDriverDocuments(did, uid) {
    return driverDocumentRepository.getDriverDocuments(did, uid);
  }

  static saveDriverDocuments(documentData) {
    return driverDocumentRepository.saveDriverDocuments(documentData);
  }

  static getAllDriverProfilePhotos() {
    return driverDocumentRepository.getAllDriverProfilePhotos();
  }
}

const driverDocumentRepository = new DriverDocumentRepository();

export default driverDocumentRepository;
