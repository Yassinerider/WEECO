import { getSupabaseClient } from '@/template';

const supabase = getSupabaseClient();

// ============ Types ============
export interface AdminCity {
  id: string;
  name: string;
  country: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminService {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminLocation {
  id: string;
  name: string;
  address: string | null;
  city_id: string;
  service_id: string | null;
  capacity: number;
  daily_rate: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  city?: AdminCity;
  service?: AdminService;
}

export interface AdminTimeSlot {
  id: string;
  location_id: string;
  date: string;
  start_time: string;
  end_time: string;
  max_bookings: number;
  current_bookings: number;
  is_available: boolean;
  created_at: string;
  location?: AdminLocation;
}

export interface Booking {
  id: string;
  user_id: string;
  time_slot_id: string | null;
  location_id: string | null;
  trainer_id: string | null;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  notes: string | null;
  participants: number;
  created_at: string;
  updated_at: string;
  time_slot?: AdminTimeSlot;
  location?: AdminLocation;
}

// ============ Cities ============
export async function getCities() {
  const { data, error } = await supabase
    .from('admin_cities')
    .select('*')
    .order('name');
  return { data: data as AdminCity[] | null, error: error?.message || null };
}

export async function createCity(city: { name: string; country?: string }) {
  const { data, error } = await supabase
    .from('admin_cities')
    .insert({ name: city.name, country: city.country || 'Maroc' })
    .select()
    .single();
  return { data: data as AdminCity | null, error: error?.message || null };
}

export async function updateCity(id: string, updates: Partial<AdminCity>) {
  const { data, error } = await supabase
    .from('admin_cities')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  return { data: data as AdminCity | null, error: error?.message || null };
}

export async function deleteCity(id: string) {
  const { error } = await supabase.from('admin_cities').delete().eq('id', id);
  return { error: error?.message || null };
}

// ============ Services ============
export async function getServices() {
  const { data, error } = await supabase
    .from('admin_services')
    .select('*')
    .order('name');
  return { data: data as AdminService[] | null, error: error?.message || null };
}

export async function createService(service: { name: string; description?: string; icon?: string; color?: string }) {
  const { data, error } = await supabase
    .from('admin_services')
    .insert(service)
    .select()
    .single();
  return { data: data as AdminService | null, error: error?.message || null };
}

export async function updateService(id: string, updates: Partial<AdminService>) {
  const { data, error } = await supabase
    .from('admin_services')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  return { data: data as AdminService | null, error: error?.message || null };
}

export async function deleteService(id: string) {
  const { error } = await supabase.from('admin_services').delete().eq('id', id);
  return { error: error?.message || null };
}

// ============ Locations ============
export async function getLocations() {
  const { data, error } = await supabase
    .from('admin_locations')
    .select('*, city:admin_cities(*), service:admin_services(*)')
    .order('name');
  return { data: data as AdminLocation[] | null, error: error?.message || null };
}

export async function createLocation(location: { name: string; address?: string; city_id: string; service_id?: string; capacity?: number; daily_rate?: number }) {
  const { data, error } = await supabase
    .from('admin_locations')
    .insert(location)
    .select('*, city:admin_cities(*), service:admin_services(*)')
    .single();
  return { data: data as AdminLocation | null, error: error?.message || null };
}

export async function updateLocation(id: string, updates: Partial<AdminLocation>) {
  const { data, error } = await supabase
    .from('admin_locations')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*, city:admin_cities(*), service:admin_services(*)')
    .single();
  return { data: data as AdminLocation | null, error: error?.message || null };
}

export async function deleteLocation(id: string) {
  const { error } = await supabase.from('admin_locations').delete().eq('id', id);
  return { error: error?.message || null };
}

// ============ Time Slots ============
export async function getTimeSlots(locationId?: string) {
  let query = supabase
    .from('admin_time_slots')
    .select('*, location:admin_locations(*, city:admin_cities(*))')
    .eq('is_available', true)
    .order('date')
    .order('start_time');
  if (locationId) {
    query = query.eq('location_id', locationId);
  }
  const { data, error } = await query;
  return { data: data as AdminTimeSlot[] | null, error: error?.message || null };
}

export async function createTimeSlot(slot: { location_id: string; date: string; start_time: string; end_time: string; max_bookings?: number }) {
  const { data, error } = await supabase
    .from('admin_time_slots')
    .insert(slot)
    .select()
    .single();
  return { data: data as AdminTimeSlot | null, error: error?.message || null };
}

export async function deleteTimeSlot(id: string) {
  const { error } = await supabase.from('admin_time_slots').delete().eq('id', id);
  return { error: error?.message || null };
}

// ============ Bookings ============
export async function getBookings(userId?: string) {
  let query = supabase
    .from('bookings')
    .select('*, location:admin_locations(*, city:admin_cities(*)), time_slot:admin_time_slots(*)')
    .order('created_at', { ascending: false });
  if (userId) {
    query = query.eq('user_id', userId);
  }
  const { data, error } = await query;
  return { data: data as Booking[] | null, error: error?.message || null };
}

export async function createBooking(booking: { user_id: string; time_slot_id?: string; location_id: string; trainer_id?: string; notes?: string; participants?: number }) {
  const { data, error } = await supabase
    .from('bookings')
    .insert(booking)
    .select('*, location:admin_locations(*, city:admin_cities(*)), time_slot:admin_time_slots(*)')
    .single();
  return { data: data as Booking | null, error: error?.message || null };
}

export async function updateBookingStatus(id: string, status: string) {
  const { data, error } = await supabase
    .from('bookings')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  return { data: data as Booking | null, error: error?.message || null };
}
