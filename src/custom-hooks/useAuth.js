import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../firebase.config';
import { doc, getDoc } from 'firebase/firestore';

const useAuth = () => {
  // Initialize from cache so there is ZERO flash of unauthenticated state or missing avatar/name
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const cached = localStorage.getItem('cachedAuthProfile');
      return cached ? JSON.parse(cached) : null;
    } catch (e) {
      return null;
    }
  });

  const [loading, setLoading] = useState(!currentUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // Fetch complete profile from Firestore
          const userDocSnap = await getDoc(doc(db, 'users', user.uid));
          const firestoreData = userDocSnap.exists() ? userDocSnap.data() : null;

          const profileData = {
            uid: user.uid,
            email: user.email,
            displayName: firestoreData?.displayName || user.displayName || user.email?.split('@')[0],
            photoURL: firestoreData?.photoURL || user.photoURL || null,
            role: firestoreData?.role || 'customer',
          };

          localStorage.setItem('cachedAuthProfile', JSON.stringify(profileData));
          setCurrentUser(profileData);
        } catch (err) {
          console.error('Error fetching user document in useAuth:', err);
          setCurrentUser(user);
        }
      } else {
        localStorage.removeItem('cachedAuthProfile');
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return {
    currentUser,
    loading,
  };
};

export default useAuth;