import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import React from 'react';
import {
    Image,
    Modal,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';

import { COLORS } from '@/app/themes/colors';
import { AppButton } from '@/components/ui/AppButton';
import { ThemedText } from '@/components/ui/ThemedText';
import { Word } from '@/data/types/word.type';
import { useRouter } from 'expo-router';

interface Props {
  visible: boolean;
  word: Word | null;
  onClose: () => void;
}

export const WordDetailModal = ({ visible, word, onClose }: Props) => {
  const router = useRouter();

  const handlePlayAudio = async () => {
    if (!word) return;

    if (word.audio_uri) {
      try {
        const { sound } = await Audio.Sound.createAsync({
          uri: word.audio_uri,
        });
        await sound.playAsync();
      } catch {
        Speech.speak(word.word || word.ipa || '', { language: 'en' });
      }
    } else {
      Speech.speak(word.word || word.ipa || '', { language: 'en' });
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.content}>
          <View style={styles.header}>
            <ThemedText type="h3" weight="bold">Chi tiết từ vựng</ThemedText>
            <TouchableOpacity onPress={onClose} style={styles.closeIcon}>
              <MaterialIcons name="close" size={24} color={COLORS.dark} />
            </TouchableOpacity>
          </View>

          {word && (
            <View>
              {word.image_uri && (
                <Image
                  source={{ uri: word.image_uri }}
                  style={styles.image}
                />
              )}

              <View style={styles.wordRow}>
                <ThemedText type="h1" weight="extraBold" style={styles.wordText}>{word.word}</ThemedText>
                <TouchableOpacity
                  style={styles.playBtn}
                  onPress={handlePlayAudio}
                >
                  <MaterialIcons
                    name="volume-up"
                    size={24}
                    color={COLORS.teal}
                  />
                </TouchableOpacity>
              </View>

              {word.ipa && <ThemedText weight="semibold" color={COLORS.teal} style={styles.ipa}>{word.ipa}</ThemedText>}

              <View style={styles.section}>
                <ThemedText type="label" color={COLORS.gray} style={styles.label}>ĐỊNH NGHĨA</ThemedText>
                <ThemedText type="body">{word.definition}</ThemedText>
              </View>

              {word.example && (
                <View style={styles.section}>
                  <ThemedText type="label" color={COLORS.gray} style={styles.label}>VÍ DỤ</ThemedText>
                  <ThemedText type="body" style={styles.exampleText}>{word.example}</ThemedText>
                </View>
              )}
            </View>
          )}

          <View style={styles.footerRow}>
            <AppButton 
              title="Chỉnh sửa" 
              onPress={() => {
                if (!word) return;
                onClose();
                router.push({
                  pathname: '/add-word',
                  params: { wordId: word.id.toString(), folderId: word.folder_id?.toString() }
                });
              }} 
              type="outline" 
              size="large" 
              style={{ flex: 1 }}
              icon="edit"
            />
            <AppButton 
              title="Đóng" 
              onPress={onClose} 
              type="primary" 
              size="large" 
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  closeIcon: {
    padding: 4,
    backgroundColor: COLORS.grayLight,
    borderRadius: 20,
  },
  image: {
    width: '100%',
    height: 220,
    borderRadius: 24,
    marginBottom: 24,
  },
  wordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  wordText: {
    flex: 1,
  },
  playBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.tealLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ipa: {
    fontSize: 20,
    marginBottom: 24,
  },
  section: {
    marginBottom: 20,
    backgroundColor: COLORS.grayLight + '4D',
    padding: 16,
    borderRadius: 16,
  },
  label: {
    marginBottom: 8,
    letterSpacing: 1,
  },
  exampleText: {
    fontStyle: 'italic',
    color: COLORS.textMuted,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
});

