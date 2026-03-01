import { COLORS } from "@/app/themes/colors";
import { ThemedText } from "@/components/ui/ThemedText";
import { Word } from "@/data/types/word.type";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import {
    Animated,
    Dimensions,
    Image,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";

const { width } = Dimensions.get("window");

export interface CardLayout {
  front: (keyof Word)[];
  back: (keyof Word)[];
}

interface FlipCardProps {
  card: Word;
  isFlipped: boolean;
  onFlip: () => void;
  onPlay?: () => void;
  layout?: CardLayout;
}

export const FlipCard = ({ 
  card, 
  isFlipped, 
  onFlip, 
  onPlay,
  layout = {
    front: ["word", "ipa"],
    back: ["definition", "example", "image_uri"]
  } 
}: FlipCardProps) => {
  const flipAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(flipAnimation, {
      toValue: isFlipped ? 1 : 0,
      friction: 8,
      tension: 10,
      useNativeDriver: true,
    }).start();
  }, [isFlipped]);

  const frontInterpolate = flipAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  const backInterpolate = flipAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ["180deg", "360deg"],
  });

  const renderField = (field: keyof Word, isBack: boolean) => {
    const value = card[field];
    if (!value) return null;

    switch (field) {
      case "word":
        return <ThemedText key={field} type="h1" weight="extraBold" align="center" style={styles.mainWord}>{card.word}</ThemedText>;
      case "ipa":
        return <ThemedText key={field} weight="medium" color={COLORS.teal} style={styles.pronunciation}>{card.ipa}</ThemedText>;
      case "definition":
        return (
          <View key={field} style={styles.fieldSection}>
            <ThemedText type="label" color={COLORS.teal} style={styles.label}>Định nghĩa</ThemedText>
            <ThemedText type="h3" weight="semibold">{card.definition}</ThemedText>
          </View>
        );
      case "example":
        return (
          <View key={field} style={styles.exampleBox}>
            <ThemedText type="label" color={COLORS.teal} style={styles.label}>Ví dụ</ThemedText>
            <ThemedText color={COLORS.gray} style={styles.example}>"{card.example}"</ThemedText>
          </View>
        );
      case "image_uri":
        return (
          <Image 
            key={field}
            source={{ uri: card.image_uri }} 
            style={isBack ? styles.backImage : styles.frontImage} 
          />
        );
      default:
        return null;
    }
  };

  return (
    <TouchableOpacity 
      activeOpacity={1} 
      onPress={onFlip} 
      style={styles.flipCardContainer}
    >
      {/* FRONT CARD */}
      <Animated.View 
        style={[
          styles.card, 
          styles.cardFront, 
          { transform: [{ rotateY: frontInterpolate }] }
        ]}
      >
        <View style={styles.topBar}>
          <View style={styles.wordTypeTag}>
            <ThemedText type="label" color={COLORS.teal} style={styles.wordTypeText}>TỪ VỰNG</ThemedText>
          </View>
          <TouchableOpacity 
            onPress={(e) => {
              e.stopPropagation();
              onPlay?.();
            }}
            style={styles.volumeBtn}
          >
            <MaterialIcons name="volume-up" size={24} color={COLORS.teal} />
          </TouchableOpacity>
        </View>

        <View style={styles.cardMainContent}>
          {layout.front.map(field => renderField(field, false))}
        </View>
        <ThemedText type="caption" color={COLORS.gray} align="center" style={styles.hintText}>Chạm để lật thẻ</ThemedText>
      </Animated.View>

      {/* BACK CARD */}
      <Animated.View 
        style={[
          styles.card, 
          styles.cardBack, 
          { transform: [{ rotateY: backInterpolate }] }
        ]}
      >
        <View style={styles.backContent}>
          {layout.back.map(field => renderField(field, true))}
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  flipCardContainer: {
    width: width - 40,
    height: 400,
    marginBottom: 30,
  },
  card: {
    width: "100%",
    height: "100%",
    backgroundColor: COLORS.white,
    borderRadius: 32,
    padding: 24,
    backfaceVisibility: "hidden",
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardFront: {
    zIndex: 2,
  },
  cardBack: {
    position: "absolute",
    top: 0,
    zIndex: 1,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  wordTypeTag: {
    backgroundColor: COLORS.tealLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  wordTypeText: {
    letterSpacing: 1,
  },
  cardMainContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  mainWord: {
    fontSize: 48,
  },
  pronunciation: {
    fontSize: 20,
    marginTop: 8,
  },
  hintText: {
    fontStyle: "italic",
    letterSpacing: 0.5,
  },
  backContent: {
    flex: 1,
    justifyContent: "center",
  },
  label: {
    marginBottom: 8,
    letterSpacing: 1,
  },
  exampleBox: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.grayLight,
    marginTop: 8,
  },
  example: {
    fontSize: 16,
    fontStyle: "italic",
    lineHeight: 24,
  },
  fieldSection: {
    marginBottom: 20,
  },
  frontImage: {
    width: "100%",
    height: 180,
    borderRadius: 24,
    marginTop: 16,
    resizeMode: "cover",
  },
  backImage: {
    width: "100%",
    height: 140,
    borderRadius: 16,
    marginTop: 12,
    resizeMode: "cover",
  },
  volumeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.tealLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});