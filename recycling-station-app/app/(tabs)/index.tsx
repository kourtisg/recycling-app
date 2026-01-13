import { useFocusEffect } from '@react-navigation/native';
import { SetStateAction, useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  Linking,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

export default function Index() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [itemWeight, setItemWeight] = useState('');
  const [itemVolume, setItemVolume] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [selectedWasteTypes, setSelectedWasteTypes] = useState<string[]>([]);
  const [transportMode, setTransportMode] = useState('driving');
  const [showDateModal, setShowDateModal] = useState(false);
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [wasteDropdownOpen, setWasteDropdownOpen] = useState(false);
  const [bookedAppointments, setBookedAppointments] = useState<any[]>([]);
  const slideAnim = useRef(new Animated.Value(-300)).current;

  // Διαθέσιμες ημερομηνίες με κάποιες κλεισμένες
  const availableDates = [
    { date: '2026-01-13', available: true },
    { date: '2026-01-14', available: false },
    { date: '2026-01-15', available: true },
    { date: '2026-01-16', available: false },
    { date: '2026-01-17', available: true },
    { date: '2026-01-18', available: true },
    { date: '2026-01-19', available: true },
    { date: '2026-01-20', available: false },
    { date: '2026-01-21', available: true },
    { date: '2026-01-22', available: false },
  ];

  const availableTimes = [
    { time: '08:00', available: false },
    { time: '09:00', available: true },
    { time: '10:00', available: false },
    { time: '11:00', available: true },
    { time: '12:00', available: true },
    { time: '13:00', available: false },
    { time: '14:00', available: true },
    { time: '15:00', available: true },
    { time: '16:00', available: false },
    { time: '17:00', available: true },
    { time: '18:00', available: true },
  ];

  const wasteCategories = [
    { id: 'metal', label: '🔩 Μέταλλο', color: '#6366F1' },
    { id: 'glass', label: '🍾 Γυαλί', color: '#10B981' },
    { id: 'paper', label: '📄 Χαρτί', color: '#3B82F6' },
    { id: 'plastic', label: '♻️ Πλαστικό', color: '#F59E0B' },
    { id: 'general', label: '🗑️ Γενικά', color: '#8B5CF6' },
    { id: 'oil', label: '🛢️ Λάδι', color: '#EC4899' },
    { id: 'bio', label: '🌱 Βιολογικά', color: '#14B8A6' },
  ];

  const userLocation = "38.0125,23.8550";
  const recycleStation = "37.9833,23.7667";

  const [recyclingData] = useState({
    totalRecycles: 127,
    totalWeight: 1247,
    ecoScore: 89,
    byType: [
      { type: 'Μέταλλο', amount: 189, percentage: 15, icon: '🔩' },
      { type: 'Γυαλί', amount: 312, percentage: 25, icon: '🍾' },
      { type: 'Χαρτί', amount: 247, percentage: 20, icon: '📄' },
      { type: 'Πλαστικό', amount: 186, percentage: 15, icon: '♻️' },
      { type: 'Γενικά', amount: 149, percentage: 12, icon: '🗑️' },
      { type: 'Λάδι', amount: 99, percentage: 8, icon: '🛢️' },
      { type: 'Βιολογικά', amount: 65, percentage: 5, icon: '🌱' },
    ],
    recentAchievements: [
      { name: 'Eco Warrior', tokens: 100, icon: '⭐' },
      { name: 'Glass Master', tokens: 50, icon: '🏆' },
      { name: 'Consistency Champion', tokens: 75, icon: '🎯' },
      { name: 'Green Heart', tokens: 150, icon: '💚' },
    ],
  });

  // ΣΩΣΤΗ ΥΠΟΛΟΓΙΣΗ TOKENS
  const totalAchievementTokens = recyclingData.recentAchievements.reduce((sum, a) => sum + a.tokens, 0);

  const [bins] = useState([
    { id: 1, type: 'Μέταλλο', currentKg: 68, maxKg: 80, volumeL: 1100, color: '#6366F1', icon: '🔩' },
    { id: 2, type: 'Γυαλί', currentKg: 155, maxKg: 250, volumeL: 1100, color: '#10B981', icon: '🍾' },
    { id: 3, type: 'Χαρτί', currentKg: 38, maxKg: 85, volumeL: 1100, color: '#3B82F6', icon: '📄' },
    { id: 4, type: 'Πλαστικό', currentKg: 27, maxKg: 35, volumeL: 1100, color: '#F59E0B', icon: '♻️' },
    { id: 5, type: 'Γενικά', currentKg: 178, maxKg: 195, volumeL: 1100, color: '#8B5CF6', icon: '🗑️' },
    { id: 6, type: 'Λάδι', currentKg: 340, maxKg: 1001, volumeL: 1100, color: '#EC4899', icon: '🛢️' },
    { id: 7, type: 'Βιολογικά', currentKg: 102, maxKg: 180, volumeL: 1100, color: '#14B8A6', icon: '🌱' }
  ]);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: sidebarOpen ? 0 : -300,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [sidebarOpen]);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (currentView !== 'dashboard') {
          setCurrentView('dashboard');
          return true;
        }
        return false;
      };
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [currentView])
  );

  const calculatePercentage = (currentKg: number, maxKg: number) => ((currentKg / maxKg) * 100);

  const getBinStatus = (bin: any) => {
    const percentage = calculatePercentage(bin.currentKg, bin.maxKg);
    if (percentage >= 90) return 'critical';
    if (percentage >= 75) return 'warning';
    return 'good';
  };

  const filteredBins = bins.filter(bin => {
    if (filterStatus === 'all') return true;
    return getBinStatus(bin) === filterStatus;
  });

  const criticalBins = bins.filter(bin => getBinStatus(bin) === 'critical').length;
  const warningBins = bins.filter(bin => getBinStatus(bin) === 'warning').length;
  const goodBins = bins.filter(bin => getBinStatus(bin) === 'good').length;

  const handleMenuClick = (view: SetStateAction<string>) => {
    setCurrentView(view);
    setSidebarOpen(false);
    if (view === 'dashboard') setFilterStatus('all');
  };

  const toggleWasteType = (id: string) => {
    if (selectedWasteTypes.includes(id)) {
      setSelectedWasteTypes(selectedWasteTypes.filter(t => t !== id));
    } else {
      setSelectedWasteTypes([...selectedWasteTypes, id]);
    }
  };

  const handleAppointmentSubmit = () => {
    const wasteNames = selectedWasteTypes
      .map(id => wasteCategories.find(w => w.id === id)?.label)
      .join(', ');

    const newAppointment = {
      id: Date.now(),
      date: selectedDate,
      time: selectedTime,
      waste: wasteNames,
      weight: itemWeight,
      volume: itemVolume,
      description: itemDescription,
      createdAt: new Date().toLocaleDateString('el-GR')
    };

    setBookedAppointments([...bookedAppointments, newAppointment]);

    alert(`✓ Ραντεβού κλείστηκε!\n\n📅 ${selectedDate}\n🕐 ${selectedTime}\n♻️ ${wasteNames}\n⚖️ ${itemWeight}kg\n📦 ${itemVolume}L\n📝 ${itemDescription}`);

    // Reset
    setSelectedDate('');
    setSelectedTime('');
    setSelectedWasteTypes([]);
    setItemWeight('');
    setItemVolume('');
    setItemDescription('');
  };

  const openGoogleMaps = (mode: string) => {
    const url = Platform.select({
      ios: `maps://maps.apple.com/?saddr=${userLocation}&daddr=${recycleStation}&dirflg=${mode === 'transit' ? 'r' : mode === 'walking' ? 'w' : 'd'}`,
      android: `https://www.google.com/maps/dir/?api=1&origin=${userLocation}&destination=${recycleStation}&travelmode=${mode}`,
    }) || `https://www.google.com/maps/dir/?api=1&origin=${userLocation}&destination=${recycleStation}&travelmode=${mode}`;

    Linking.openURL(url).catch(() => alert('Δεν βρέθηκε εφαρμογή χαρτών'));
  };

  const BinCard = ({ bin }: { bin: typeof bins[0] }) => {
    const percentage = calculatePercentage(bin.currentKg, bin.maxKg);
    const status = getBinStatus(bin);
    const barColor = status === 'critical' ? '#EF4444' : status === 'warning' ? '#F59E0B' : '#10B981';
    const statusText = status === 'critical' ? 'ΕΠΕΙΓΟΝ' : status === 'warning' ? 'ΠΡΟΣ ΑΔΕΙΑΣΜΑ' : 'ΚΑΛΗ ΚΑΤΑΣΤΑΣΗ';

    return (
      <View style={[styles.binCard, { backgroundColor: bin.color + '15' }]}>
        <View style={styles.binCardInner}>
          <View style={styles.binHeader}>
            <View style={[styles.iconCircle, { backgroundColor: bin.color + '40' }]}>
              <Text style={styles.binIcon}>{bin.icon}</Text>
            </View>
            <View style={styles.binHeaderText}>
              <Text style={styles.binType}>{bin.type}</Text>
              <Text style={styles.binCapacity}>{bin.volumeL}L</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabelBin}>ΤΡΕΧΟΝ</Text>
              <Text style={[styles.statValue, { color: bin.color }]}>{bin.currentKg.toFixed(0)}</Text>
              <Text style={styles.statUnit}>kg</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statLabelBin}>ΜΕΓΙΣΤΟ</Text>
              <Text style={styles.statValue}>{bin.maxKg}</Text>
              <Text style={styles.statUnit}>kg</Text>
            </View>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${percentage}%`, backgroundColor: barColor }]} />
            </View>
            <Text style={[styles.percentageText, { color: barColor }]}>{percentage.toFixed(1)}%</Text>
          </View>

          <View style={[styles.statusBadge, { backgroundColor: barColor + '20', borderColor: barColor }]}>
            <View style={[styles.statusDot, { backgroundColor: barColor }]} />
            <Text style={[styles.statusText, { color: barColor }]}>{statusText}</Text>
          </View>
        </View>
      </View>
    );
  };

  const DashboardView = () => (
    <ScrollView style={styles.scrollView}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>♻️ RECYCLING STATION</Text>
        <Text style={styles.headerSubtitle}>Smart Waste Management</Text>
      </View>

      <View style={styles.statsContainer}>
        <TouchableOpacity
          style={[styles.statCard, styles.statCardCritical, filterStatus === 'critical' && styles.statCardActive]}
          onPress={() => setFilterStatus('critical')}
        >
          <Text style={styles.statNumber}>{criticalBins}</Text>
          <Text style={styles.statLabelBin}>ΚΡΙΣΙΜΟΙ</Text>
          <View style={styles.statDotCritical} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.statCard, styles.statCardWarning, filterStatus === 'warning' && styles.statCardActive]}
          onPress={() => setFilterStatus('warning')}
        >
          <Text style={styles.statNumber}>{warningBins}</Text>
          <Text style={styles.statLabelBin}>ΠΡΟΣ ΑΔΕΙΑΣΜΑ</Text>
          <View style={styles.statDotWarning} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.statCard, styles.statCardGood, filterStatus === 'good' && styles.statCardActive]}
          onPress={() => setFilterStatus('good')}
        >
          <Text style={styles.statNumber}>{goodBins}</Text>
          <Text style={styles.statLabelBin}>ΚΑΛΗ ΚΑΤΑΣΤΑΣΗ</Text>
          <View style={styles.statDotGood} />
        </TouchableOpacity>
      </View>

      {filterStatus !== 'all' && (
        <View style={styles.filterBanner}>
          <Text style={styles.filterText}>
            Προβολή: {filterStatus === 'critical' ? 'Κρίσιμοι' : filterStatus === 'warning' ? 'Προς Άδειασμα' : 'Καλή Κατάσταση'}
          </Text>
          <TouchableOpacity onPress={() => setFilterStatus('all')} style={styles.filterButton}>
            <Text style={styles.filterButtonText}>Εμφάνιση Όλων</Text>
          </TouchableOpacity>
        </View>
      )}

      {filteredBins.map(bin => <BinCard key={bin.id} bin={bin} />)}
    </ScrollView>
  );

  const AppointmentsView = () => (
    <ScrollView style={styles.scrollView} keyboardShouldPersistTaps="handled">
      {currentView === 'appointments' && (
        <>
          <View style={styles.appointmentHeader}>
            <TouchableOpacity onPress={() => setCurrentView('dashboard')} style={styles.backButton}>
              <Text style={styles.backArrow}>←</Text>
            </TouchableOpacity>
            <Text style={styles.appointmentTitle}>📅 Κλείσε Ραντεβού</Text>
            <Text style={styles.appointmentSubtitle}>Προγραμμάτισε την επίσκεψή σου</Text>
          </View>

          <View style={styles.formContainer} onStartShouldSetResponder={() => true}>
            {/* ΗΜΕΡΟΜΗΝΙΑ */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Ημερομηνία</Text>
              </View>
              <View style={styles.dateTimeRow}>
                <Pressable
                  style={styles.selectedFieldFlex}
                  onPress={() => setShowDateModal(true)}
                >
                  <Text style={styles.selectedText}>
                    {selectedDate || 'Επίλεξε ημερομηνία...'}
                  </Text>
                </Pressable>
                <TouchableOpacity
                  style={styles.iconButtonContainer}
                  onPress={() => setShowDateModal(true)}
                >
                  <Text style={styles.iconButtonLarge}>📅</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Modal visible={showDateModal} transparent animationType="slide">
              <View style={styles.modalBackdrop}>
                <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Διαθέσιμες Ημερομηνίες</Text>
                    <TouchableOpacity onPress={() => setShowDateModal(false)}>
                      <Text style={styles.closeBtn}>✕</Text>
                    </TouchableOpacity>
                  </View>
                  <ScrollView style={styles.modalScroll}>
                    {availableDates.map((item, idx) => (
                      <TouchableOpacity
                        key={idx}
                        style={[
                          styles.optionItem,
                          selectedDate === item.date && styles.optionSelected,
                          !item.available && styles.optionDisabled
                        ]}
                        onPress={() => {
                          if (item.available) {
                            setSelectedDate(item.date);
                            setShowDateModal(false);
                          }
                        }}
                        disabled={!item.available}
                      >
                        <Text style={[
                          styles.optionText,
                          !item.available && styles.optionTextDisabled
                        ]}>
                          {item.date} {!item.available ? '❌ Κλεισμένη' : '✓'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>
            </Modal>

            {/* ΩΡΑ */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Ώρα</Text>
              </View>
              <View style={styles.dateTimeRow}>
                <Pressable
                  style={styles.selectedFieldFlex}
                  onPress={() => setShowTimeModal(true)}
                >
                  <Text style={styles.selectedText}>
                    {selectedTime || 'Επίλεξε ώρα...'}
                  </Text>
                </Pressable>
                <TouchableOpacity
                  style={styles.iconButtonContainer}
                  onPress={() => setShowTimeModal(true)}
                >
                  <Text style={styles.iconButtonLarge}>🕐</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Modal visible={showTimeModal} transparent animationType="slide">
              <View style={styles.modalBackdrop}>
                <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Διαθέσιμες Ώρες</Text>
                    <TouchableOpacity onPress={() => setShowTimeModal(false)}>
                      <Text style={styles.closeBtn}>✕</Text>
                    </TouchableOpacity>
                  </View>
                  <ScrollView style={styles.modalScroll}>
                    {availableTimes.map((item, idx) => (
                      <TouchableOpacity
                        key={idx}
                        style={[
                          styles.optionItem,
                          selectedTime === item.time && styles.optionSelected,
                          !item.available && styles.optionDisabled
                        ]}
                        onPress={() => {
                          if (item.available) {
                            setSelectedTime(item.time);
                            setShowTimeModal(false);
                          }
                        }}
                        disabled={!item.available}
                      >
                        <Text style={[
                          styles.optionText,
                          !item.available && styles.optionTextDisabled
                        ]}>
                          {item.time} {!item.available ? '❌ Κλεισμένη' : '✓'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>
            </Modal>

            {/* ΤΥΠΟΣ ΑΠΟΡΡΙΜΑΤΩΝ - DROPDOWN */}
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.inputLabel}>Τύπος Απορριμμάτων</Text>
                <TouchableOpacity onPress={() => setWasteDropdownOpen(!wasteDropdownOpen)}>
                  <Text style={styles.dropdownIcon}>{wasteDropdownOpen ? '▲' : '▼'}</Text>
                </TouchableOpacity>
              </View>

              {wasteDropdownOpen && (
                <View style={styles.wasteDropdownContainer}>
                  {wasteCategories.map((waste) => (
                    <TouchableOpacity
                      key={waste.id}
                      style={[
                        styles.wasteCheckbox,
                        selectedWasteTypes.includes(waste.id) && [styles.wasteCheckboxSelected, { backgroundColor: waste.color + '20', borderColor: waste.color }]
                      ]}
                      onPress={() => toggleWasteType(waste.id)}
                    >
                      <View style={[styles.checkmark, selectedWasteTypes.includes(waste.id) && { backgroundColor: waste.color }]}>
                        {selectedWasteTypes.includes(waste.id) && <Text style={styles.checkmarkText}>✓</Text>}
                      </View>
                      <Text style={styles.wasteCheckboxLabel}>{waste.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {selectedWasteTypes.length > 0 && (
                <Text style={styles.selectedWasteText}>
                  Επιλεγμένα: {selectedWasteTypes.map(id => wasteCategories.find(w => w.id === id)?.label.split(' ')[1]).join(', ')}
                </Text>
              )}
            </View>

            {/* ΒΑΡΟΣ */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Εκτιμώμενο Βάρος (kg)</Text>
              <TextInput
                style={styles.input}
                value={itemWeight}
                onChangeText={setItemWeight}
                placeholder="π.χ. 25"
                keyboardType="numeric"
                placeholderTextColor="#64748B"
                keyboardAppearance="dark"
              />
            </View>

            {/* ΟΓΚΟΣ */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Εκτιμώμενος Όγκος (L)</Text>
              <TextInput
                style={styles.input}
                value={itemVolume}
                onChangeText={setItemVolume}
                placeholder="π.χ. 100"
                keyboardType="numeric"
                placeholderTextColor="#64748B"
                keyboardAppearance="dark"
              />
            </View>

            {/* ΠΕΡΙΓΡΑΦΗ ΑΝΤΙΚΕΙΜΕΝΩΝ */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Περιγραφή Αντικειμένων</Text>
              <TextInput
                style={[styles.input, styles.descriptionInput]}
                value={itemDescription}
                onChangeText={setItemDescription}
                placeholder="π.χ. Παλιά έπιπλα, σπασμένο γυαλί, χαρτοκιβώτια..."
                placeholderTextColor="#64748B"
                keyboardAppearance="dark"
                multiline={true}
                numberOfLines={4}
              />
            </View>


            {/* ΚΟΥΜΠΙ ΥΠΟΒΟΛΗΣ */}
            <TouchableOpacity
              style={[styles.submitButton, (!selectedDate || !selectedTime || selectedWasteTypes.length === 0 || !itemWeight || !itemVolume || !itemDescription) && styles.submitButtonDisabled]}
              onPress={handleAppointmentSubmit}
              disabled={!selectedDate || !selectedTime || selectedWasteTypes.length === 0 || !itemWeight || !itemVolume || !itemDescription}
            >
              <Text style={styles.submitButtonText}>✓ Κλείσε Ραντεβού</Text>
            </TouchableOpacity>

            {/* ΚΟΥΜΠΙ ΤΑ ΡΑΝΤΕΒΟΥ ΜΟΥ */}
            <TouchableOpacity
              style={styles.myAppointmentsButton}
              onPress={() => setCurrentView('myAppointments')}
            >
              <Text style={styles.myAppointmentsButtonText}>📋 Τα Ραντεβού Μου ({bookedAppointments.length})</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {currentView === 'myAppointments' && (
        <>
          <View style={styles.appointmentHeader}>
            <TouchableOpacity onPress={() => setCurrentView('appointments')} style={styles.backButton}>
              <Text style={styles.backArrow}>←</Text>
            </TouchableOpacity>
            <Text style={styles.appointmentTitle}>📋 Τα Ραντεβού Μου</Text>
            <Text style={styles.appointmentSubtitle}>Τα κλεισμένα σου ραντεβού</Text>
          </View>

          <View style={styles.formContainer}>
            {bookedAppointments.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateIcon}>📭</Text>
                <Text style={styles.emptyStateText}>Δεν έχεις κλείσει κανένα ραντεβού ακόμα</Text>
                <TouchableOpacity
                  style={styles.emptyStateButton}
                  onPress={() => setCurrentView('appointments')}
                >
                  <Text style={styles.emptyStateButtonText}>Κλείσε Ραντεβού</Text>
                </TouchableOpacity>
              </View>
            ) : (
              bookedAppointments.map((appointment) => (
                <View key={appointment.id} style={styles.appointmentCard}>
                  <View style={styles.appointmentCardHeader}>
                    <Text style={styles.appointmentCardDate}>📅 {appointment.date}</Text>
                    <TouchableOpacity
                      onPress={() => setBookedAppointments(bookedAppointments.filter(a => a.id !== appointment.id))}
                      style={styles.deleteButton}
                    >
                      <Text style={styles.deleteButtonText}>🗑️</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.appointmentCardContent}>
                    <View style={styles.appointmentCardRow}>
                      <Text style={styles.appointmentCardLabel}>🕐 Ώρα:</Text>
                      <Text style={styles.appointmentCardValue}>{appointment.time}</Text>
                    </View>

                    <View style={styles.appointmentCardRow}>
                      <Text style={styles.appointmentCardLabel}>♻️ Απορρίματα:</Text>
                      <Text style={styles.appointmentCardValue}>{appointment.waste}</Text>
                    </View>

                    <View style={styles.appointmentCardRow}>
                      <Text style={styles.appointmentCardLabel}>⚖️ Βάρος:</Text>
                      <Text style={styles.appointmentCardValue}>{appointment.weight} kg</Text>
                    </View>

                    <View style={styles.appointmentCardRow}>
                      <Text style={styles.appointmentCardLabel}>📦 Όγκος:</Text>
                      <Text style={styles.appointmentCardValue}>{appointment.volume} L</Text>
                    </View>

                    <View style={styles.appointmentCardRow}>
                      <Text style={styles.appointmentCardLabel}>📝 Περιγραφή:</Text>
                      <Text style={styles.appointmentCardValue}>{appointment.description}</Text>
                    </View>
                  </View>

                  <View style={styles.appointmentCardFooter}>
                    <Text style={styles.appointmentCardCreatedAt}>Κλείστηκε: {appointment.createdAt}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </>
      )}
    </ScrollView>
  );

  const ProfileView = () => (
    <ScrollView style={styles.scrollView}>
      <TouchableOpacity onPress={() => setCurrentView('dashboard')} style={styles.backButtonTop}>
        <Text style={styles.backArrow}>←</Text>
      </TouchableOpacity>

      <View style={styles.profileContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>ΓΠ</Text>
        </View>
        <Text style={styles.profileName}>ABX-394027</Text>
        <Text style={styles.profileRole}>Χρήστης Σταθμού</Text>
        <View style={styles.verifiedBadge}>
          <Text style={styles.verifiedBadgeText}>✓ Επαληθευμένος</Text>
        </View>
      </View>


      <View style={styles.profileStats}>
        <View style={styles.profileStatCard}>
          <Text style={styles.profileStatNumber}>127</Text>
          <Text style={styles.profileStatLabel}>Ανακυκλώσεις</Text>
        </View>
        <View style={styles.profileStatCard}>
          <Text style={styles.profileStatNumber}>342kg</Text>
          <Text style={styles.profileStatLabel}>Βάρος</Text>
        </View>
        <View style={styles.profileStatCard}>
          <Text style={styles.profileStatNumber}>89%</Text>
          <Text style={styles.profileStatLabel}>Score</Text>
        </View>
      </View>

      {/* ΝΕΑ ΠΛΗΡΟΦΟΡΙΕΣ */}
      <View style={styles.profileInfoSection}>
        <View style={styles.profileInfoCard}>
          <Text style={styles.infoIcon}>📊</Text>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Συνολικό Ανακυκλωμένο</Text>
            <Text style={styles.infoValue}>1.247 kg</Text>
          </View>
        </View>

        <View style={styles.profileInfoCard}>
          <Text style={styles.infoIcon}>📅</Text>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Ενεργά Ραντεβού</Text>
            <Text style={styles.infoValue}>12 ενεργά</Text>
          </View>
        </View>

        <View style={styles.profileInfoCard}>
          <Text style={styles.infoIcon}>🏆</Text>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Επιτεύγματα Κερδισμένα</Text>
            <Text style={styles.infoValue}>4 badges</Text>
          </View>
        </View>

        <View style={styles.profileInfoCard}>
          <Text style={styles.infoIcon}>📍</Text>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Μέλος Από</Text>
            <Text style={styles.infoValue}>Ιανουάριος 2025</Text>
          </View>
        </View>

        <View style={styles.profileInfoCard}>
          <Text style={styles.infoIcon}>⭐</Text>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Eco Rank</Text>
            <Text style={styles.infoValue}>Gold Member</Text>
          </View>
        </View>

        <View style={styles.profileInfoCard}>
          <Text style={styles.infoIcon}>🌍</Text>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>CO₂ Αποφευγμένο</Text>
            <Text style={styles.infoValue}>142 kg</Text>
          </View>
        </View>

        

        

        

      </View>
    </ScrollView>
  );

  const MapView = () => (
    <ScrollView style={styles.scrollView}>
      <TouchableOpacity onPress={() => setCurrentView('dashboard')} style={styles.backButtonTop}>
        <Text style={styles.backArrow}>←</Text>
      </TouchableOpacity>

      <View style={styles.mapContainer}>
        <Text style={styles.mapTitle}>🗺️ Διαδρομή προς Σταθμό</Text>
        <Text style={styles.mapSubtitle}>Σταθμός Ανακύκλωσης - Γέρακα, Αττική</Text>

        <View style={styles.mapInfoBox}>
          <Text style={styles.mapInfoIcon}>📍</Text>
          <View style={styles.mapInfoTextBox}>
            <Text style={styles.mapInfoLabel}>Σταθμός Ανακύκλωσης</Text>
            <Text style={styles.mapInfoText}>ΚΑΠΑ Recycling Center</Text>
            <Text style={styles.mapInfoText}>Αττική, Ελλάδα</Text>
            <Text style={styles.mapInfoExtra}>Ώρες: 07:00 - 19:00</Text>
            <Text style={styles.mapInfoExtra}>Τηλ: +30 210 123 4567</Text>
            <Text style={styles.mapInfoExtra}>Email: info@kaparecycling.gr</Text>
          </View>
        </View>

        <View style={styles.mapStatsBox}>
          <View style={styles.mapStatItem}>
            <Text style={styles.mapStatLabel}>Απόσταση</Text>
            <Text style={styles.mapStatValue}>4.2 km</Text>
          </View>
          <View style={styles.mapStatDivider} />
          <View style={styles.mapStatItem}>
            <Text style={styles.mapStatLabel}>Χωρητικότητα</Text>
            <Text style={styles.mapStatValue}>75%</Text>
          </View>
          <View style={styles.mapStatDivider} />
          <View style={styles.mapStatItem}>
            <Text style={styles.mapStatLabel}>Κατάστημα</Text>
            <Text style={styles.mapStatValue}>Ανοικτό</Text>
          </View>
        </View>

        <Text style={styles.mapModeTitle}>Επίλεξε τρόπο μεταφοράς:</Text>

        <TouchableOpacity
          style={[styles.mapOptionButton, transportMode === 'driving' && styles.mapButtonSelected]}
          onPress={() => { setTransportMode('driving'); openGoogleMaps('driving'); }}
        >
          <Text style={styles.mapOptionIcon}>🚗</Text>
          <View style={styles.mapOptionContent}>
            <Text style={styles.mapOptionTitle}>Αυτοκίνητο</Text>
            <Text style={styles.mapOptionTime}>~10 λεπτά | 4.2 km</Text>
          </View>
          <Text style={styles.mapArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.mapOptionButton, transportMode === 'transit' && styles.mapButtonSelected]}
          onPress={() => { setTransportMode('transit'); openGoogleMaps('transit'); }}
        >
          <Text style={styles.mapOptionIcon}>🚌</Text>
          <View style={styles.mapOptionContent}>
            <Text style={styles.mapOptionTitle}>Μέσα Μεταφοράς</Text>
            <Text style={styles.mapOptionTime}>~25 λεπτά | Λεωφ. 010</Text>
          </View>
          <Text style={styles.mapArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.mapOptionButton, transportMode === 'walking' && styles.mapButtonSelected]}
          onPress={() => { setTransportMode('walking'); openGoogleMaps('walking'); }}
        >
          <Text style={styles.mapOptionIcon}>🚶</Text>
          <View style={styles.mapOptionContent}>
            <Text style={styles.mapOptionTitle}>Περπάτημα</Text>
            <Text style={styles.mapOptionTime}>~45 λεπτά | 3.2 km</Text>
          </View>
          <Text style={styles.mapArrow}>›</Text>
        </TouchableOpacity>

        <View style={styles.mapFacilitiesBox}>
          <Text style={styles.mapFacilitiesTitle}>Δυνατότητες Σταθμού</Text>
          <View style={styles.facilitiesList}>
            <View style={styles.facilityItem}>
              <Text style={styles.facilityIcon}>♿</Text>
              <Text style={styles.facilityText}>Προσβάσιμο</Text>
            </View>
            <View style={styles.facilityItem}>
              <Text style={styles.facilityIcon}>🅿️</Text>
              <Text style={styles.facilityText}>Στάθμευση</Text>
            </View>
            <View style={styles.facilityItem}>
              <Text style={styles.facilityIcon}>🚾</Text>
              <Text style={styles.facilityText}>WC</Text>
            </View>
            <View style={styles.facilityItem}>
              <Text style={styles.facilityIcon}>☕</Text>
              <Text style={styles.facilityText}>Καφές</Text>
            </View>
            <View style={styles.facilityItem}>
              <Text style={styles.facilityIcon}>📸</Text>
              <Text style={styles.facilityText}>CCTV</Text>
            </View>
            <View style={styles.facilityItem}>
              <Text style={styles.facilityIcon}>🔌</Text>
              <Text style={styles.facilityText}>USB Charging</Text>
            </View>
          </View>
        </View>

        <View style={styles.mapNote}>
          <Text style={styles.mapNoteIcon}>ℹ️</Text>
          <Text style={styles.mapNoteText}>Πατήστε για να ανοίξετε το Google Maps με διαδρομές</Text>
        </View>
      </View>
    </ScrollView>
  );

  const DataView = () => (
    <ScrollView style={styles.scrollView}>
      <TouchableOpacity onPress={() => setCurrentView('dashboard')} style={styles.backButtonTop}>
        <Text style={styles.backArrow}>←</Text>
      </TouchableOpacity>

      <View style={styles.dataContainer}>
        <Text style={styles.dataTitle}>💾 Τα Δεδομένα Μου</Text>

        {/* ΚΥΡΙΑ ΣΤΑΤΙΣΤΙΚΑ */}
        <View style={styles.statsGrid}>
          <View style={styles.statGridCard}>
            <Text style={styles.statGridValue}>{recyclingData.totalRecycles}</Text>
            <Text style={styles.statGridLabel}>Ανακυκλώσεις</Text>
          </View>

          <View style={styles.statGridCard}>
            <Text
              style={styles.statGridValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {recyclingData.totalWeight}kg
            </Text>
            <Text style={styles.statGridLabel}>Βάρος</Text>
          </View>

          <View style={styles.statGridCard}>
            <Text style={styles.statGridValue}>{recyclingData.ecoScore}%</Text>
            <Text style={styles.statGridLabel}>Score</Text>
          </View>
        </View>

        {/* TOKENS - ΑΘΡΟΙΣΜΑ ΑΠΟ ΕΠΙΤΕΥΓΜΑΤΑ */}
        <View style={styles.tokensCard}>
          <Text style={styles.tokensEmoji}>🎁</Text>
          <View style={styles.tokensInfo}>
            <Text style={styles.tokensLabel}>Συνολικά Tokens</Text>
            <Text
              style={styles.tokensCount}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {totalAchievementTokens} 🪙
            </Text>
          </View>
        </View>

        {/* ΑΝΑΛΥΣΗ ΑΝΑ ΤΥΠΟ */}
        <Text style={styles.sectionTitle}>Ανακύκλωση ανά Τύπο</Text>
        {recyclingData.byType.map((item, idx) => (
          <View key={idx} style={styles.typeCard}>
            <View style={styles.typeHeader}>
              <Text style={styles.typeIcon}>{item.icon}</Text>
              <View style={styles.typeInfo}>
                <Text style={styles.typeName}>{item.type}</Text>
                <Text style={styles.typeAmount}>{item.amount}kg</Text>
              </View>
            </View>
            <View style={styles.typeBar}>
              <View
                style={[
                  styles.typeBarFill,
                  { width: `${item.percentage}%` }
                ]}
              />
            </View>
            <Text style={styles.typePercent}>{item.percentage}%</Text>
          </View>
        ))}

        {/* ΕΠΙΤΕΥΓΜΑΤΑ */}
        <Text style={styles.sectionTitle}>Τα Επιτεύγματά σου</Text>
        {recyclingData.recentAchievements.map((ach, idx) => (
          <View key={idx} style={styles.achievementItem}>
            <Text style={styles.achIcon}>{ach.icon}</Text>
            <View style={styles.achContent}>
              <Text style={styles.achName}>{ach.name}</Text>
              <Text style={styles.achTokens}>+{ach.tokens} 🪙</Text>
            </View>
          </View>
        ))}

        <View style={{ height: 30 }} />
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      {sidebarOpen && (
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setSidebarOpen(false)} />
      )}

      <Animated.View style={[styles.sidebar, { transform: [{ translateX: slideAnim }] }]}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarTitle}>ΜΕΝΟΥ</Text>
          <TouchableOpacity onPress={() => setSidebarOpen(false)}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuClick('profile')}>
          <Text style={styles.menuIcon}>👤</Text>
          <Text style={styles.menuText}>Προφίλ</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuClick('appointments')}>
          <Text style={styles.menuIcon}>📅</Text>
          <Text style={styles.menuText}>Ραντεβού</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuClick('map')}>
          <Text style={styles.menuIcon}>🗺️</Text>
          <Text style={styles.menuText}>Χάρτης</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuClick('data')}>
          <Text style={styles.menuIcon}>💾</Text>
          <Text style={styles.menuText}>Τα Δεδομένα Μου</Text>
        </TouchableOpacity>

        <View style={styles.menuDivider} />

        <TouchableOpacity style={styles.menuItem} onPress={() => handleMenuClick('dashboard')}>
          <Text style={styles.menuIcon}>♻️</Text>
          <Text style={styles.menuText}>Dashboard</Text>
        </TouchableOpacity>
      </Animated.View>

      <TouchableOpacity style={styles.hamburger} onPress={() => setSidebarOpen(true)}>
        <View style={styles.hamburgerLine} />
        <View style={styles.hamburgerLine} />
        <View style={styles.hamburgerLine} />
      </TouchableOpacity>

      {(currentView === 'appointments' || currentView === 'myAppointments') && <AppointmentsView />}
      {currentView === 'dashboard' && <DashboardView />}
      {currentView === 'profile' && <ProfileView />}
      {currentView === 'map' && <MapView />}
      {currentView === 'data' && <DataView />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  scrollView: { flex: 1 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 998 },
  sidebar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 280, backgroundColor: '#1E293B', zIndex: 999, paddingTop: 50 },
  sidebarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: '#334155' },
  sidebarTitle: { fontSize: 24, fontWeight: 'bold', color: '#10B981' },
  closeButton: { fontSize: 28, color: '#94A3B8' },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 18, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#334155' },
  menuIcon: { fontSize: 24, marginRight: 15 },
  menuText: { fontSize: 18, color: '#E2E8F0', fontWeight: '500' },
  menuDivider: { height: 20, backgroundColor: '#0F172A' },
  hamburger: { position: 'absolute', top: 50, left: 20, zIndex: 997, backgroundColor: '#1E293B', padding: 12, borderRadius: 10 },
  hamburgerLine: { width: 25, height: 3, backgroundColor: '#10B981', marginVertical: 2, borderRadius: 2 },

  header: { backgroundColor: '#10B981', paddingTop: 80, paddingBottom: 30, marginBottom: 20, alignItems: 'center' },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: 'white', letterSpacing: 2 },
  headerSubtitle: { fontSize: 12, color: 'white', marginTop: 8, opacity: 0.9 },

  statsContainer: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 20 },
  statCard: { flex: 1, borderRadius: 15, padding: 16, marginHorizontal: 4, alignItems: 'center', borderLeftWidth: 4 },
  statCardCritical: { backgroundColor: '#1E293B', borderLeftColor: '#EF4444' },
  statCardWarning: { backgroundColor: '#1E293B', borderLeftColor: '#F59E0B' },
  statCardGood: { backgroundColor: '#1E293B', borderLeftColor: '#10B981' },
  statCardActive: { backgroundColor: '#334155' },
  statNumber: { fontSize: 32, fontWeight: 'bold', color: '#F8FAFC' },
  statLabelBin: { fontSize: 10, color: '#64748B', marginTop: 4, letterSpacing: 1 },
  statDotCritical: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#EF4444', marginTop: 8 },
  statDotWarning: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#F59E0B', marginTop: 8 },
  statDotGood: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#10B981', marginTop: 8 },

  filterBanner: { backgroundColor: '#1E40AF20', borderWidth: 1, borderColor: '#3B82F6', borderRadius: 12, padding: 16, marginHorizontal: 16, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  filterText: { color: '#93C5FD', fontSize: 14 },
  filterButton: { backgroundColor: '#3B82F6', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  filterButtonText: { color: 'white', fontSize: 12, fontWeight: 'bold' },

  binCard: { margin: 16, borderRadius: 20, overflow: 'hidden' },
  binCardInner: { backgroundColor: '#1E293B', padding: 20, borderRadius: 20, borderWidth: 1, borderColor: '#334155' },
  binHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  iconCircle: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  binIcon: { fontSize: 30 },
  binHeaderText: { flex: 1 },
  binType: { fontSize: 20, fontWeight: 'bold', color: '#F8FAFC' },
  binCapacity: { fontSize: 12, color: '#64748B', marginTop: 2 },
  statsRow: { flexDirection: 'row', marginBottom: 20, backgroundColor: '#0F172A', borderRadius: 12, padding: 12 },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 28, fontWeight: 'bold', color: '#F8FAFC', marginVertical: 4 },
  statUnit: { fontSize: 12, color: '#94A3B8' },
  statDivider: { width: 1, backgroundColor: '#334155', marginHorizontal: 10 },
  progressContainer: { marginBottom: 15 },
  progressBar: { height: 12, backgroundColor: '#0F172A', borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#334155' },
  progressFill: { height: '100%', borderRadius: 10 },
  percentageText: { fontSize: 14, fontWeight: 'bold', marginTop: 8, textAlign: 'right' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 10, borderWidth: 1 },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  statusText: { fontSize: 12, fontWeight: 'bold', letterSpacing: 1 },

  // ΡΑΝΤΕΒΟΥ STYLES
  appointmentHeader: { backgroundColor: '#8B5CF6', paddingTop: 80, paddingBottom: 30, paddingHorizontal: 20, marginBottom: 20 },
  appointmentTitle: { fontSize: 28, fontWeight: 'bold', color: 'white', marginTop: 10 },
  appointmentSubtitle: { fontSize: 14, color: 'white', marginTop: 8, opacity: 0.9 },
  formContainer: { paddingHorizontal: 20, paddingBottom: 40 },
  inputGroup: { marginBottom: 16 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  inputLabel: { fontSize: 14, color: '#E2E8F0', fontWeight: 'bold' },
  dropdownIcon: { fontSize: 16, color: '#10B981', fontWeight: 'bold' },
  dateTimeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  selectedFieldFlex: { flex: 1, backgroundColor: '#1E293B', borderWidth: 1, borderColor: '#334155', borderRadius: 10, padding: 14 },
  selectedField: { backgroundColor: '#1E293B', borderWidth: 1, borderColor: '#334155', borderRadius: 10, padding: 14 },
  selectedText: { color: 'white', fontSize: 15, fontWeight: '500' },
  iconButtonContainer: { backgroundColor: '#1E293B', borderWidth: 1, borderColor: '#334155', borderRadius: 10, padding: 14, justifyContent: 'center', alignItems: 'center' },
  iconButtonLarge: { fontSize: 24 },
  input: { backgroundColor: '#1E293B', color: 'white', borderWidth: 1, borderColor: '#334155', borderRadius: 10, padding: 14, fontSize: 16, fontFamily: 'System' },

  // MODAL STYLES
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#1E293B', borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '80%', paddingTop: 0 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#334155', backgroundColor: '#0F172A' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#F8FAFC' },
  closeBtn: { fontSize: 28, color: '#94A3B8', fontWeight: 'bold' },
  modalScroll: { maxHeight: 400 },
  optionItem: { paddingVertical: 16, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#334155' },
  optionSelected: { backgroundColor: '#10B98130' },
  optionDisabled: { opacity: 0.4 },
  optionText: { color: 'white', fontSize: 16, fontWeight: '500' },
  optionTextDisabled: { color: '#64748B' },

  submitButton: { backgroundColor: '#8B5CF6', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  submitButtonDisabled: { opacity: 0.5 },
  submitButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },

  myAppointmentsButton: { backgroundColor: '#3B82F6', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  myAppointmentsButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },

  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyStateIcon: { fontSize: 64, marginBottom: 16 },
  emptyStateText: { color: '#64748B', fontSize: 16, marginBottom: 24, textAlign: 'center' },
  emptyStateButton: { backgroundColor: '#8B5CF6', paddingHorizontal: 32, paddingVertical: 12, borderRadius: 10 },
  emptyStateButtonText: { color: 'white', fontSize: 14, fontWeight: 'bold' },

  appointmentCard: { backgroundColor: '#1E293B', borderRadius: 12, borderWidth: 1, borderColor: '#334155', marginBottom: 16, overflow: 'hidden' },
  appointmentCardHeader: { backgroundColor: '#0F172A', padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#334155' },
  appointmentCardDate: { fontSize: 16, fontWeight: 'bold', color: '#10B981' },
  deleteButton: { padding: 8, backgroundColor: '#EF444430', borderRadius: 8 },
  deleteButtonText: { fontSize: 20 },

  appointmentCardContent: { padding: 16 },
  appointmentCardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#334155' },
  appointmentCardLabel: { fontSize: 14, color: '#64748B', fontWeight: '600' },
  appointmentCardValue: { fontSize: 14, color: '#F8FAFC', fontWeight: '500' },
  appointmentCardFooter: { backgroundColor: '#0F172A', padding: 12, borderTopWidth: 1, borderTopColor: '#334155' },
  appointmentCardCreatedAt: { fontSize: 12, color: '#64748B', textAlign: 'center' },

  backButton: { marginBottom: 20 },
  backButtonTop: { marginTop: 60, marginLeft: 20, marginBottom: 20 },
  backArrow: { fontSize: 32, color: 'white', fontWeight: 'bold' },

  // PROFILE STYLES
  profileContainer: { alignItems: 'center', marginBottom: 30, marginTop: 20, paddingHorizontal: 20 },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  avatarText: { fontSize: 36, fontWeight: 'bold', color: 'white' },
  profileName: { fontSize: 24, fontWeight: 'bold', color: '#F8FAFC' },
  profileRole: { fontSize: 14, color: '#64748B', marginTop: 5 },
  verifiedBadge: { backgroundColor: '#10B98130', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginTop: 10, borderWidth: 1, borderColor: '#10B981' },
  verifiedBadgeText: { color: '#10B981', fontSize: 12, fontWeight: 'bold' },
  profileStats: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 30, gap: 10 },
  profileStatCard: { flex: 1, backgroundColor: '#1E293B', borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  profileStatNumber: { fontSize: 22, fontWeight: 'bold', color: '#10B981' },
  profileStatLabel: { fontSize: 11, color: '#64748B', marginTop: 8 },

  profileInfoSection: { paddingHorizontal: 16, paddingBottom: 30 },
  profileInfoCard: { flexDirection: 'row', backgroundColor: '#1E293B', borderRadius: 12, padding: 16, marginBottom: 12, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  infoIcon: { fontSize: 32, marginRight: 16 },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 12, color: '#64748B' },
  infoValue: { fontSize: 16, fontWeight: 'bold', color: '#F8FAFC', marginTop: 4 },

  // MAP STYLES
  mapContainer: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30 },
  mapTitle: { fontSize: 28, fontWeight: 'bold', color: '#F8FAFC', marginBottom: 8, textAlign: 'center' },
  mapSubtitle: { fontSize: 14, color: '#64748B', textAlign: 'center', marginBottom: 20 },

  mapInfoBox: { flexDirection: 'row', backgroundColor: '#1E293B', borderRadius: 12, padding: 16, marginBottom: 24, borderWidth: 1, borderColor: '#334155', alignItems: 'flex-start' },
  mapInfoIcon: { fontSize: 32, marginRight: 16, marginTop: 4 },
  mapInfoTextBox: { flex: 1 },
  mapInfoLabel: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  mapInfoText: { fontSize: 14, color: '#F8FAFC', marginTop: 4 },

  mapModeTitle: { fontSize: 16, fontWeight: '600', color: '#F8FAFC', marginBottom: 12, marginTop: 20 },

  mapOptionButton: { flexDirection: 'row', backgroundColor: '#1E293B', borderRadius: 12, padding: 16, marginBottom: 12, alignItems: 'center', borderWidth: 2, borderColor: '#334155' },
  mapButtonSelected: { borderColor: '#10B981', backgroundColor: '#10B98115' },
  mapOptionIcon: { fontSize: 32, marginRight: 12 },
  mapOptionContent: { flex: 1 },
  mapOptionTitle: { fontSize: 16, fontWeight: '600', color: '#F8FAFC' },
  mapOptionTime: { fontSize: 12, color: '#64748B', marginTop: 4 },
  mapArrow: { fontSize: 24, color: '#10B981', fontWeight: 'bold' },

  mapNote: { flexDirection: 'row', backgroundColor: '#1E40AF20', borderRadius: 12, padding: 16, marginTop: 24, alignItems: 'center', borderWidth: 1, borderColor: '#3B82F6' },
  mapNoteIcon: { fontSize: 24, marginRight: 12 },
  mapNoteText: { flex: 1, color: '#93C5FD', fontSize: 14, lineHeight: 20 },

  mapInfoExtra: { fontSize: 12, color: '#10B981', marginTop: 4, fontWeight: '600' },
  mapStatsBox: { flexDirection: 'row', backgroundColor: '#1E293B', borderRadius: 12, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: '#334155', alignItems: 'center' },
  mapStatItem: { flex: 1, alignItems: 'center' },
  mapStatLabel: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  mapStatValue: { fontSize: 16, fontWeight: 'bold', color: '#10B981', marginTop: 4 },
  mapStatDivider: { width: 1, height: 40, backgroundColor: '#334155', marginHorizontal: 10 },
  mapFacilitiesBox: { backgroundColor: '#1E293B', borderRadius: 12, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: '#334155' },
  mapFacilitiesTitle: { fontSize: 14, fontWeight: 'bold', color: '#F8FAFC', marginBottom: 12 },
  facilitiesList: { flexDirection: 'row', flexWrap: 'wrap' },
  facilityItem: { width: '33.33%', alignItems: 'center', paddingVertical: 10 },
  facilityIcon: { fontSize: 28, marginBottom: 4 },
  facilityText: { fontSize: 11, color: '#64748B', fontWeight: '600', textAlign: 'center' },

  wasteDropdownContainer: { backgroundColor: '#1E293B', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#334155', marginBottom: 10 },
  wasteCheckbox: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 12, backgroundColor: '#0F172A', borderRadius: 10, marginBottom: 8, borderWidth: 1, borderColor: '#334155' },
  wasteCheckboxSelected: { borderWidth: 2 },
  checkmark: { width: 20, height: 20, borderRadius: 5, borderWidth: 2, borderColor: '#334155', marginRight: 12, justifyContent: 'center', alignItems: 'center' },
  checkmarkText: { fontSize: 12, fontWeight: 'bold', color: 'white' },
  wasteCheckboxLabel: { fontSize: 15, color: '#F8FAFC', fontWeight: '500' },
  selectedWasteText: { fontSize: 12, color: '#10B981', marginTop: 10, fontStyle: 'italic' },

  // DATA STYLES
  dataContainer: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 30 },
  dataTitle: { fontSize: 28, fontWeight: 'bold', color: '#F8FAFC', marginBottom: 20, textAlign: 'center' },

  statsGrid: { flexDirection: 'row', marginBottom: 20, gap: 10 },
  statGridCard: { flex: 1, backgroundColor: '#1E293B', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  statGridValue: { fontSize: 18, fontWeight: 'bold', color: '#10B981' },
  statGridLabel: { fontSize: 11, color: '#64748B', marginTop: 6, textAlign: 'center' },

  tokensCard: { flexDirection: 'row', backgroundColor: '#8B5CF6', borderRadius: 12, padding: 20, alignItems: 'center', marginBottom: 24 },
  tokensEmoji: { fontSize: 48, marginRight: 16 },
  tokensInfo: { flex: 1 },
  tokensLabel: { fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  tokensCount: { fontSize: 24, fontWeight: 'bold', color: 'white', marginTop: 4 },

  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#F8FAFC', marginBottom: 12, marginTop: 20 },

  typeCard: { backgroundColor: '#1E293B', borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#334155' },
  typeHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  typeIcon: { fontSize: 28, marginRight: 12 },
  typeInfo: { flex: 1 },
  typeName: { fontSize: 15, fontWeight: '600', color: '#F8FAFC' },
  typeAmount: { fontSize: 12, color: '#64748B', marginTop: 2 },
  typeBar: { height: 6, backgroundColor: '#0F172A', borderRadius: 3, overflow: 'hidden', marginBottom: 8, borderWidth: 1, borderColor: '#334155' },
  typeBarFill: { height: '100%', backgroundColor: '#10B981', borderRadius: 3 },
  typePercent: { fontSize: 12, fontWeight: 'bold', color: '#94A3B8', textAlign: 'right' },

  achievementItem: { flexDirection: 'row', backgroundColor: '#1E293B', borderRadius: 12, padding: 14, marginBottom: 12, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  achIcon: { fontSize: 32, marginRight: 12 },
  achContent: { flex: 1 },
  achName: { fontSize: 15, fontWeight: '600', color: '#F8FAFC' },
  achTokens: { fontSize: 13, color: '#10B981', marginTop: 4, fontWeight: 'bold' },

  descriptionInput: { height: 100, textAlignVertical: 'top', paddingTop: 12 },
});