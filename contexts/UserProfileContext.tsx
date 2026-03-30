import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from '@/template';
import { getUserProfile, updateUserProfile, UserProfile, UserRole } from '../services/profileService';

interface UserProfileContextType {
  profile: UserProfile | null;
  profileLoading: boolean;
  refreshProfile: () => Promise<void>;
  setUserRole: (role: UserRole) => Promise<{ error: string | null }>;
  updateProfile: (updates: Partial<Pick<UserProfile, 'role' | 'full_name' | 'company_name' | 'phone' | 'avatar_url'>>) => Promise<{ error: string | null }>;
}

export const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined);

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }
    setProfileLoading(true);
    const { data } = await getUserProfile(user.id);
    setProfile(data);
    setProfileLoading(false);
  }, [user]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const setUserRole = useCallback(async (role: UserRole) => {
    if (!user) return { error: 'Non authentifié' };
    const result = await updateUserProfile(user.id, { role });
    if (!result.error) {
      setProfile(prev => prev ? { ...prev, role } : null);
    }
    return result;
  }, [user]);

  const updateProfileFn = useCallback(async (
    updates: Partial<Pick<UserProfile, 'role' | 'full_name' | 'company_name' | 'phone' | 'avatar_url'>>
  ) => {
    if (!user) return { error: 'Non authentifié' };
    const result = await updateUserProfile(user.id, updates);
    if (!result.error) {
      setProfile(prev => prev ? { ...prev, ...updates } : null);
    }
    return result;
  }, [user]);

  return (
    <UserProfileContext.Provider value={{
      profile,
      profileLoading,
      refreshProfile,
      setUserRole,
      updateProfile: updateProfileFn,
    }}>
      {children}
    </UserProfileContext.Provider>
  );
}
