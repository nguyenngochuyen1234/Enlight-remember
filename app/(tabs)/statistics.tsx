import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import React, { useEffect, useState } from 'react';
import { Dimensions, FlatList, Modal, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Word } from '@/data/types/word.type';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchWordsData, setSrmStages, SRMStage } from '@/store/wordsSlice';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#0FB5C3', // Matching app accent
  secondary: '#FF9500',
  success: '#10B981',
  text: '#1F2937',
  subtext: '#71717A',
  background: '#FFFFFF',
  cardBg: '#FFFFFF',
  progressBg: '#F3F4F6',
  white: '#FFFFFF',
};

export default function StatisticsScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { stats, loading, srmStages } = useAppSelector((state) => state.words);

  // Goal State
  const [monthGoal, setMonthGoal] = useState(600);
  const [isGoalModalVisible, setGoalModalVisible] = useState(false);
  const [modalDailyInput, setModalDailyInput] = useState('');
  const [modalMonthlyInput, setModalMonthlyInput] = useState('');

  // SRM State
  const [isSrmModalVisible, setSrmModalVisible] = useState(false);
  const [newStageLabel, setNewStageLabel] = useState('');
  const [newStageDays, setNewStageDays] = useState('');

  // Word List Modal State
  const [isWordListModalVisible, setWordListModalVisible] = useState(false);
  const [selectedStageWords, setSelectedStageWords] = useState<Word[]>([]);
  const [selectedStageTitle, setSelectedStageTitle] = useState('');
  const [listLoading, setListLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchWordsData());
  }, [dispatch]);

  // Derive display stages with dynamic count from DB stats
  const displaySrmStages = srmStages.map(stage => {
    let count = stage.count;
    if (stats.srm) {
      if (stage.days === 1) count = stats.srm.new;
      else if (stage.days === 3) count = stats.srm.learning;
      else if (stage.days === 7 || stage.days === 14) count = stats.srm.retaining;
      else if (stage.days === 30) count = stats.srm.mastered;
    }
    return { ...stage, count };
  });

  const totalWords = stats.total || 0;
  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const monthProgress = Math.min(totalWords / monthGoal, 1);
  const monthPercent = Math.round(monthProgress * 100);

  const dailyGoal = Math.round(monthGoal / daysInMonth);

  const maxSRM = Math.max(...displaySrmStages.map(s => s.count), 1);

  // Modal Handlers
  const handleOpenGoalModal = () => {
    setModalMonthlyInput(monthGoal.toString());
    setModalDailyInput(dailyGoal.toString());
    setGoalModalVisible(true);
  };

  const updateFromMonthly = (val: string) => {
    setModalMonthlyInput(val);
    const num = parseInt(val) || 0;
    setModalDailyInput(Math.round(num / daysInMonth).toString());
  };

  const updateFromDaily = (val: string) => {
    setModalDailyInput(val);
    const num = parseInt(val) || 0;
    setModalMonthlyInput((num * daysInMonth).toString());
  };

  const saveGoal = () => {
    const newGoal = parseInt(modalMonthlyInput) || 600;
    setMonthGoal(newGoal);
    setGoalModalVisible(false);
  };

  const addSrmStage = () => {
    if (newStageLabel && newStageDays) {
      const updatedStages = [...srmStages, {
        id: Date.now().toString(),
        label: newStageLabel,
        days: parseInt(newStageDays),
        count: 0
      }].sort((a, b) => a.days - b.days);
      
      dispatch(setSrmStages(updatedStages));
      setNewStageLabel('');
      setNewStageDays('');
    }
  };

  const handleStagePress = async (stage: SRMStage) => {
    setListLoading(true);
    setSelectedStageTitle(stage.label);
    setWordListModalVisible(true);
    
    try {
      const { getWordsBySRMGroup } = await import('@/data/sqlite/wordStats.sqlite');
      let group: 'new' | 'learning' | 'retaining' | 'mastered' = 'new';
      
      if (stage.days === 1) group = 'new';
      else if (stage.days === 3) group = 'learning';
      else if (stage.days === 7 || stage.days === 14) group = 'retaining';
      else if (stage.days === 30) group = 'mastered';
      
      const words = await getWordsBySRMGroup(group);
      setSelectedStageWords(words);
    } catch (error) {
      console.error("Error fetching words for stage:", error);
    } finally {
      setListLoading(false);
    }
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'Chưa có lịch';
    const date = new Date(timestamp);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const playWordAudio = async (word: Word) => {
    if (word.audio_uri) {
      try {
        const { sound } = await Audio.Sound.createAsync({ uri: word.audio_uri });
        await sound.playAsync();
      } catch {
        Speech.speak(word.word, { language: 'en-US' });
      }
    } else {
      Speech.speak(word.word, { language: 'en-US' });
    }
  };

  const removeSrmStage = (id: string) => {
    dispatch(setSrmStages(srmStages.filter(s => s.id !== id)));
  };

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <ThemedText style={styles.headerTitle}>Thống kê tiến độ</ThemedText>
        <TouchableOpacity style={styles.iconButton}>
          <Ionicons name="ellipsis-vertical" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Monthly Goal Card */}
        <View style={styles.mainCard}>
          <View style={styles.cardHeader}>
            <TouchableOpacity onPress={handleOpenGoalModal} style={styles.editButtonIcon}>
              <Ionicons name="create-outline" size={20} color={COLORS.primary} />
            </TouchableOpacity>
            <ThemedText style={styles.cardTitle}>MỤC TIÊU THÁNG</ThemedText>
            <MaterialCommunityIcons name="calendar-month-outline" size={32} color="#D1D1D6" />
          </View>

          <View style={styles.circularProgressContainer}>
            <View style={styles.circularProgress}>
              <View style={[styles.progressInner, { 
                borderColor: COLORS.primary, 
                borderLeftColor: 'transparent', 
                borderBottomColor: monthPercent < 50 ? 'transparent' : COLORS.primary,
                borderRightColor: monthPercent < 25 ? 'transparent' : COLORS.primary,
                transform: [{ rotate: `${Math.min((monthPercent / 100) * 360, 360)}deg` }] 
              }]} />
              <View style={[styles.progressInner, { borderColor: COLORS.progressBg, borderWidth: 15 }]} />
              
              <View style={styles.progressTextContainer}>
                <ThemedText style={styles.progressPercent}>{monthPercent}%</ThemedText>
                <ThemedText style={styles.progressCount}>{totalWords} / {monthGoal} từ</ThemedText>
              </View>
            </View>
          </View>

          <ThemedText style={styles.motivationalText}>
            {monthPercent >= 100 
              ? "Tuyệt vời! Bạn đã hoàn thành mục tiêu tháng!" 
              : "Bạn đang đi đúng lộ trình tháng này!"}
          </ThemedText>
        </View>

        {/* Two Mini Cards */}
        <View style={styles.row}>
          <View style={[styles.miniCard, { borderLeftWidth: 4, borderLeftColor: COLORS.primary }]}>
            <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
            <ThemedText style={styles.miniCardLabel}>Tổng số từ</ThemedText>
            <ThemedText style={styles.miniCardValue}>{totalWords.toLocaleString()}</ThemedText>
            <View style={styles.growthRow}>
              <Ionicons name="trending-up" size={14} color={COLORS.success} />
              <ThemedText style={styles.growthText}>+{stats.newWords} từ mới</ThemedText>
            </View>
          </View>

          <View style={styles.miniCard}>
            <Ionicons name="flash" size={20} color={COLORS.secondary} />
            <ThemedText style={styles.miniCardLabel}>Mục tiêu ngày</ThemedText>
            <ThemedText style={styles.miniCardValue}>{dailyGoal} từ</ThemedText>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { width: `${Math.min(stats.toReview/dailyGoal, 1) * 100}%`, backgroundColor: COLORS.secondary }]} />
            </View>
          </View>
        </View>

        {/* Memory Distribution (SRM) */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="layers-outline" size={24} color={COLORS.primary} />
            <ThemedText style={styles.sectionTitle}>Phân phối trí nhớ (SRM)</ThemedText>
            <TouchableOpacity onPress={() => setSrmModalVisible(true)} style={styles.editButtonIconSmall}>
              <Ionicons name="settings-outline" size={18} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          {displaySrmStages.map(stage => (
            <SRMRow 
              key={stage.id} 
              label={`${stage.days} ngày (${stage.label})`} 
              count={stage.count} 
              progress={stage.count / maxSRM} 
              onPress={() => handleStagePress(stage)}
            />
          ))}
        </View>

        {/* Goal Modal */}
        <Modal visible={isGoalModalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <ThemedText style={styles.modalTitle}>Điều chỉnh mục tiêu</ThemedText>
              
              <View style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Mục tiêu ngày ({daysInMonth} ngày/tháng):</ThemedText>
                <TextInput
                  style={styles.textInput}
                  keyboardType="numeric"
                  value={modalDailyInput}
                  onChangeText={updateFromDaily}
                  placeholder="Ví dụ: 20"
                />
              </View>

              <View style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Mục tiêu tháng (tổng số từ):</ThemedText>
                <TextInput
                  style={styles.textInput}
                  keyboardType="numeric"
                  value={modalMonthlyInput}
                  onChangeText={updateFromMonthly}
                  placeholder="Ví dụ: 600"
                />
              </View>

              <View style={styles.modalButtons}>
                <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setGoalModalVisible(false)}>
                  <ThemedText style={styles.cancelBtnText}>Hủy</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={saveGoal}>
                  <ThemedText style={styles.saveBtnText}>Lưu</ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* SRM Modal */}
        <Modal visible={isSrmModalVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { maxHeight: '80%' }]}>
              <View style={styles.modalHeader}>
                <ThemedText style={styles.modalTitle}>Quy trình ghi nhớ</ThemedText>
                <TouchableOpacity onPress={() => setSrmModalVisible(false)}>
                  <Ionicons name="close" size={24} color={COLORS.text} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.srmList}>
                {displaySrmStages.map((stage) => (
                  <View key={stage.id} style={styles.srmItem}>
                    <View>
                      <ThemedText style={styles.srmItemLabel}>{stage.label}</ThemedText>
                      <ThemedText style={styles.srmItemSub}>{stage.days} ngày</ThemedText>
                    </View>
                    <TouchableOpacity onPress={() => removeSrmStage(stage.id)}>
                      <Ionicons name="trash-outline" size={20} color={COLORS.secondary} />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>

              <View style={styles.addSrmSection}>
                <ThemedText style={styles.addSubTitle}>Thêm quy trình mới</ThemedText>
                <View style={styles.addSrmForm}>
                  <TextInput
                    style={[styles.textInput, { flex: 2 }]}
                    placeholder="Tên (ví dụ: Thành thạo)"
                    value={newStageLabel}
                    onChangeText={setNewStageLabel}
                  />
                  <TextInput
                    style={[styles.textInput, { flex: 1, marginLeft: 8 }]}
                    placeholder="Số ngày"
                    keyboardType="numeric"
                    value={newStageDays}
                    onChangeText={setNewStageDays}
                  />
                  <TouchableOpacity style={styles.addButton} onPress={addSrmStage}>
                    <Ionicons name="add" size={24} color={COLORS.white} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </Modal>

        {/* Word List Modal */}
        <Modal visible={isWordListModalVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { height: '80%', paddingBottom: 10 }]}>
              <View style={styles.modalHeader}>
                <ThemedText style={styles.modalTitle}>Danh sách: {selectedStageTitle}</ThemedText>
                <TouchableOpacity onPress={() => setWordListModalVisible(false)}>
                  <Ionicons name="close" size={24} color={COLORS.text} />
                </TouchableOpacity>
              </View>

              {listLoading ? (
                <View style={styles.loadingContainer}>
                  <ThemedText>Đang tải...</ThemedText>
                </View>
              ) : selectedStageWords.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <MaterialCommunityIcons name="folder-open-outline" size={48} color={COLORS.subtext} />
                  <ThemedText style={styles.emptyText}>Chưa có từ vựng nào trong giai đoạn này</ThemedText>
                </View>
              ) : (
                <FlatList
                  data={selectedStageWords}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <View style={styles.wordListItem}>
                      <View style={{ flex: 1 }}>
                        <ThemedText style={styles.wordName}>{item.word}</ThemedText>
                        <ThemedText style={styles.wordDesc} numberOfLines={2}>{item.definition}</ThemedText>
                        <View style={styles.nextStudyRow}>
                          <Ionicons name="calendar-outline" size={12} color={COLORS.subtext} />
                          <ThemedText style={styles.nextStudyText}>
                            Học tiếp: {formatDate(item.study_time)}
                          </ThemedText>
                        </View>
                      </View>
                      <TouchableOpacity 
                        style={styles.playIconButton} 
                        onPress={() => playWordAudio(item)}
                      >
                        <Ionicons name="volume-high" size={20} color={COLORS.white} />
                      </TouchableOpacity>
                    </View>
                  )}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: 20 }}
                />
              )}
            </View>
          </View>
        </Modal>

        {/* Weekly Activity */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="chart-bar" size={24} color={COLORS.primary} />
            <ThemedText style={styles.sectionTitle}>Hoạt động hàng tuần</ThemedText>
          </View>
          
          <View style={styles.chartContainer}>
            <View style={styles.barContainer}>
              <Bar height={20} active={false} label="T2" />
              <Bar height={30} active={false} label="T3" />
              <Bar height={25} active={false} label="T4" />
              <Bar height={45} active={true} label="T5" />
              <Bar height={15} active={false} label="T6" />
              <Bar height={10} active={false} label="T7" />
              <Bar height={5} active={false} label="CN" />
            </View>
          </View>
        </View>

      </ScrollView>
    </ThemedView>
  );
}

