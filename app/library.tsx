import { BaseHeader } from "@/components/layout/BaseHeader";
import { ScreenLayout } from "@/components/layout/ScreenLayout";
import { ThemedText } from "@/components/ui/ThemedText";
import { useFolders } from "@/hooks/use-folders";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { FolderCard } from "./components/folder/FolderCard";
import { COLORS } from "./themes/colors";
import { commonStyles } from "./themes/styles";

export default function LibraryScreen() {
  const router = useRouter();
  const { folders, loading } = useFolders();
  const [search, setSearch] = useState("");

  const filtered = search.trim()
    ? folders.filter((f) =>
        f.name.toLowerCase().includes(search.toLowerCase()),
      )
    : folders;

  return (
    <ScreenLayout>
      <BaseHeader title="Thư viện bộ thẻ" />
      {/* Header */}
      

      {/* Search */}
      <View style={styles.searchWrap}>
        <MaterialIcons name="search" size={22} color={COLORS.gray} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm bộ thẻ..."
          placeholderTextColor={COLORS.gray}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        renderItem={({ item }) => (
          <FolderCard
            id={Number(item.id)}
            name={item.name}
            color={item.color}
            icon={item.icon}
            wordCount={item.wordCount}
          />
        )}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="folder-open" size={64} color={COLORS.border} />
              <ThemedText type="body" color={COLORS.textMuted} style={styles.emptyText}>
                {search ? "Không tìm thấy kết quả" : "Bạn chưa có bộ thẻ nào"}
              </ThemedText>
            </View>
          ) : null
        }
      />

    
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
 
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.grayLight,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
    padding: 0,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 100,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 100,
  },
  emptyText: {
    marginTop: 16,
  },
  
});

