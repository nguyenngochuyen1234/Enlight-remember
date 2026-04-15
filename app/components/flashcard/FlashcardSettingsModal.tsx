import { COLORS } from "@/app/themes/colors";
import { AppButton } from "@/components/ui/AppButton";
import { ThemedText } from "@/components/ui/ThemedText";
import { Word } from "@/data/types/word.type";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import {
    Modal,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
    Switch,
} from "react-native";
import { CardLayout } from "./FlipCard";

interface Props {
  visible: boolean;
  onClose: () => void;
  layout: CardLayout;
  onLayoutChange: (newLayout: CardLayout) => void;
  isAutoPlay: boolean;
  onAutoPlayChange: (value: boolean) => void;
}

const DISPLAY_FIELDS: { key: keyof Word; label: string }[] = [
  { key: "word", label: "Từ vựng" },
  { key: "ipa", label: "Phiên âm" },
  { key: "definition", label: "Định nghĩa" },
  { key: "example", label: "Câu ví dụ" },
  { key: "image_uri", label: "Hình ảnh" },
];

export const FlashcardSettingsModal = ({
  visible,
  onClose,
  layout,
  onLayoutChange,
  isAutoPlay,
  onAutoPlayChange,
}: Props) => {
  const toggleField = (side: "front" | "back", field: keyof Word) => {
    const newSideFields = layout[side].includes(field)
      ? layout[side].filter((f) => f !== field)
      : [...layout[side], field];

    onLayoutChange({
      ...layout,
      [side]: newSideFields,
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.content}>
          <View style={styles.header}>
            <ThemedText type="h3" weight="bold">Tùy chỉnh thẻ</ThemedText>
            <TouchableOpacity onPress={onClose} style={styles.closeIcon}>
              <MaterialIcons name="close" size={24} color={COLORS.dark} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.section}>
              <ThemedText type="label" color={COLORS.gray} style={styles.sectionTitle}>MẶT TRƯỚC (FRONT)</ThemedText>
              <View style={styles.grid}>
                {DISPLAY_FIELDS.map((field) => {
                  const isActive = layout.front.includes(field.key);
                  return (
                    <TouchableOpacity
                      key={field.key}
                      style={[
                        styles.chip,
                        isActive && styles.chipActive,
                      ]}
                      onPress={() => toggleField("front", field.key)}
                    >
                      <ThemedText
                        type="body"
                        weight={isActive ? "bold" : "medium"}
                        color={isActive ? COLORS.white : COLORS.text}
                      >
                        {field.label}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <ThemedText type="label" color={COLORS.gray} style={styles.sectionTitle}>MẶT SAU (BACK)</ThemedText>
              <View style={styles.grid}>
                {DISPLAY_FIELDS.map((field) => {
                  const isActive = layout.back.includes(field.key);
                  return (
                    <TouchableOpacity
                      key={field.key}
                      style={[
                        styles.chip,
                        isActive && styles.chipActive,
                      ]}
                      onPress={() => toggleField("back", field.key)}
                    >
                      <ThemedText
                        type="body"
                        weight={isActive ? "bold" : "medium"}
                        color={isActive ? COLORS.white : COLORS.text}
                      >
                        {field.label}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <ThemedText type="label" color={COLORS.gray} style={styles.sectionTitle}>TÙY CHỈNH KHÁC</ThemedText>
              <View style={styles.settingRow}>
                <ThemedText type="body" weight="medium">Lật thẻ tự động phát âm</ThemedText>
                <Switch 
                  value={isAutoPlay} 
                  onValueChange={onAutoPlayChange} 
                  trackColor={{ false: COLORS.grayLight, true: COLORS.tealLight }}
                  thumbColor={isAutoPlay ? COLORS.teal : COLORS.gray}
                />
              </View>
            </View>
          </ScrollView>

          <AppButton 
            title="Hoàn tất" 
            onPress={onClose} 
            type="primary" 
            size="large"
            style={styles.saveBtn}
            borderRadius={16}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  content: {
    backgroundColor: COLORS.white,
    borderRadius: 32,
    width: "100%",
    maxHeight: "80%",
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  closeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.grayLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
    letterSpacing: 1,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: COLORS.grayLight,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipActive: {
    backgroundColor: COLORS.teal,
    borderColor: COLORS.teal,
  },
  saveBtn: {
    marginTop: 16,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
});
