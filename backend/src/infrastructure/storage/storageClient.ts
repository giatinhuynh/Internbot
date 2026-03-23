import '../config/firebaseAdmin';
import { getStorage, type Storage } from 'firebase-admin/storage';

export function getBucket(name?: string): ReturnType<Storage['bucket']> {
  return getStorage().bucket(name);
}
