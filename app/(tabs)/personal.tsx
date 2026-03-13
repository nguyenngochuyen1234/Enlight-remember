import { Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Switch,
    TouchableOpacity,
    View
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#0FB5C3',
  secondary: '#FF9500',
  success: '#10B981',
  text: '#1F2937',
  subtext: '#71717A',
  background: '#FAF9F6',
  white: '#FFFFFF',
  border: '#E5E7EB',
  grayLight: '#F3F4F6',
};

export default function PersonalScreen() {
  const router = useRouter();
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [language, setLanguage] = useState<'EN' | 'VN'>('VN');

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <ThemedText style={styles.headerTitle}>Cá nhân</ThemedText>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarBorder}>
              <View style={styles.avatarInner}>
                <Ionicons name="person" size={50} color={COLORS.primary} />
              </View>
            </View>
            <TouchableOpacity style={styles.avatarEditButton}>
              <Ionicons name="pencil" size={14} color={COLORS.white} />
            </TouchableOpacity>
          </View>

          <ThemedText style={styles.profileName}>Alex Nguyen</ThemedText>
          <ThemedText style={styles.profileEmail}>alex.learning@example.com</ThemedText>

          <TouchableOpacity style={styles.editProfileBtn}>
            <ThemedText style={styles.editProfileText}>Chỉnh sửa hồ sơ</ThemedText>
          </TouchableOpacity>
        </View>

        {/* Study Goals */}
        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>MỤC TIÊU HỌC TẬP</ThemedText>
        </View>

        <View style={styles.goalCard}>
          <View style={styles.goalInfo}>
            <View style={styles.goalLabelRow}>
              <View style={[styles.iconBox, { backgroundColor: '#FFF7ED' }]}>
                <Ionicons name="calendar" size={20} color={COLORS.secondary} />
              </View>
              <ThemedText style={styles.goalLabel}>Mục tiêu ngày</ThemedText>
            </View>
            <ThemedText style={styles.goalProgressValue}>13 / 20 từ</ThemedText>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: '65%', backgroundColor: COLORS.secondary }]} />
          </View>
          <ThemedText style={styles.goalTip}>"Kiên trì là chìa khóa! Chỉ 7 từ mỗi ngày."</ThemedText>
        </View>

        <View style={styles.goalCard}>
          <View style={styles.goalInfo}>
            <View style={styles.goalLabelRow}>
              <View style={[styles.iconBox, { backgroundColor: '#ECFEFF' }]}>
                <MaterialCommunityIcons name="chart-bar" size={20} color={COLORS.primary} />
              </View>
              <ThemedText style={styles.goalLabel}>Mục tiêu tháng</ThemedText>
            </View>
            <ThemedText style={styles.goalProgressValue}>412 / 600 từ</ThemedText>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: '68%', backgroundColor: COLORS.primary }]} />
          </View>
        </View>

        {/* App Preferences */}
        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>CÀI ĐẶT ỨNG DỤNG</ThemedText>
        </View>

        <View style={styles.settingsGroup}>
          <View style={styles.settingItem}>
            <View style={styles.settingMain}>
              <View style={[styles.iconBox, { backgroundColor: '#F0F9FF' }]}>
                <Ionicons name="notifications" size={20} color="#0EA5E9" />
              </View>
              <View style={styles.settingTexts}>
                <ThemedText style={styles.settingLabel}>Nhắc nhở hàng ngày</ThemedText>
                <ThemedText style={styles.settingSub}>Mỗi ngày vào 20:00</ThemedText>
              </View>
            </View>
            <Switch
              value={remindersEnabled}
              onValueChange={setRemindersEnabled}
              trackColor={{ false: '#E5E7EB', true: COLORS.primary }}
              thumbColor={COLORS.white}
            />
          </View>

          <View style={[styles.settingItem, { borderBottomWidth: 0 }]}>
            <View style={styles.settingMain}>
              <View style={[styles.iconBox, { backgroundColor: '#EEF2FF' }]}>
                <Ionicons name="language" size={20} color="#6366F1" />
              </View>
              <ThemedText style={styles.settingLabel}>Ngôn ngữ</ThemedText>
            </View>
            <View style={styles.langToggle}>
              <TouchableOpacity 
                onPress={() => setLanguage('EN')}
                style={[styles.langBtn, language === 'EN' && styles.langBtnActive]}
              >
                <ThemedText style={[styles.langText, language === 'EN' && styles.langTextActive]}>EN</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => setLanguage('VN')}
                style={[styles.langBtn, language === 'VN' && styles.langBtnActive]}
              >
                <ThemedText style={[styles.langText, language === 'VN' && styles.langTextActive]}>VN</ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Support */}
        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>HỖ TRỢ</ThemedText>
        </View>

        <View style={styles.settingsGroup}>
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingMain}>
              <View style={[styles.iconBox, { backgroundColor: '#FDF2F8' }]}>
                <Ionicons name="help-circle" size={20} color="#DB2777" />
              </View>
              <ThemedText style={styles.settingLabel}>Trung tâm trợ giúp</ThemedText>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.settingItem, { borderBottomWidth: 0 }]}>
            <View style={styles.settingMain}>
              <View style={[styles.iconBox, { backgroundColor: '#F5F3FF' }]}>
                <Ionicons name="shield-checkmark" size={20} color="#7C3AED" />
              </View>
              <ThemedText style={styles.settingLabel}>Chính sách bảo mật</ThemedText>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton}>
          <MaterialIcons name="logout" size={24} color={COLORS.secondary} />
          <ThemedText style={styles.logoutText}>Đăng xuất</ThemedText>
        </TouchableOpacity>

        <ThemedText style={styles.versionInfo}>FLASHCARD BUDDY V2.4.0</ThemedText>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(15, 181, 195, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 24,
    marginTop: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 16,
  },
  avatarBorder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: 'rgba(15, 181, 195, 0.2)',
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(15, 181, 195, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEditButton: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: COLORS.secondary,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
  },
  profileEmail: {
    fontSize: 14,
    color: COLORS.subtext,
    marginTop: 4,
  },
  editProfileBtn: {
    marginTop: 16,
    backgroundColor: 'rgba(255, 149, 0, 0.1)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  editProfileText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  sectionHeader: {
    marginTop: 32,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8E8E93',
    letterSpacing: 1.2,
  },
  goalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  goalInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goalLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  goalProgressValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: COLORS.grayLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  goalTip: {
    marginTop: 12,
    fontSize: 12,
    fontStyle: 'italic',
    color: COLORS.subtext,
  },
  settingsGroup: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
  },
  settingMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  settingTexts: {
    gap: 2,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.text,
  },
  settingSub: {
    fontSize: 12,
    color: COLORS.subtext,
  },
  langToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.grayLight,
    borderRadius: 10,
    padding: 4,
  },
  langBtn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },
  langBtnActive: {
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  langText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.subtext,
  },
  langTextActive: {
    color: COLORS.primary,
  },
  logoutButton: {
    marginTop: 40,
    backgroundColor: 'rgba(255, 149, 0, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 149, 0, 0.2)',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  versionInfo: {
    marginTop: 24,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
    color: '#D1D5DB',
    letterSpacing: 2,
  },
});
