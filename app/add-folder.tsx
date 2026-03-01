import { COLORS } from "@/app/themes/colors";
import { commonStyles } from "@/app/themes/styles";
import { BaseHeader } from "@/components/layout/BaseHeader";
import { ScreenLayout } from "@/components/layout/ScreenLayout";
import { AppButton } from "@/components/ui/AppButton";
import { AppCard } from "@/components/ui/AppCard";
import { ThemedText } from "@/components/ui/ThemedText";
import { useFolders } from "@/hooks/use-folders";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Color options for folder
const FOLDER_COLORS = [
  { id: "1", color: "#FCE7F3" }, // light pink
  { id: "2", color: "#F9A8D4" }, // darker pink
  { id: "3", color: "#E9D5FF" }, // light purple
  { id: "4", color: "#DBEAFE" }, // light blue
  { id: "5", color: "#CCFBF1" }, // light teal/mint
];

// Icon options for folder
const FOLDER_ICONS = [
  { id: "1", name: "school" }, // graduation cap
  { id: "2", name: "public" }, // globe/world
  { id: "3", name: "menu-book" }, // open book
  { id: "4", name: "translate" }, // translation
  { id: "5", name: "lightbulb" }, // lightbulb
  { id: "6", name: "science" }, // beaker/flask
  { id: "7", name: "computer" }, // computer/documents
  { id: "8", name: "psychology" }, // gear/head (using psychology icon)
];

export default function AddFolderScreen() {
  const { folderId } = useLocalSearchParams<{ folderId: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [folderName, setFolderName] = useState("");
  const [selectedColor, setSelectedColor] = useState(FOLDER_COLORS[4].id); // teal selected by default
  const [selectedIcon, setSelectedIcon] = useState(FOLDER_ICONS[1].id); // globe selected by default
  const { folders, addFolder, updateFolder, deleteFolder } = useFolders();

  useEffect(() => {
    if (folderId && folders.length > 0) {
      const folder = folders.find((f) => f.id.toString() === folderId);
      if (folder) {
        setFolderName(folder.name);
        
        // Find color ID
        const colorId = FOLDER_COLORS.find(c => c.color === folder.color)?.id;
        if (colorId) setSelectedColor(colorId);

        // Find icon ID
        const iconId = FOLDER_ICONS.find(i => i.name === folder.icon)?.id;
        if (iconId) setSelectedIcon(iconId);
      }
    }
  }, [folderId, folders]);

  const handleCreate = () => {
    if (!folderName.trim()) {
      return;
    }
    
    const colorObj = FOLDER_COLORS.find(c => c.id === selectedColor);
    const iconObj = FOLDER_ICONS.find(i => i.id === selectedIcon);

    if (folderId) {
      updateFolder(parseInt(folderId, 10), folderName, colorObj?.color || COLORS.teal, iconObj?.name || "folder");
    } else {
      addFolder(folderName, colorObj?.color || COLORS.teal, iconObj?.name || "folder");
    }
    router.replace("/(tabs)"); // Navigate back to home
  };

  const handleDelete = () => {
    if (!folderId) return;
    deleteFolder(parseInt(folderId, 10));
    router.replace("/(tabs)");
  };

  return (
    <ScreenLayout>
      <BaseHeader title={folderId ? "Chỉnh sửa thư mục" : "Tạo thư mục"} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Folder Name Input */}
        <View style={styles.section}>
          <ThemedText type="label" color={COLORS.gray} style={styles.sectionLabel}>
            TÊN THƯ MỤC
          </ThemedText>
          <TextInput
            style={commonStyles.inputBase}
            placeholder="Nhập tên thư mục..."
            placeholderTextColor={COLORS.gray}
            value={folderName}
            onChangeText={setFolderName}
            autoCapitalize="words"
          />
        </View>

        {/* Customization Section */}
        <View style={styles.section}>
          <ThemedText type="label" color={COLORS.gray} style={styles.sectionLabel}>
            TÙY CHỈNH
          </ThemedText>

          {/* Color Selection */}
          <AppCard padding={16} borderRadius={24} style={styles.optionCard}>
            <ThemedText type="body" weight="bold" style={styles.optionLabel}>Chọn màu sắc</ThemedText>
            <View style={styles.colorRow}>
              {FOLDER_COLORS.map((colorOption) => (
                <Pressable
                  key={colorOption.id}
                  style={[
                    styles.colorCircle,
                    {
                      backgroundColor: colorOption.color,
                      borderColor:
                        selectedColor === colorOption.id
                          ? colorOption.color === "#CCFBF1" ? COLORS.teal : colorOption.color
                          : "transparent",
                    },
                    selectedColor === colorOption.id && styles.selectedCircle
                  ]}
                  onPress={() => setSelectedColor(colorOption.id)}
                />
              ))}
            </View>
          </AppCard>

          {/* Icon Selection */}
          <AppCard padding={16} borderRadius={24} style={styles.optionCard}>
            <ThemedText type="body" weight="bold" style={styles.optionLabel}>Chọn biểu tượng</ThemedText>
            <View style={styles.iconGrid}>
              {FOLDER_ICONS.map((iconOption) => (
                <Pressable
                  key={iconOption.id}
                  style={[
                    styles.iconButton,
                    {
                      backgroundColor: selectedIcon === iconOption.id ? COLORS.tealLight : COLORS.grayLight,
                      borderColor: selectedIcon === iconOption.id ? COLORS.teal : 'transparent',
                    }
                  ]}
                  onPress={() => setSelectedIcon(iconOption.id)}
                >
                  <MaterialIcons
                    name={iconOption.name as any}
                    size={28}
                    color={selectedIcon === iconOption.id ? COLORS.teal : COLORS.textMuted}
                  />
                </Pressable>
              ))}
            </View>
          </AppCard>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Create Button */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, flexDirection: 'row', gap: 12 }]}>
        {folderId && (
          <AppButton 
            title="Xóa"
            onPress={handleDelete}
            type="error"
            size="large"
            style={{ flex: 1 }}
            borderRadius={16}
          />
        )}
        <AppButton 
          title={folderId ? "Cập nhật" : "Tạo ngay"}
          onPress={handleCreate}
          disabled={!folderName.trim()}
          type="primary"
          size="large"
          icon={folderId ? "save" : "add"}
          iconPosition="right"
          style={{ flex: 2 }}
          borderRadius={16}
        />
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionLabel: {
    marginBottom: 12,
    letterSpacing: 1,
  },
  optionCard: {
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  optionLabel: {
    marginBottom: 16,
  },
  colorRow: {
    flexDirection: "row",
    gap: 12,
  },
  colorCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
  },
  selectedCircle: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
  },
  iconGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  iconButton: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});

