
'use client';

import React, { useMemo, useEffect } from 'react';
import { initializeFirebase } from './index';
import { FirebaseProvider } from './provider';
import { signInAnonymously } from 'firebase/auth';

export const FirebaseClientProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { firebaseApp, auth, firestore } = useMemo(() => initializeFirebase(), []);

  useEffect(() => {
    if (auth) {
      signInAnonymously(auth).catch((error) => {
        // Silent failure for anonymous auth, but useful for debugging if needed
        console.error("Anonymous auth failed:", error);
      });
    }
  }, [auth]);

  return (
    <FirebaseProvider firebaseApp={firebaseApp} auth={auth} firestore={firestore}>
      {children}
    </FirebaseProvider>
  );
};
