/* eslint-disable react/only-export-components */
import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword,
  signInWithPopup, signOut, updateProfile
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import { ensureUserDoc, getUserProfile } from '../services/userService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [cachedRole, setCachedRole] = useState(() => localStorage.getItem('bazaarpk-role') || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => onAuthStateChanged(auth, async (firebaseUser) => {
    setUser(firebaseUser);
    if (firebaseUser) {
      const nextProfile = await ensureUserDoc(firebaseUser);
      setProfile(nextProfile);
      setCachedRole(nextProfile?.role || '');
      localStorage.setItem('bazaarpk-role', nextProfile?.role || '');
    } else {
      setProfile(null);
      setCachedRole('');
      localStorage.removeItem('bazaarpk-role');
    }
    setLoading(false);
  }), []);

  async function register({ name, email, phone, password }) {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name });
    const nextProfile = await ensureUserDoc(credential.user, { displayName: name, phone });
    setProfile(nextProfile);
    setCachedRole(nextProfile?.role || '');
    localStorage.setItem('bazaarpk-role', nextProfile?.role || '');
    return credential.user;
  }

  async function login(email, password) {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const nextProfile = await ensureUserDoc(credential.user);
    setProfile(nextProfile);
    setCachedRole(nextProfile?.role || '');
    localStorage.setItem('bazaarpk-role', nextProfile?.role || '');
    return credential.user;
  }

  async function loginWithGoogle() {
    const credential = await signInWithPopup(auth, googleProvider);
    const nextProfile = await ensureUserDoc(credential.user);
    setProfile(nextProfile);
    setCachedRole(nextProfile?.role || '');
    localStorage.setItem('bazaarpk-role', nextProfile?.role || '');
    return credential.user;
  }

  const refreshProfile = useCallback(async function refreshProfile() {
    if (user) {
      const nextProfile = await getUserProfile(user.uid);
      setProfile(nextProfile);
      setCachedRole(nextProfile?.role || '');
      localStorage.setItem('bazaarpk-role', nextProfile?.role || '');
    }
  }, [user]);

  const value = useMemo(() => ({
    user, profile, loading, isAdmin: (profile?.role || cachedRole) === 'admin',
    register, login, loginWithGoogle, logout: () => signOut(auth), refreshProfile,
  }), [user, profile, cachedRole, loading, refreshProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
