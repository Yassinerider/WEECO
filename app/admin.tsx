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
import { useAlert } from '../template';
import { WeecoLabBanner } from '../components/ui/WeecoLabBanner';
import { GradientBackground } from '../components/layout/GradientBackground';
import {
  AdminCity, AdminService, AdminLocation,
  getCities, createCity, updateCity, deleteCity,
  getServices, createService, updateService, deleteService,
  getLocations, createLocation, updateLocation, deleteLocation,
} from '../services/adminService';

type Tab = 'cities' | 'services' | 'locations';

// ============ ADD/EDIT MODAL ============
function FormModal({
  visible, title, onClose, onSave, saving, children,
}: {
  visible: boolean; title: string; onClose: () => void; onSave: () => void; saving: boolean; children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={modalStyles.overlay}>
        <View style={modalStyles.container}>
          <View style={modalStyles.header}>
            <Text style={modalStyles.title}>{title}</Text>
            <Pressable onPress={onClose} style={modalStyles.closeBtn}>
              <Ionicons name="close" size={24} color={theme.textPrimary} />
            </Pressable>
          </View>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, gap: 16 }} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
          <View style={modalStyles.footer}>
            <Pressable style={modalStyles.cancelBtn} onPress={onClose}>
              <Text style={modalStyles.cancelText}>Annuler</Text>
            </Pressable>
            <Pressable style={[modalStyles.saveBtn, saving && { opacity: 0.6 }]} onPress={onSave} disabled={saving}>
              {saving ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={modalStyles.saveText}>Enregistrer</Text>}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function FieldInput({ label, value, onChangeText, placeholder, multiline }: { label: string; value: string; onChangeText: (t: string) => void; placeholder?: string; multiline?: boolean }) {
  return (
    <View>
      <Text style={modalStyles.fieldLabel}>{label}</Text>
      <TextInput
        style={[modalStyles.fieldInput, multiline && { height: 80, textAlignVertical: 'top' }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textTertiary}
        multiline={multiline}
      />
    </View>
  );
}

function PickerField({ label, value, options, onSelect }: { label: string; value: string; options: { id: string; name: string }[]; onSelect: (id: string) => void }) {
  return (
    <View>
      <Text style={modalStyles.fieldLabel}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
        {options.map(opt => (
          <Pressable
            key={opt.id}
            style={[modalStyles.pickerChip, value === opt.id && modalStyles.pickerChipActive]}
            onPress={() => onSelect(opt.id)}
          >
            <Text style={[modalStyles.pickerChipText, value === opt.id && { color: '#FFF' }]}>{opt.name}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

// ============ MAIN SCREEN ============
export default function AdminScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { showAlert } = useAlert();

  const [tab, setTab] = useState<Tab>('cities');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [cities, setCities] = useState<AdminCity[]>([]);
  const [services, setServices] = useState<AdminService[]>([]);
  const [locations, setLocations] = useState<AdminLocation[]>([]);

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formCountry, setFormCountry] = useState('Maroc');
  const [formDescription, setFormDescription] = useState('');
  const [formIcon, setFormIcon] = useState('briefcase');
  const [formColor, setFormColor] = useState('#2E9D3E');
  const [formAddress, setFormAddress] = useState('');
  const [formCityId, setFormCityId] = useState('');
  const [formServiceId, setFormServiceId] = useState('');
  const [formCapacity, setFormCapacity] = useState('20');
  const [formDailyRate, setFormDailyRate] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    const [citiesRes, servicesRes, locationsRes] = await Promise.all([
      getCities(),
      getServices(),
      getLocations(),
    ]);
    if (citiesRes.data) setCities(citiesRes.data);
    if (servicesRes.data) setServices(servicesRes.data);
    if (locationsRes.data) setLocations(locationsRes.data);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const resetForm = () => {
    setFormName('');
    setFormCountry('Maroc');
    setFormDescription('');
    setFormIcon('briefcase');
    setFormColor('#2E9D3E');
    setFormAddress('');
    setFormCityId('');
    setFormServiceId('');
    setFormCapacity('20');
    setFormDailyRate('');
    setEditingItem(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (item: any) => {
    setEditingItem(item);
    if (tab === 'cities') {
      setFormName(item.name);
      setFormCountry(item.country);
    } else if (tab === 'services') {
      setFormName(item.name);
      setFormDescription(item.description || '');
      setFormIcon(item.icon || 'briefcase');
      setFormColor(item.color || '#2E9D3E');
    } else {
      setFormName(item.name);
      setFormAddress(item.address || '');
      setFormCityId(item.city_id || '');
      setFormServiceId(item.service_id || '');
      setFormCapacity(String(item.capacity || 20));
      setFormDailyRate(item.daily_rate ? String(item.daily_rate) : '');
    }
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formName.trim()) {
      showAlert('Erreur', 'Le nom est requis.');
      return;
    }
    setSaving(true);
    try {
      if (tab === 'cities') {
        if (editingItem) {
          const { error } = await updateCity(editingItem.id, { name: formName, country: formCountry } as any);
          if (error) { showAlert('Erreur', error); setSaving(false); return; }
        } else {
          const { error } = await createCity({ name: formName, country: formCountry });
          if (error) { showAlert('Erreur', error); setSaving(false); return; }
        }
      } else if (tab === 'services') {
        if (editingItem) {
          const { error } = await updateService(editingItem.id, { name: formName, description: formDescription, icon: formIcon, color: formColor } as any);
          if (error) { showAlert('Erreur', error); setSaving(false); return; }
        } else {
          const { error } = await createService({ name: formName, description: formDescription, icon: formIcon, color: formColor });
          if (error) { showAlert('Erreur', error); setSaving(false); return; }
        }
      } else {
        if (!formCityId) { showAlert('Erreur', 'Selectionnez une ville.'); setSaving(false); return; }
        const locationData = {
          name: formName,
          address: formAddress,
          city_id: formCityId,
          service_id: formServiceId || undefined,
          capacity: parseInt(formCapacity) || 20,
          daily_rate: formDailyRate ? parseFloat(formDailyRate) : undefined,
        };
        if (editingItem) {
          const { error } = await updateLocation(editingItem.id, locationData as any);
          if (error) { showAlert('Erreur', error); setSaving(false); return; }
        } else {
          const { error } = await createLocation(locationData);
          if (error) { showAlert('Erreur', error); setSaving(false); return; }
        }
      }
      setModalVisible(false);
      resetForm();
      await loadData();
    } catch {
      showAlert('Erreur', 'Une erreur est survenue.');
    }
    setSaving(false);
  };

  const handleDelete = (id: string, name: string) => {
    showAlert('Supprimer', `Voulez-vous supprimer "${name}" ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          let result;
          if (tab === 'cities') result = await deleteCity(id);
          else if (tab === 'services') result = await deleteService(id);
          else result = await deleteLocation(id);
          if (result.error) showAlert('Erreur', result.error);
          else loadData();
        },
      },
    ]);
  };

  const ICON_OPTIONS = ['briefcase', 'school', 'people', 'globe', 'bulb', 'trophy', 'heart', 'star', 'rocket', 'shield-checkmark'];
  const COLOR_OPTIONS = ['#2E9D3E', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#EF4444', '#06B6D4', '#10B981', '#D97706', '#7C3AED'];

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Panneau Admin</Text>
          <Text style={styles.headerSub}>Gerez les villes, services et lieux</Text>
        </View>
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        {(['cities', 'services', 'locations'] as Tab[]).map(t => (
          <Pressable key={t} style={[styles.tabItem, tab === t && styles.tabItemActive]} onPress={() => setTab(t)}>
            <Ionicons
              name={t === 'cities' ? 'location' : t === 'services' ? 'briefcase' : 'business'}
              size={16}
              color={tab === t ? '#FFF' : theme.textSecondary}
            />
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'cities' ? 'Villes' : t === 'services' ? 'Services' : 'Lieux'}
            </Text>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 80 }} showsVerticalScrollIndicator={false}>
          {/* CITIES TAB */}
          {tab === 'cities' ? (
            cities.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="location-outline" size={48} color={theme.textTertiary} />
                <Text style={styles.emptyTitle}>Aucune ville</Text>
                <Text style={styles.emptySub}>Ajoutez des villes pour commencer</Text>
              </View>
            ) : cities.map(city => (
              <View key={city.id} style={styles.itemCard}>
                <View style={[styles.itemIcon, { backgroundColor: theme.primary + '15' }]}>
                  <Ionicons name="location" size={20} color={theme.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{city.name}</Text>
                  <Text style={styles.itemSub}>{city.country}</Text>
                </View>
                <Pressable style={styles.editBtn} onPress={() => openEditModal(city)}>
                  <Ionicons name="create-outline" size={18} color={theme.primary} />
                </Pressable>
                <Pressable style={styles.deleteBtn} onPress={() => handleDelete(city.id, city.name)}>
                  <Ionicons name="trash-outline" size={18} color={theme.error} />
                </Pressable>
              </View>
            ))
          ) : null}

          {/* SERVICES TAB */}
          {tab === 'services' ? (
            services.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="briefcase-outline" size={48} color={theme.textTertiary} />
                <Text style={styles.emptyTitle}>Aucun service</Text>
                <Text style={styles.emptySub}>Ajoutez des services pour commencer</Text>
              </View>
            ) : services.map(svc => (
              <View key={svc.id} style={styles.itemCard}>
                <View style={[styles.itemIcon, { backgroundColor: (svc.color || theme.primary) + '15' }]}>
                  <Ionicons name={(svc.icon || 'briefcase') as any} size={20} color={svc.color || theme.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{svc.name}</Text>
                  {svc.description ? <Text style={styles.itemSub} numberOfLines={1}>{svc.description}</Text> : null}
                </View>
                <Pressable style={styles.editBtn} onPress={() => openEditModal(svc)}>
                  <Ionicons name="create-outline" size={18} color={theme.primary} />
                </Pressable>
                <Pressable style={styles.deleteBtn} onPress={() => handleDelete(svc.id, svc.name)}>
                  <Ionicons name="trash-outline" size={18} color={theme.error} />
                </Pressable>
              </View>
            ))
          ) : null}

          {/* LOCATIONS TAB */}
          {tab === 'locations' ? (
            locations.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="business-outline" size={48} color={theme.textTertiary} />
                <Text style={styles.emptyTitle}>Aucun lieu</Text>
                <Text style={styles.emptySub}>Ajoutez des lieux de formation</Text>
              </View>
            ) : locations.map(loc => (
              <View key={loc.id} style={styles.itemCard}>
                <View style={[styles.itemIcon, { backgroundColor: theme.secondary + '15' }]}>
                  <Ionicons name="business" size={20} color={theme.secondary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{loc.name}</Text>
                  <Text style={styles.itemSub}>
                    {loc.city?.name || 'N/A'} {loc.service?.name ? `- ${loc.service.name}` : ''}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 12, marginTop: 4 }}>
                    <Text style={styles.itemMeta}>{loc.capacity} places</Text>
                    {loc.daily_rate ? <Text style={[styles.itemMeta, { color: theme.primary, fontWeight: '700' }]}>{loc.daily_rate.toLocaleString('fr-FR')} DH/jour</Text> : null}
                  </View>
                </View>
                <Pressable style={styles.editBtn} onPress={() => openEditModal(loc)}>
                  <Ionicons name="create-outline" size={18} color={theme.primary} />
                </Pressable>
                <Pressable style={styles.deleteBtn} onPress={() => handleDelete(loc.id, loc.name)}>
                  <Ionicons name="trash-outline" size={18} color={theme.error} />
                </Pressable>
              </View>
            ))
          ) : null}
        </ScrollView>
      )}

      {/* FAB */}
      <Pressable style={styles.fab} onPress={openAddModal}>
        <Ionicons name="add" size={28} color="#FFF" />
      </Pressable>

      {/* ADD/EDIT MODAL */}
      <FormModal
        visible={modalVisible}
        title={editingItem ? 'Modifier' : `Ajouter ${tab === 'cities' ? 'une ville' : tab === 'services' ? 'un service' : 'un lieu'}`}
        onClose={() => { setModalVisible(false); resetForm(); }}
        onSave={handleSave}
        saving={saving}
      >
        <FieldInput label="Nom" value={formName} onChangeText={setFormName} placeholder="Entrez le nom" />

        {tab === 'cities' ? (
          <FieldInput label="Pays" value={formCountry} onChangeText={setFormCountry} placeholder="Maroc" />
        ) : null}

        {tab === 'services' ? (
          <>
            <FieldInput label="Description" value={formDescription} onChangeText={setFormDescription} placeholder="Description du service" multiline />
            <View>
              <Text style={modalStyles.fieldLabel}>Icone</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
                {ICON_OPTIONS.map(icon => (
                  <Pressable key={icon} style={[modalStyles.iconChip, formIcon === icon && { backgroundColor: theme.primary, borderColor: theme.primary }]} onPress={() => setFormIcon(icon)}>
                    <Ionicons name={icon as any} size={20} color={formIcon === icon ? '#FFF' : theme.textSecondary} />
                  </Pressable>
                ))}
              </ScrollView>
            </View>
            <View>
              <Text style={modalStyles.fieldLabel}>Couleur</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {COLOR_OPTIONS.map(color => (
                  <Pressable
                    key={color}
                    style={[modalStyles.colorChip, { backgroundColor: color }, formColor === color && { borderWidth: 3, borderColor: '#FFF' }]}
                    onPress={() => setFormColor(color)}
                  />
                ))}
              </View>
            </View>
          </>
        ) : null}

        {tab === 'locations' ? (
          <>
            <FieldInput label="Adresse" value={formAddress} onChangeText={setFormAddress} placeholder="Adresse complete" />
            <PickerField
              label="Ville *"
              value={formCityId}
              options={cities.map(c => ({ id: c.id, name: c.name }))}
              onSelect={setFormCityId}
            />
            <PickerField
              label="Service (optionnel)"
              value={formServiceId}
              options={services.map(s => ({ id: s.id, name: s.name }))}
              onSelect={setFormServiceId}
            />
            <FieldInput label="Capacite" value={formCapacity} onChangeText={setFormCapacity} placeholder="20" />
            <FieldInput label="Tarif journalier (DH)" value={formDailyRate} onChangeText={setFormDailyRate} placeholder="5000" />
          </>
        ) : null}
      </FormModal>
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
  tabBar: { flexDirection: 'row', marginHorizontal: 16, backgroundColor: theme.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  tabItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 10, gap: 6 },
  tabItemActive: { backgroundColor: theme.primary },
  tabText: { fontSize: 13, fontWeight: '600', color: theme.textSecondary },
  tabTextActive: { color: '#FFF' },
  emptyState: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: theme.textPrimary },
  emptySub: { fontSize: 14, color: theme.textSecondary },
  itemCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: theme.border, gap: 12, ...theme.shadows.card },
  itemIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  itemName: { fontSize: 15, fontWeight: '600', color: theme.textPrimary },
  itemSub: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
  itemMeta: { fontSize: 11, color: theme.textTertiary, fontWeight: '500' },
  editBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: theme.primary + '10', alignItems: 'center', justifyContent: 'center' },
  deleteBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: theme.error + '10', alignItems: 'center', justifyContent: 'center' },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 12 },
      android: { elevation: 8 },
      default: {},
    }),
  },
});

const modalStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  container: { backgroundColor: theme.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%', ...theme.shadows.modal },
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
  pickerChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, backgroundColor: theme.backgroundTertiary, borderWidth: 1, borderColor: theme.border },
  pickerChipActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  pickerChipText: { fontSize: 13, fontWeight: '600', color: theme.textSecondary },
  iconChip: { width: 44, height: 44, borderRadius: 12, backgroundColor: theme.backgroundTertiary, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: theme.border },
  colorChip: { width: 36, height: 36, borderRadius: 18 },
});
