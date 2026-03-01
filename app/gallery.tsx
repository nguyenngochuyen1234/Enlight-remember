import { BaseHeader } from '@/components/layout/BaseHeader';
import { ScreenLayout } from '@/components/layout/ScreenLayout';
import { AppButton } from '@/components/ui/AppButton';
import { ThemedText } from '@/components/ui/ThemedText';
import { Word } from '@/data/types/word.type';
import { useWords } from '@/hooks/use-words';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Audio } from "expo-av";
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Speech from "expo-speech";
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    StyleSheet,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { VocabCard } from './components/gallery/GalleryVocabCard';
import { WordDetailModal } from './components/gallery/WordDetailModal';
import { COLORS } from './themes/colors';
import { commonStyles } from './themes/styles';

export default function GalleryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { folderId, title } = useLocalSearchParams<{ folderId: string; title: string }>();
  
  const { words, loading, deleteWords } = useWords(folderId ? parseInt(folderId, 10) : undefined);
  
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const total = words.length;
  const selectedCount = selectedIds.size;
  const allSelected = total > 0 && selectedCount === total;

  const toggleSelectAll = useCallback(() => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(words.map((v) => v.id.toString())));
    }
  }, [allSelected, words]);

  const toggleItem = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const deleteSelected = useCallback(async () => {
    const idsToDelete = Array.from(selectedIds).map(id => parseInt(id, 10));
    await deleteWords(idsToDelete);
    setSelectedIds(new Set());
    setIsSelecting(false);
  }, [selectedIds, deleteWords]);

  const filteredVocab = search.trim()
    ? words.filter(
        (v) =>
          v.word.toLowerCase().includes(search.toLowerCase()) ||
          v.definition.toLowerCase().includes(search.toLowerCase())
      )
    : words;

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
        isSelecting={isSelecting}
        isSelected={selectedIds.has(item.id.toString())}
        onToggle={() => toggleItem(item.id.toString())}
        onPlayAudio={() => handlePlayAudio(item)}
      />
    ),
    [isSelecting, selectedIds, toggleItem]
  );

  return (
    <ScreenLayout>
        <BaseHeader 
          title={title || "Bộ sưu tập"} 
          rightIcon={isSelecting ? "close" : "checkmark-done" } 
          onRightPress={() => setIsSelecting(!isSelecting)} 
        />
     
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.teal} />
        </View>
      ) : (
        <FlatList
          data={filteredVocab}
          renderItem={renderCard}
          keyExtractor={(item) => item.id.toString()}
          ListHeaderComponent={
            filteredVocab.length > 0 ? (
              <View style={styles.listHeader}>
                <AppButton
                  title="Học từ mới"
                  onPress={() => router.push({ pathname: '/study', params: { folderId } })}
                  type="primary"
                  icon="play-circle-outline"
                  style={[styles.flashcardBtn, { marginBottom: 12 }]}
                />
                <AppButton
                  title="Kiểm tra Flashcard"
                  onPress={() => router.push({ pathname: '/flashcard', params: { folderId } })}
                  type="outline"
                  icon="school"
                  style={styles.flashcardBtn}
                />
              </View>
            ) : null
          }
          contentContainerStyle={[
            styles.list,
            { paddingBottom: isSelecting ? 120 : 100 }
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialIcons name="find-in-page" size={64} color={COLORS.border} />
              <ThemedText type="h3" color={COLORS.gray} style={styles.emptyText}>
                {search ? "Không tìm thấy từ này" : "Chưa có từ vựng nào"}
              </ThemedText>
              {!search && (
                 <AppButton 
                    title="Thêm từ đầu tiên"
                    onPress={() => router.push({ pathname: '/add-word', params: { folderId } })}
                    type="outline"
                    style={{ marginTop: 20 }}
                 />
              )}
            </View>
          }
        />
      )}

      {isSelecting && selectedCount > 0 && (
        <View style={[styles.bulkActions, { paddingBottom: insets.bottom + 16 }]}>
          <AppButton 
            title={`Học ${selectedCount} từ này`}
            onPress={() => router.push({ pathname: '/flashcard', params: { ids: Array.from(selectedIds).join(',') } })}
            type="primary"
            style={{ flex: 2 }}
            icon="school"
          />
          <AppButton 
            onPress={deleteSelected}
            type="error"
            icon="delete"
            style={{ flex: 1 }} title={''}          />
        </View>
      )}

      {isModalVisible && (
        <WordDetailModal
          visible={isModalVisible}
          word={selectedWord}
          onClose={() => setIsModalVisible(false)}
        />
      )}
      
      <Pressable
        style={commonStyles.fab}
        onPress={() => router.push({ pathname: '/add-word', params: { folderId } })}
      >
        <MaterialIcons name="add" size={32} color={COLORS.white} />
      </Pressable>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  headerTitleWrap: {
    flex: 1,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.grayLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchRow: {
    flexDirection: 'row',
    gap: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.grayLight,
    borderRadius: 16,
    paddingHorizontal: 12,
    height: 48,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
  },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 48,
  },
  selectAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    marginTop: 16,
  },
  bulkActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
  },
  listHeader: {
    marginBottom: 16,
  },
  flashcardBtn: {
    borderRadius: 16,
  },
});
