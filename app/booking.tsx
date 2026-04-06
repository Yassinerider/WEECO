import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { theme } from '../constants/theme';
import { useAuth, useAlert } from '../template';
import { WeecoLabBanner } from '../components/ui/WeecoLabBanner';
import { GradientBackground } from '../components/layout/GradientBackground';
import {
  AdminCity, AdminService, AdminLocation, Booking,
  getCities, getServices, getLocations, getBookings, createBooking,
} from '../services/adminService';

type ViewMode = 'browse' | 'bookings';

export default function BookingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { showAlert } = useAlert();

  const [viewMode, setViewMode] = useState<ViewMode>('browse');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [cities, setCities] = useState<AdminCity[]>([]);
  const [services, setServices] = useState<AdminService[]>([]);
  const [locations, setLocations] = useState<AdminLocation[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Filters
  const [filterCity, setFilterCity] = useState('all');
  const [filterService, setFilterService] = useState('all');

  // Booking modal
  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<AdminLocation | null>(null);
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingParticipants, setBookingParticipants] = useState('1');

  const loadData = useCallback(async () => {
    setLoading(true);
    const [citiesRes, servicesRes, locationsRes, bookingsRes] = await Promise.all([
      getCities(),
      getServices(),
      getLocations(),
      user ? getBookings(user.id) : Promise.resolve({ data: [], error: null }),
    ]);
    if (citiesRes.data) setCities(citiesRes.data);
    if (servicesRes.data) setServices(servicesRes.data);
    if (locationsRes.data) setLocations(locationsRes.data);
    if (bookingsRes.data) setBookings(bookingsRes.data as Booking[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);

  const filteredLocations = locations.filter(loc => {
    if (filterCity !== 'all' && loc.city_id !== filterCity) return false;
    if (filterService !== 'all' && loc.service_id !== filterService) return false;
    return loc.is_active;
  });

  const openBookingModal = (location: AdminLocation) => {
    setSelectedLocation(location);
    setBookingNotes('');
    setBookingParticipants('1');
    setBookingModalVisible(true);
  };

  const handleBook = async () => {
    if (!user || !selectedLocation) return;
    setSaving(true);
    const { data, error } = await createBooking({
      user_id: user.id,
      location_id: selectedLocation.id,
      notes: bookingNotes || undefined,
      participants: parseInt(bookingParticipants) || 1,
    });
    setSaving(false);
    if (error) {
      showAlert('Erreur', error);
      return;
    }
    showAlert('Reservation confirmee', `Votre reservation pour "${selectedLocation.name}" a ete enregistree avec succes.`);
    setBookingModalVisible(false);
    loadData();
  };

  const statusConfig: Record<string, { label: string; color: string; icon: string }> = {
    pending: { label: 'En attente', color: '#F59E0B', icon: 'time' },
    confirmed: { label: 'Confirme', color: theme.primary, icon: 'checkmark-circle' },
    cancelled: { label: 'Annule', color: theme.error, icon: 'close-circle' },
    completed: { label: 'Termine', color: '#3B82F6', icon: 'flag' },
  };

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Reservations</Text>
          <Text style={styles.headerSub}>Trouvez et reservez un lieu de formation</Text>
        </View>
      </View>

      {/* View toggle */}
      <View style={styles.viewToggle}>
        <Pressable style={[styles.viewTab, viewMode === 'browse' && styles.viewTabActive]} onPress={() => setViewMode('browse')}>
          <Ionicons name="search" size={16} color={viewMode === 'browse' ? '#FFF' : theme.textSecondary} />
          <Text style={[styles.viewTabText, viewMode === 'browse' && { color: '#FFF' }]}>Explorer</Text>
        </Pressable>
        <Pressable style={[styles.viewTab, viewMode === 'bookings' && styles.viewTabActive]} onPress={() => setViewMode('bookings')}>
          <Ionicons name="calendar" size={16} color={viewMode === 'bookings' ? '#FFF' : theme.textSecondary} />
          <Text style={[styles.viewTabText, viewMode === 'bookings' && { color: '#FFF' }]}>Mes reservations</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : viewMode === 'browse' ? (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 16 }} showsVerticalScrollIndicator={false}>
          {/* Filters */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Filtrer par ville</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
              <Pressable style={[styles.chip, filterCity === 'all' && styles.chipActive]} onPress={() => setFilterCity('all')}>
                <Text style={[styles.chipText, filterCity === 'all' && { color: '#FFF' }]}>Toutes</Text>
              </Pressable>
              {cities.map(city => (
                <Pressable key={city.id} style={[styles.chip, filterCity === city.id && styles.chipActive]} onPress={() => setFilterCity(city.id)}>
                  <Text style={[styles.chipText, filterCity === city.id && { color: '#FFF' }]}>{city.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {services.length > 0 ? (
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Filtrer par service</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
                <Pressable style={[styles.chip, filterService === 'all' && styles.chipActive]} onPress={() => setFilterService('all')}>
                  <Text style={[styles.chipText, filterService === 'all' && { color: '#FFF' }]}>Tous</Text>
                </Pressable>
                {services.map(svc => (
                  <Pressable key={svc.id} style={[styles.chip, filterService === svc.id && styles.chipActive]} onPress={() => setFilterService(svc.id)}>
                    <Ionicons name={(svc.icon || 'briefcase') as any} size={14} color={filterService === svc.id ? '#FFF' : svc.color} style={{ marginRight: 4 }} />
                    <Text style={[styles.chipText, filterService === svc.id && { color: '#FFF' }]}>{svc.name}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}

          {/* Location cards */}
          <View style={{ paddingHorizontal: 16, marginTop: 8 }}>
            <Text style={styles.resultCount}>{filteredLocations.length} lieu{filteredLocations.length !== 1 ? 'x' : ''} disponible{filteredLocations.length !== 1 ? 's' : ''}</Text>

            {filteredLocations.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="business-outline" size={48} color={theme.textTertiary} />
                <Text style={styles.emptyTitle}>Aucun lieu disponible</Text>
                <Text style={styles.emptySub}>Aucun lieu ne correspond a vos criteres</Text>
              </View>
            ) : filteredLocations.map(loc => (
              <Pressable key={loc.id} style={styles.locationCard} onPress={() => openBookingModal(loc)}>
                <View style={styles.locationCardTop}>
                  <View style={[styles.locationIcon, { backgroundColor: (loc.service?.color || theme.secondary) + '15' }]}>
                    <Ionicons name={(loc.service?.icon || 'business') as any} size={24} color={loc.service?.color || theme.secondary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.locationName}>{loc.name}</Text>
                    {loc.address ? <Text style={styles.locationAddress}>{loc.address}</Text> : null}
                  </View>
                </View>
                <View style={styles.locationMeta}>
                  <View style={styles.locationMetaItem}>
                    <Ionicons name="location" size={14} color={theme.primary} />
                    <Text style={styles.locationMetaText}>{loc.city?.name || 'N/A'}</Text>
                  </View>
                  {loc.service ? (
                    <View style={styles.locationMetaItem}>
                      <Ionicons name={(loc.service.icon || 'briefcase') as any} size={14} color={loc.service.color || theme.secondary} />
                      <Text style={styles.locationMetaText}>{loc.service.name}</Text>
                    </View>
                  ) : null}
                  <View style={styles.locationMetaItem}>
                    <Ionicons name="people" size={14} color={theme.textSecondary} />
                    <Text style={styles.locationMetaText}>{loc.capacity} places</Text>
                  </View>
                </View>
                <View style={styles.locationFooter}>
                  {loc.daily_rate ? (
                    <Text style={styles.locationPrice}>{loc.daily_rate.toLocaleString('fr-FR')} DH/jour</Text>
                  ) : (
                    <Text style={styles.locationPriceFree}>Sur devis</Text>
                  )}
                  <View style={styles.bookBtn}>
                    <Ionicons name="calendar-outline" size={16} color="#FFF" />
                    <Text style={styles.bookBtnText}>Reserver</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }} showsVerticalScrollIndicator={false}>
          {bookings.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={48} color={theme.textTertiary} />
              <Text style={styles.emptyTitle}>Aucune reservation</Text>
              <Text style={styles.emptySub}>Explorez les lieux et faites votre premiere reservation</Text>
            </View>
          ) : bookings.map(booking => {
            const config = statusConfig[booking.status] || statusConfig.pending;
            return (
              <View key={booking.id} style={styles.bookingCard}>
                <View style={styles.bookingCardHeader}>
                  <View style={[styles.statusBadge, { backgroundColor: config.color + '15' }]}>
                    <Ionicons name={config.icon as any} size={14} color={config.color} />
                    <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
                  </View>
                  <Text style={styles.bookingDate}>
                    {new Date(booking.created_at).toLocaleDateString('fr-FR')}
                  </Text>
                </View>
                <Text style={styles.bookingLocationName}>{booking.location?.name || 'Lieu inconnu'}</Text>
                <Text style={styles.bookingCity}>{booking.location?.city?.name || ''}</Text>
                {booking.notes ? <Text style={styles.bookingNotes}>{booking.notes}</Text> : null}
                <View style={styles.bookingFooter}>
                  <Text style={styles.bookingParticipants}>{booking.participants} participant{booking.participants > 1 ? 's' : ''}</Text>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}

      {/* Booking Modal */}
      <Modal visible={bookingModalVisible} animationType="slide" transparent>
        <View style={modalStyles.overlay}>
          <View style={modalStyles.container}>
            <View style={modalStyles.header}>
              <Text style={modalStyles.title}>Reserver</Text>
              <Pressable onPress={() => setBookingModalVisible(false)} style={modalStyles.closeBtn}>
                <Ionicons name="close" size={24} color={theme.textPrimary} />
              </Pressable>
            </View>
            {selectedLocation ? (
              <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, gap: 16 }} showsVerticalScrollIndicator={false}>
                {/* Location summary */}
                <View style={modalStyles.summaryCard}>
                  <View style={[styles.locationIcon, { backgroundColor: (selectedLocation.service?.color || theme.secondary) + '15' }]}>
                    <Ionicons name={(selectedLocation.service?.icon || 'business') as any} size={24} color={selectedLocation.service?.color || theme.secondary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: theme.textPrimary }}>{selectedLocation.name}</Text>
                    <Text style={{ fontSize: 13, color: theme.textSecondary, marginTop: 2 }}>{selectedLocation.city?.name} {selectedLocation.address ? `- ${selectedLocation.address}` : ''}</Text>
                    {selectedLocation.daily_rate ? (
                      <Text style={{ fontSize: 15, fontWeight: '700', color: theme.primary, marginTop: 4 }}>{selectedLocation.daily_rate.toLocaleString('fr-FR')} DH/jour</Text>
                    ) : null}
                  </View>
                </View>

                {/* Participants */}
                <View>
                  <Text style={modalStyles.fieldLabel}>Nombre de participants</Text>
                  <TextInput
                    style={modalStyles.fieldInput}
                    value={bookingParticipants}
                    onChangeText={setBookingParticipants}
                    keyboardType="number-pad"
                    placeholder="1"
                    placeholderTextColor={theme.textTertiary}
                  />
                  <Text style={{ fontSize: 11, color: theme.textTertiary, marginTop: 4 }}>Capacite max: {selectedLocation.capacity} places</Text>
                </View>

                {/* Notes */}
                <View>
                  <Text style={modalStyles.fieldLabel}>Notes (optionnel)</Text>
                  <TextInput
                    style={[modalStyles.fieldInput, { height: 80, textAlignVertical: 'top' }]}
                    value={bookingNotes}
                    onChangeText={setBookingNotes}
                    placeholder="Precisions sur la formation, besoins specifiques..."
                    placeholderTextColor={theme.textTertiary}
                    multiline
                  />
                </View>
              </ScrollView>
            ) : null}
            <View style={modalStyles.footer}>
              <Pressable style={modalStyles.cancelBtn} onPress={() => setBookingModalVisible(false)}>
                <Text style={modalStyles.cancelText}>Annuler</Text>
              </Pressable>
              <Pressable style={[modalStyles.saveBtn, saving && { opacity: 0.6 }]} onPress={handleBook} disabled={saving}>
                {saving ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={modalStyles.saveText}>Confirmer</Text>}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.surface, alignItems: 'center', justifyContent: 'center', ...theme.shadows.card },
  headerTitle: { fontSize: 22, fontWeight: '700', color: theme.textPrimary },
  headerSub: { fontSize: 13, color: theme.textSecondary, marginTop: 2 },
  viewToggle: { flexDirection: 'row', marginHorizontal: 16, backgroundColor: theme.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: theme.border, marginBottom: 8, ...theme.shadows.card },
  viewTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 10, gap: 6 },
  viewTabActive: { backgroundColor: theme.primary },
  viewTabText: { fontSize: 13, fontWeight: '600', color: theme.textSecondary },
  filterSection: { marginBottom: 8 },
  filterLabel: { fontSize: 11, fontWeight: '700', color: theme.textTertiary, letterSpacing: 1, paddingHorizontal: 16, marginBottom: 8, marginTop: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: theme.surface, borderWidth: 1.5, borderColor: theme.border },
  chipActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: theme.textSecondary },
  resultCount: { fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 12 },
  locationCard: { backgroundColor: theme.surface, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  locationCardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  locationIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  locationName: { fontSize: 16, fontWeight: '700', color: theme.textPrimary },
  locationAddress: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
  locationMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 12 },
  locationMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationMetaText: { fontSize: 12, color: theme.textSecondary, fontWeight: '500' },
  locationFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: theme.borderLight, paddingTop: 12 },
  locationPrice: { fontSize: 16, fontWeight: '700', color: theme.primary },
  locationPriceFree: { fontSize: 14, fontWeight: '600', color: theme.textSecondary },
  bookBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: theme.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  bookBtnText: { fontSize: 14, fontWeight: '700', color: '#FFF' },
  emptyState: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: theme.textPrimary },
  emptySub: { fontSize: 14, color: theme.textSecondary, textAlign: 'center', paddingHorizontal: 32 },
  bookingCard: { backgroundColor: theme.surface, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  bookingCardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: '600' },
  bookingDate: { fontSize: 12, color: theme.textTertiary },
  bookingLocationName: { fontSize: 16, fontWeight: '700', color: theme.textPrimary },
  bookingCity: { fontSize: 13, color: theme.textSecondary, marginTop: 2 },
  bookingNotes: { fontSize: 13, color: theme.textSecondary, marginTop: 6, fontStyle: 'italic' },
  bookingFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: theme.borderLight },
  bookingParticipants: { fontSize: 13, fontWeight: '600', color: theme.textSecondary },
});

const modalStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  container: { backgroundColor: theme.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '80%', ...theme.shadows.modal },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: theme.borderLight },
  title: { fontSize: 18, fontWeight: '700', color: theme.textPrimary },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: theme.backgroundTertiary, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', gap: 12, padding: 20, borderTopWidth: 1, borderTopColor: theme.borderLight },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: theme.backgroundTertiary, alignItems: 'center' },
  cancelText: { fontSize: 15, fontWeight: '600', color: theme.textSecondary },
  saveBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: theme.primary, alignItems: 'center' },
  saveText: { fontSize: 15, fontWeight: '700', color: '#FFF' },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: theme.textPrimary, marginBottom: 6 },
  fieldInput: {
    backgroundColor: theme.backgroundTertiary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: theme.textPrimary,
    borderWidth: 1,
    borderColor: theme.border,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}),
  },
  summaryCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: theme.surfaceTinted, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: theme.border },
});
