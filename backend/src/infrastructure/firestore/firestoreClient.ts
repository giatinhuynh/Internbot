import '../config/firebaseAdmin';
import { getFirestore } from 'firebase-admin/firestore';

export const db = getFirestore();