function SRMRow({ label, count, progress, onPress }: { label: string, count: number, progress: number, onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.srmRow} onPress={onPress}>
      <View style={styles.srmLabelRow}>
        <ThemedText style={styles.srmLabel}>{label}</ThemedText>
        <ThemedText style={styles.srmCount}>{count} từ</ThemedText>
      </View>
      <View style={styles.srmBarBackground}>
        <View style={[styles.srmBarFill, { width: `${progress * 100}%` }]} />
      </View>
    </TouchableOpacity>
  );
}

function Bar({ height, active, label }: { height: number, active: boolean, label: string }) {
  return (
    <View style={styles.barWrapper}>
      <View style={[styles.bar, { height: height * 2, backgroundColor: active ? COLORS.primary : '#E5E5EA' }]} />
      <ThemedText style={[styles.barLabel, active && styles.activeBarLabel]}>{label}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  iconButton: {
    padding: 8,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  mainCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 24,
    marginTop: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8E8E93',
    letterSpacing: 1,
  },
  circularProgressContainer: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
  },
  circularProgress: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 15,
    borderColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  progressInner: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 15,
    borderColor: 'transparent',
  },
  progressTextContainer: {
    alignItems: 'center',
    justifyContent:"center"
  },
  progressPercent: {
    fontSize: 48,
    fontWeight: '800',
    color: COLORS.primary,
    lineHeight:60,
   
  },
  progressCount: {
    fontSize: 14,
    color: COLORS.subtext,
    marginTop: -4,
  },
  motivationalText: {
    marginTop: 20,
    fontSize: 14,
    fontStyle: 'italic',
    color: COLORS.subtext,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 12,
  },
  miniCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  miniCardLabel: {
    fontSize: 12,
    color: COLORS.subtext,
    marginTop: 8,
  },
  miniCardValue: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginVertical: 4,
  },
  growthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  growthText: {
    fontSize: 11,
    color: COLORS.success,
    fontWeight: '600',
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 3,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 24,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  srmRow: {
    marginBottom: 16,
  },
  srmLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  srmLabel: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '500',
  },
  srmCount: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '700',
  },
  srmBarBackground: {
    height: 12,
    backgroundColor: '#F2F2F7',
    borderRadius: 6,
    overflow: 'hidden',
  },
  srmBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    opacity: 0.8,
  },
  chartContainer: {
    height: 150,
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  barContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 100,
  },
  barWrapper: {
    alignItems: 'center',
    gap: 8,
  },
  bar: {
    width: 30,
    borderRadius: 4,
  },
  barLabel: {
    fontSize: 12,
    color: COLORS.subtext,
    fontWeight: '500',
  },
  activeBarLabel: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  editButtonIcon: {
    padding: 4,
  },
  editButtonIconSmall: {
    padding: 2,
    marginLeft: 'auto',
  },
  /* Modal Styles */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 24,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: COLORS.subtext,
    marginBottom: 8,
    fontWeight: '600',
  },
  textInput: {
    backgroundColor: COLORS.progressBg,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 10,
  },
  modalBtn: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  cancelBtn: {
    backgroundColor: COLORS.progressBg,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
  },
  cancelBtnText: {
    color: COLORS.subtext,
    fontWeight: '600',
  },
  saveBtnText: {
    color: COLORS.white,
    fontWeight: '700',
  },
  /* SRM Modal Styles */
  srmList: {
    marginBottom: 20,
  },
  srmItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.progressBg,
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  srmItemLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  srmItemSub: {
    fontSize: 12,
    color: COLORS.subtext,
  },
  addSrmSection: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 16,
  },
  addSubTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  addSrmForm: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButton: {
    backgroundColor: COLORS.primary,
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  /* Word List Modal Styles */
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.5,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.subtext,
  },
  wordListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  wordName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  wordDesc: {
    fontSize: 13,
    color: COLORS.subtext,
    marginTop: 2,
  },
  playIconButton: {
    width: 36,
    height: 36,
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  nextStudyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  nextStudyText: {
    fontSize: 11,
    color: COLORS.subtext,
  },
});
