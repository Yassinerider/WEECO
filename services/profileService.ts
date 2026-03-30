import { getSupabaseClient } from '@/template';

export type UserRole = 'hr' | 'trainer';

export interface UserProfile {
  id: string;
  username: string | null;
  email: string;
  role: UserRole;
  full_name: string | null;
  company_name: string | null;
  phone: string | null;
  avatar_url: string | null;
}

const supabase = getSupabaseClient();

export async function getUserProfile(userId: string): Promise<{ data: UserProfile | null; error: string | null }> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) return { data: null, error: error.message };
  return { data: data as UserProfile, error: null };
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<Pick<UserProfile, 'role' | 'full_name' | 'company_name' | 'phone' | 'avatar_url'>>
): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('user_profiles')
    .update(updates)
    .eq('id', userId);

  if (error) return { error: error.message };
  return { error: null };
}
