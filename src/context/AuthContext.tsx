import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import type { UserProfile, UserRole } from '../lib/types';
import { clampStr } from '../lib/validation';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserRole: (role: UserRole, displayName?: string, phone?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);
      if (!nextUser) {
        setProfile(null);
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      const emailVerifiedAdmin =
        nextUser.emailVerified && nextUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      setIsAdmin(emailVerifiedAdmin);

      try {
        // Check trusted admin registry if not bootstrapped email
        if (!emailVerifiedAdmin) {
          const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
          if (adminSnap.exists()) {
            setIsAdmin(true);
          }
        }

        const userRef = doc(db, 'users', nextUser.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          setProfile(snap.data() as UserProfile);
        } else if (nextUser.emailVerified && nextUser.email) {
          const newProfile: Record<string, unknown> = {
            uid: nextUser.uid,
            displayName: clampStr(nextUser.displayName || 'Creative Member', 100),
            email: clampStr(nextUser.email, 160),
            photoURL: clampStr(nextUser.photoURL || '', 1000),
            role: 'customer' as UserRole,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newProfile);
          setProfile({
            uid: nextUser.uid,
            displayName: newProfile.displayName as string,
            email: newProfile.email as string,
            photoURL: newProfile.photoURL as string,
            role: 'customer',
          });
        }
      } catch (error) {
        console.error('Auth profile sync issue:', error);
        setAuthError(error instanceof Error ? error.message : 'Unable to sync account profile.');
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Google sign-in could not be completed.';
      setAuthError(msg);
      throw error;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
    setIsAdmin(false);
  };

  const updateUserRole = async (role: UserRole, displayName?: string, phone?: string) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    try {
      const updates: Record<string, unknown> = {
        role,
        updatedAt: serverTimestamp(),
      };
      if (displayName !== undefined && displayName.trim()) {
        updates.displayName = clampStr(displayName, 100);
      }
      if (phone !== undefined) {
        updates.phone = clampStr(phone, 30);
      }
      await updateDoc(doc(db, 'users', user.uid), updates);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              role,
              displayName: (updates.displayName as string) || prev.displayName,
              phone: phone !== undefined ? clampStr(phone, 30) : prev.phone,
            }
          : null
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, profile, authReady, isAdmin, authError, signInWithGoogle, logout, updateUserRole }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
