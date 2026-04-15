import { ScreenLayout } from "@/components/layout/ScreenLayout";
import { StatsCard } from "@/components/ui/StatsCard";
import { ThemedText } from "@/components/ui/ThemedText";
import { useFolders } from "@/hooks/use-folders";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { checkAndUpdateOverdueWords, fetchWordsData } from "@/store/wordsSlice";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { FolderCard } from "../components/folder/FolderCard";
import { SummaryCard } from "../components/home/SummaryCard";
import { COLORS } from "../themes/colors";
import { commonStyles } from "../themes/styles";

export default function HomeScreen() {
  const { folders, loading } = useFolders();
  const dispatch = useAppDispatch();
  
  // Get Redux state
  const { stats, loading: wordsLoading } = useAppSelector((state) => state.words);

  // Update overdue words on component mount
  useEffect(() => {
    dispatch(checkAndUpdateOverdueWords());
  }, [dispatch]);

  // Fetch words data when screen is focused
  useFocusEffect(
    useCallback(() => {
      dispatch(fetchWordsData());
    }, [dispatch])
  );

  // Get current date strings in Vietnamese
  const days = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  const now = new Date();
  const dateStr = `${days[now.getDay()]}, ${now.getDate()} Th${now.getMonth() + 1}`;

  return (
    <ScreenLayout>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header: Date, Greeting, Streak, Avatar */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <ThemedText type="caption" weight="medium" color={COLORS.gray}>
              {dateStr.toUpperCase()}
            </ThemedText>
            <View style={styles.greetingRow}>
               <ThemedText type="h1" weight="extraBold">Chào Alex!</ThemedText>
               <ThemedText style={styles.emoji}> ✨</ThemedText>
            </View>
          </View>
          
          <View style={styles.headerRight}>
             <View style={styles.streakBadge}>
                <MaterialIcons name="local-fire-department" size={20} color="#F59E0B" />
                <ThemedText weight="bold" color="#B45309">7</ThemedText>
             </View>
             <View style={styles.avatarWrap}>
                <MaterialIcons name="person" size={24} color={COLORS.textMuted} />
             </View>
          </View>
        </View>

        {/* Green Summary Card */}
        <SummaryCard
          totalWords={stats.total}
          onStart={() => router.push("/flashcard")}
        />

        {/* Stats Row: Review and New words */}
        <View style={styles.statsRow}>
           <Pressable 
             style={{ flex: 1 }}
             onPress={() => router.push("/review")}
           >
             <StatsCard 
               icon="history" 
               count={stats.toReview} 
               label="Cần ôn tập" 
               color="#6366F1" 
               backgroundColor="#EEF2FF" 
             />
           </Pressable>
           <Pressable 
             style={{ flex: 1 }}
             onPress={() => router.push("/review")}
           >
             <StatsCard 
               icon="star-outline" 
               count={stats.newWords} 
               label="Từ mới tinh" 
               color="#F43F5E" 
               backgroundColor="#FFF1F2" 
             />
           </Pressable>
        </View>

        {/* Your Collections section */}
        <View style={styles.sectionHeader}>
          <ThemedText type="h2" weight="extraBold">Bộ thẻ của bạn</ThemedText>
          <Pressable onPress={() => router.push("/library")}>
            <ThemedText type="body" weight="semibold" color={COLORS.accent}>
              Xem hết {'>'}
            </ThemedText>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ThemedText type="body" color={COLORS.textMuted}>Đang tải thư mục...</ThemedText>
          </View>
        ) : folders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="folder-open" size={48} color={COLORS.border} />
            <ThemedText type="body" color={COLORS.textMuted} style={styles.emptyText}>
              Bạn chưa có bộ sưu tập nào
            </ThemedText>
          </View>
        ) : (
          folders.map((folder) => (
            <FolderCard
              key={folder.id}
              id={Number(folder.id)}
              name={folder.name}
              color={folder.color}
              icon={folder.icon}
              wordCount={folder.wordCount}
            />
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <Pressable
        style={commonStyles.fab}
        onPress={() => router.push("/add-folder")}
      >
        <MaterialIcons name="add" size={32} color={COLORS.white} />
      </Pressable>
    </ScreenLayout>
  );
}


const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  /* ===== Header ===== */
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 24,
  },
  headerLeft: {},
  dateText: {
    fontSize: 14,
    color: "#9CA3AF",
    fontWeight: "500",
    marginBottom: 4,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greetingText: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1F2937",
  },
  emoji: {
    fontSize: 24,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF7ED",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: "#FFEDD5",
  },
  streakText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#B45309",
  },
  avatarWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  /* ===== Stats Row ===== */
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  statsCard: {
    flex: 1,
    borderRadius: 24,
    padding: 20,
    justifyContent: 'center',
  },
  statsIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statsNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1F2937',
  },
  statsLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginTop: 2,
  },
  /* ===== Section ===== */
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1F2937",
  },
  viewAll: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0FB5C3",
  },
 
  loadingContainer: {
    padding: 40,
    alignItems: "center",
  },
  emptyContainer: {
    padding: 60,
    alignItems: "center",
  },
  emptyText: {
    marginTop: 12,
    textAlign: "center",
  },
});

