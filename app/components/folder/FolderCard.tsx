import { COLORS } from "@/app/themes/colors";
import { AppCard } from "@/components/ui/AppCard";
import { ThemedText } from "@/components/ui/ThemedText";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";

type FolderCardProps = {
  id: number;
  name: string;
  color?: string;
  icon?: string;
};

export function FolderCard({ id, name, color, icon }: FolderCardProps) {
  // Detect color
  const isHex = color?.startsWith("#");
  const folderColor = isHex ? color : COLORS.teal;
  const folderBg = isHex ? color + "1A" : COLORS.tealLight;

  // Icons mapping
  const iconMap: Record<string, string> = {
    "1": "school",
    "2": "public",
    "3": "menu-book",
    "4": "translate",
    "5": "lightbulb",
    "6": "science",
    "7": "computer",
    "8": "psychology",
  };

  const iconName = (iconMap[icon ?? ""] || icon || "folder") as any;

  const goToGallery = () => {
    router.push({
      pathname: "/gallery",
      params: { folderId: id, title: name },
    });
  };

  const handleEdit = () => {
    router.push({
      pathname: "/add-folder",
      params: { folderId: id },
    });
  };

  return (
    <Pressable onPress={goToGallery} onLongPress={handleEdit}>
      <AppCard style={styles.card} padding={16} borderRadius={30}>
        <View style={[styles.iconContainer, { backgroundColor: folderBg }]}>
          <MaterialIcons name={iconName} size={28} color={folderColor} />
        </View>

        <View style={styles.content}>
          <ThemedText type="h3" weight="bold">{name}</ThemedText>
          <ThemedText type="caption" style={styles.subtitle}>80/100 từ • Đã thuộc 80%</ThemedText>
          
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: '80%', backgroundColor: folderColor }]} />
          </View>
        </View>

        <Pressable style={styles.playBtn} onPress={goToGallery}>
          <MaterialIcons name="play-arrow" size={24} color={COLORS.textMuted} />
        </Pressable>
      </AppCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    marginBottom: 16,
    alignItems: 'center',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 8,
  },
  progressTrack: {
    height: 6,
    backgroundColor: COLORS.grayLight,
    borderRadius: 3,
    width: '100%',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  playBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.grayLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  }
});

