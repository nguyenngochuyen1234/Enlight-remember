import { COLORS } from "@/app/themes/colors";
import { BaseHeader } from "@/components/layout/BaseHeader";
import { ScreenLayout } from "@/components/layout/ScreenLayout";
import { AppButton } from "@/components/ui/AppButton";
import { ThemedText } from "@/components/ui/ThemedText";
import { Word } from "@/data/types/word.type";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchWordsData } from "@/store/wordsSlice";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Audio } from "expo-av";
import { useFocusEffect, useRouter } from "expo-router";
import * as Speech from "expo-speech";
import { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { VocabCard } from "./components/gallery/GalleryVocabCard";
import { WordDetailModal } from "./components/gallery/WordDetailModal";

type FilterTab = "REVIEW" | "NEW";

export default function ReviewScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [selectedTab, setSelectedTab] = useState<FilterTab>("REVIEW");
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const { newWords, wordsToReview, loading } = useAppSelector((state) => state.words);

  // Refresh data when screen is focused
  useFocusEffect(
    useCallback(() => {
      dispatch(fetchWordsData());
    }, [dispatch])
  );

  const displayWords = selectedTab === "NEW" ? newWords : wordsToReview;

  const handleViewDetail = (word: Word) => {
    setSelectedWord(word);
    setIsModalVisible(true);
  };

  const handlePlayAudio = async (item: Word) => {
    if (item.audio_uri) {
      try {
        const { sound } = await Audio.Sound.createAsync({ uri: item.audio_uri });
        await sound.playAsync();
      } catch (e) {
        Speech.speak(item.word, { language: 'en' });
      }
    } else {
      Speech.speak(item.word, { language: 'en' });
    }
  };

  const renderCard = useCallback(
    ({ item }: { item: Word }) => (
      <VocabCard
        onPress={handleViewDetail}
        item={item}
        isSelecting={false}
        isSelected={false}
        onToggle={() => {}}
        onPlayAudio={() => handlePlayAudio(item)}
      />
    ),
    []
  );

  return (
    <ScreenLayout>
      <BaseHeader title="Ôn tập hôm nay" />

      <FlatList
        data={displayWords}
        renderItem={renderCard}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={
          <>
          <View style={styles.tabsContainer}>
            
            <Pressable 
              style={[styles.tab, selectedTab === "REVIEW" && styles.activeTab]} 
              onPress={() => setSelectedTab("REVIEW")}
              >
              <MaterialIcons
                name="history"
                size={20}
                color={selectedTab === "REVIEW" ? COLORS.white : COLORS.textMuted}
                />
              <ThemedText
                weight="semibold"
                color={selectedTab === "REVIEW" ? COLORS.white : COLORS.textMuted}
                style={{ marginLeft: 8 }}
                >
                Cần ôn tập ({wordsToReview.length})
              </ThemedText>
            </Pressable>

            <Pressable 
              style={[styles.tab, selectedTab === "NEW" && styles.activeTab]} 
              onPress={() => setSelectedTab("NEW")}
              >
              <MaterialIcons
                name="star-outline"
                size={20}
                color={selectedTab === "NEW" ? COLORS.white : COLORS.textMuted}
                />
              <ThemedText
                weight="semibold"
                color={selectedTab === "NEW" ? COLORS.white : COLORS.textMuted}
                style={{ marginLeft: 8 }}
                >
                Từ mới ({newWords.length})
              </ThemedText>
            </Pressable>
   
          </View>
          <View style={{ marginVertical: 12}}>

                   {selectedTab === "NEW" ?
              <AppButton
              title="Học từ mới"
              onPress={() => router.push({ pathname: '/study', params: { folderId: "" } })}
              type="primary"
              icon="play-circle-outline"
              style={[ { marginBottom: 12 , borderRadius: 16,}]}
              />
              : <AppButton
              title="Kiểm tra Flashcard"
              onPress={() => router.push({ pathname: '/flashcard', params: { folderId: "" } })}
              type="outline"
              icon="school"
              style={{ borderRadius: 16}}
              />}
              </View>
        </>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          loading ? (
            <View style={styles.centerContainer}>
              <ThemedText color={COLORS.textMuted}>Đang tải...</ThemedText>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <MaterialIcons 
                name={selectedTab === "NEW" ? "star-outline" : "check-circle"} 
                size={64} 
                color={COLORS.border} 
              />
              <ThemedText type="h3" color={COLORS.textMuted} style={{ marginTop: 16 }}>
                {selectedTab === "NEW" 
                  ? "Không có từ mới" 
                  : "Không có từ cần ôn tập hôm nay"}
              </ThemedText>
              <ThemedText color={COLORS.textMuted} style={{ marginTop: 8, textAlign: "center" }}>
                {selectedTab === "NEW" 
                  ? "Hãy thêm từ vựng mới vào bộ sưu tập của bạn" 
                  : "Bạn đã hoàn thành hết bài ôn tập hôm nay! 🎉"}
              </ThemedText>
            </View>
          )
        }
      />

      {isModalVisible && (
        <WordDetailModal
          visible={isModalVisible}
          word={selectedWord}
          onClose={() => setIsModalVisible(false)}
        />
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  tabsContainer: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
    backgroundColor: COLORS.white,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: COLORS.grayLight,
  },
  activeTab: {
    backgroundColor: COLORS.teal,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  centerContainer: {
    padding: 40,
    alignItems: "center",
  },
  emptyContainer: {
    padding: 60,
    alignItems: "center",
    justifyContent: "center",
  },
});
