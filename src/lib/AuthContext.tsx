import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile, UserRole, ServiceProvider } from '../types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  providerProfile: ServiceProvider | null;
  loading: boolean;
  createProfile: (role: UserRole, providerData?: Partial<ServiceProvider>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  providerProfile: null,
  loading: true,
  createProfile: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [providerProfile, setProviderProfile] = useState<ServiceProvider | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data() as UserProfile;
          setProfile(userData);
          
          if (userData.role === 'PROVIDER') {
            const providerDoc = await getDoc(doc(db, 'providers', firebaseUser.uid));
            if (providerDoc.exists()) {
              setProviderProfile(providerDoc.data() as ServiceProvider);
            }
          }
        } else {
          setProfile(null);
          setProviderProfile(null);
        }
      } else {
        setProfile(null);
        setProviderProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const createProfile = async (role: UserRole, providerData?: Partial<ServiceProvider>) => {
    if (!user) return;
    
    const newProfile: UserProfile = {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || user.phoneNumber || 'User',
      photoURL: user.photoURL || '',
      role: role,
      phoneNumber: user.phoneNumber || undefined,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    
    await setDoc(doc(db, 'users', user.uid), newProfile);
    setProfile(newProfile);

    if (role === 'PROVIDER' && providerData) {
      const newProvider: ServiceProvider = {
        uid: user.uid,
        category: providerData.category || 'Other',
        bio: providerData.bio || '',
        availability: providerData.availability || '',
        area: providerData.area || '',
        experience: providerData.experience || '',
        verified: false,
        rating: 5,
        reviewCount: 0,
        hourlyRate: providerData.hourlyRate || 0,
        skills: providerData.skills || [],
      };
      await setDoc(doc(db, 'providers', user.uid), newProvider);
      setProviderProfile(newProvider);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, providerProfile, loading, createProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
