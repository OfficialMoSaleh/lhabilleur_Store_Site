import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase.config';

const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

/**
 * Saves a Contact or Services request to the `messages` collection.
 * Readable only by admins (see firestore.rules).
 * @param {'contact'|'consultation'} type
 */
export const submitMessage = async (type, fields) => {
  await addDoc(collection(db, 'messages'), {
    type,
    name: clip(fields.name, 120),
    email: clip(fields.email, 200),
    phone: clip(fields.phone, 40),
    subject: clip(fields.subject, 200),
    spaceType: clip(fields.spaceType, 100),
    consultationMode: clip(fields.consultationMode, 100),
    message: clip(fields.message, 3000),
    status: 'new',
    createdAt: new Date().toISOString(),
    serverTime: serverTimestamp(),
  });
};
