import { COLORS } from '@/app/themes/colors';
import { AppCard } from '@/components/ui/AppCard';
import { ThemedText } from '@/components/ui/ThemedText';
import { Word } from '@/data/types/word.type';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';

interface Props {
  item: Word;
  isSelecting: boolean;
  isSelected: boolean;
  onToggle: () => void;
  onPlayAudio: () => void;
  onPress: (word: Word) => void;
}

export const VocabCard = ({
  item,
  isSelecting,
  isSelected,
  onToggle,
  onPlayAudio,
  onPress,
}: Props) => {
  const router = useRouter();

  const handleLongPress = () => {
     if (isSelecting) return;
     router.push({
       pathname: '/add-word',
       params: { wordId: item.id.toString(), folderId: item.folder_id?.toString() }
     });
  };

  return (
    <AppCard 
        style={[styles.card, isSelected && isSelecting && styles.cardSelected]} 
        padding={12} 
        borderRadius={20} 
        variant={isSelected && isSelecting ? 'outlined' : 'elevated'}
    >
      <TouchableOpacity 
        style={styles.cardContent} 
        onPress={() => isSelecting ? onToggle() : onPress(item)}
        onLongPress={handleLongPress}
        activeOpacity={0.7}
      >
        {isSelecting && (
          <Pressable
            style={styles.cardCheckWrap}
            onPress={onToggle}
          >
            <MaterialIcons
              name={isSelected ? 'check-box' : 'check-box-outline-blank'}
              size={24}
              color={isSelected ? COLORS.teal : COLORS.gray}
            />
          </Pressable>
        )}

        <View style={styles.thumb}>
          {item.image_uri ? (
            <Image source={{ uri: item.image_uri }} style={styles.image} />
          ) : (
            <MaterialIcons name="image" size={28} color={COLORS.gray} />
          )}
        </View>

        <View style={styles.cardBody}>
          <ThemedText type="body" weight="bold" numberOfLines={1}>
            {item.word}
          </ThemedText>
          <ThemedText type="caption" numberOfLines={1} color={COLORS.gray} style={styles.cardSecondary}>
            {item.definition}
          </ThemedText>
        </View>

        {!isSelecting && (
          <TouchableOpacity style={styles.playBtn} onPress={onPlayAudio}>
            <MaterialIcons name="volume-up" size={24} color={COLORS.teal} />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    backgroundColor: COLORS.white,
  },
  cardSelected: {
    backgroundColor: COLORS.tealLight,
    borderColor: COLORS.teal,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardCheckWrap: {
    marginRight: 12,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: COLORS.grayLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  cardBody: {
    flex: 1,
    marginLeft: 16,
    minWidth: 0,
  },
  cardSecondary: {
    marginTop: 4,
  },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.tealLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
});
