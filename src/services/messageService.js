import { addDoc, collection, serverTimestamp, getDocs, query, orderBy, updateDoc, deleteDoc, doc } from 'firebase/firestore';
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

// ---------- Admin side (allowed only for role == 'admin' by firestore.rules) ----------

export const getMessages = async () => {
  const snap = await getDocs(query(collection(db, 'messages'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

/** status: 'new' | 'read' | 'replied' */
export const updateMessageStatus = async (id, status) => {
  await updateDoc(doc(db, 'messages', id), { status });
};

export const deleteMessage = async (id) => {
  await deleteDoc(doc(db, 'messages', id));
};
