import { createClient } from '@supabase/supabase-js';
import { decode } from 'base64-arraybuffer';
import { firebaseAuth } from '../firebase/native';

const SUPABASE_URL = 'https://hbpsvcmioplbbwqqgeng.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_rvTYmQvG96USLqZWEMmWbA_9zpibf-B';

export const AVATARS_BUCKET = 'driver-avatars';
export const DOCUMENTS_BUCKET = 'driver-documents';

let supabaseInstance = null;

export const getSupabaseClient = () => {
  if (supabaseInstance) return supabaseInstance;

  if (!SUPABASE_URL || !SUPABASE_URL.startsWith('https://')) {
    throw new Error(
      `Invalid SUPABASE_URL: "${SUPABASE_URL}". Please set your https://<project-id>.supabase.co URL.`
    );
  }

  supabaseInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    accessToken: async () => {
  const currentUser = firebaseAuth?.currentUser;
  if (!currentUser) {
    console.warn('[SupabaseStorageService] No firebaseAuth.currentUser found!');
    return null;
  }
  const token = await currentUser.getIdToken();
  console.log('[SupabaseStorageService] Firebase UID in token:', currentUser.uid);
  return token;
},

    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  return supabaseInstance;
};

class SupabaseStorageService {
  async uploadDriverFile(photo, folderPath, { isPublic = false } = {}) {
    if (!photo?.base64) {
      throw new Error('Image base64 data is missing.');
    }

    const supabase = getSupabaseClient();
    const bucket = isPublic ? AVATARS_BUCKET : DOCUMENTS_BUCKET;
    const contentType = photo.mimeType || 'image/jpeg';
    const extension = contentType === 'image/png' ? 'png' : 'jpg';
    const fileName = photo.fileName || `${Date.now()}.${extension}`;
    const fullPath = `${folderPath}/${fileName}`;

    const arrayBuffer = decode(photo.base64);

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(fullPath, arrayBuffer, {
        contentType,
        upsert: true,
      });

    if (uploadError) {
      throw new Error(
        uploadError.message || 'Failed to upload image to Supabase.'
      );
    }

    if (isPublic) {
      const { data } = supabase.storage.from(bucket).getPublicUrl(fullPath);
      return data.publicUrl;
    }

    return fullPath;
  }

  async getSignedDocumentUrl(filePath, expiresInSeconds = 3600) {
    if (!filePath) return null;

    const supabase = getSupabaseClient();
    const { data, error } = await supabase.storage
      .from(DOCUMENTS_BUCKET)
      .createSignedUrl(filePath, expiresInSeconds);

    if (error) {
      console.error('[SupabaseStorageService] getSignedDocumentUrl:', error);
      return null;
    }

    return data?.signedUrl || null;
  }
}

export default new SupabaseStorageService();
