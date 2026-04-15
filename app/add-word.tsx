import { BaseHeader } from "@/components/layout/BaseHeader";
import { ScreenLayout } from "@/components/layout/ScreenLayout";
import { createWord, deleteWord, getWordById, updateWord } from "@/data/sqlite/word.sqlite";
import { fetchWordData } from "@/service/dictionary.api";
import { generateAIWordData } from "@/service/gemini.service";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Audio } from "expo-av";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Speech from "expo-speech";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLORS } from "@/app/themes/colors";
import { commonStyles } from "@/app/themes/styles";
import { AppButton } from "@/components/ui/AppButton";
import { AppCard } from "@/components/ui/AppCard";
import { ThemedText } from "@/components/ui/ThemedText";
import { ReactNode } from "react";

interface SectionProps {
  label: string;
  children: ReactNode;
}

const FormSection = ({ label, children }: SectionProps) => (
  <View style={styles.section}>
    <ThemedText type="label" color={COLORS.gray} style={styles.sectionLabel}>
      {label}
    </ThemedText>
    {children}
  </View>
);

export default function AddWordScreen() {
  const { folderId, wordId } = useLocalSearchParams<{ folderId: string; wordId: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [word, setWord] = useState("");
  const [definition, setDefinition] = useState("");
  const [ipa, setIpa] = useState("");
  const [example, setExample] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [hasAudio, setHasAudio] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userType, setUserType] = useState<"Free" | "Pro">("Free");

  useEffect(() => {
    if (wordId) {
      loadWordData(parseInt(wordId, 10));
    }
  }, [wordId]);

  const loadWordData = async (id: number) => {
    try {
      const data = await getWordById(id);
      if (data) {
        setWord(data.word);
        setDefinition(data.definition);
        setIpa(data.ipa || "");
        setExample(data.example || "");
        setSelectedImage(data.image_uri || null);
        setAudioUrl(data.audio_uri || null);
        setHasAudio(!!data.audio_uri);
      }
    } catch (error) {
      console.error("Error loading word:", error);
      Alert.alert("Lỗi", "Không thể tải thông tin từ vựng");
    }
  };

  const handleSelectImage = async () => {
    const options: any[] = [
      {
        text: "Máy ảnh",
        onPress: async () => {
          const { status } = await ImagePicker.requestCameraPermissionsAsync();
          if (status !== 'granted') {
            Alert.alert("Lỗi", "Cần quyền truy cập máy ảnh");
            return;
          }
          const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });
          if (!result.canceled) {
            setSelectedImage(result.assets[0].uri);
          }
        }
      },
      {
        text: "Thư viện",
        onPress: async () => {
          const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (status !== 'granted') {
            Alert.alert("Lỗi", "Cần quyền truy cập thư viện ảnh");
            return;
          }
          const result = await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });
          if (!result.canceled) {
            setSelectedImage(result.assets[0].uri);
          }
        }
      }
    ];

    if (selectedImage) {
      options.push({
        text: "Xóa ảnh",
        onPress: () => setSelectedImage(null),
        style: "destructive"
      });
    }

    options.push({
      text: "Hủy",
      style: "cancel"
    });

    Alert.alert("Chọn ảnh", "Chọn nguồn ảnh", options);
  };

  const handlePlayAudio = async () => {
    if (audioUrl) {
      try {
        const { sound } = await Audio.Sound.createAsync({ uri: audioUrl });
        await sound.playAsync();
      } catch (e) {
        Speech.speak(word || ipa, { language: 'en' });
      }
    } else {
       Speech.speak(word || ipa, { language: 'en' });
    }
  };

  const startRecording = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Lỗi", "Cần quyền truy cập micro");
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
    } catch (err) {
      console.error('Failed to start recording', err);
      Alert.alert("Lỗi", "Không thể bắt đầu ghi âm");
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    try {
      setRecording(null);
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setAudioUrl(uri);
      setHasAudio(true);
    } catch (err) {
      console.error('Failed to stop recording', err);
    }
  };

  const handleRecordAudio = () => {
    if (recording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleAutoFill = async () => {
    if (!word.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập từ vựng trước");
      return;
    }

    setIsLoading(true);
    try {
      if (userType === "Pro") {
         const data = await generateAIWordData(word.trim());
         setDefinition(data.definition);
         setIpa(data.ipa);
         setExample(data.example);
         // AI service doesn't provide audio, so we reset audio state or keep it
         setAudioUrl(null);
         setHasAudio(false);
      } else {
        const data = await fetchWordData(word.trim());
        setDefinition(data.definition);
        setIpa(data.ipa ? `/${data.ipa.replace(/\//g, "")}/` : "");
        setExample(data.example);
        
        if (data.audioUrl) {
           setAudioUrl(data.audioUrl);
           setHasAudio(true);
        } else {
          setAudioUrl(null);
          setHasAudio(true); 
        }
      }
    } catch (error: any) {
      console.error("Auto Fill Error:", error);
      if (error?.message?.includes("429") || error?.message?.includes("quota")) {
        Alert.alert("Hết lượt AI", "Bạn đã hết lượt sử dụng AI hôm nay. Vui lòng chuyển sang chế độ 'Free' hoặc thử lại sau.");
      } else if (error?.message?.includes("404") || error?.message?.includes("not found")) {
        Alert.alert("Lỗi AI", "Model AI hiện tại không khả dụng. Vui lòng kiểm tra lại API Key hoặc cấu hình.");
      } else {
        Alert.alert("Lỗi", "Không tìm thấy thông tin từ này");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = async () => {
    setWord("");
    setDefinition("");
    setIpa("");
    setExample("");
    setSelectedImage(null);
    setAudioUrl(null);
    setHasAudio(false);
    if (recording) {
      try {
        setRecording(null);
        await recording.stopAndUnloadAsync();
      } catch (err) {
        console.error("Failed to stop recording on reset", err);
      }
    }
  };

  const handleReset = () => {
    Alert.alert(
      "Làm mới",
      "Bạn có chắc chắn muốn xóa toàn bộ thông tin đã nhập?",
      [
        { text: "Hủy", style: "cancel" },
        { 
          text: "Đồng ý", 
          style: "destructive", 
          onPress: resetForm
        }
      ]
    );
  };

  const handleDelete = async () => {
    if (!wordId) return;
    
    Alert.alert(
      "Xóa từ",
      "Bạn có chắc chắn muốn xóa từ vựng này?",
      [
        { text: "Hủy", style: "cancel" },
        { 
          text: "Xóa", 
          onPress: async () => {
             try {
               await deleteWord(parseInt(wordId, 10));
               router.back();
             } catch (error) {
               console.error("Error deleting word:", error);
               Alert.alert("Lỗi", "Không thể xóa từ vựng. Vui lòng thử lại.");
             }
          }, 
          style: "destructive" 
        }
      ]
    );
  };

  const handleSave = async () => {
    if (!word.trim() || !definition.trim()) {
      return;
    }
    
    try {
      if (wordId) {
        await updateWord(parseInt(wordId, 10), {
          word: word.trim(),
          definition: definition.trim(),
          ipa: ipa.trim(),
          example: example.trim(),
          image_uri: selectedImage || undefined,
          audio_uri: audioUrl || undefined,
        });
        router.back();
      } else {
        await createWord({
          word: word.trim(),
          definition: definition.trim(),
          ipa: ipa.trim(),
          example: example.trim(),
          image_uri: selectedImage || undefined,
          audio_uri: audioUrl || undefined,
          folder_id: folderId || undefined,
          status: 0,
        });
        Alert.alert("Thành công", "Đã thêm từ vựng mới", [
          { text: "Tiếp tục", onPress: resetForm }
        ]);
      }
    } catch (error) {
      console.error("Error saving word:", error);
      Alert.alert("Lỗi", "Không thể lưu từ vựng. Vui lòng thử lại.");
    }
  };

  return (
    <ScreenLayout>

      <BaseHeader 
        title={wordId ? "Chỉnh sửa từ" : "Tạo từ mới"} 
        rightIcon="refresh"
        onRightPress={handleReset}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <FormSection label="TỪ VỰNG">
          <View style={styles.userTypeContainer}>
            <TouchableOpacity 
              style={[styles.userTypeBtn, userType === "Free" && styles.userTypeBtnActive]}
              onPress={() => setUserType("Free")}
            >
              <ThemedText style={[styles.userTypeText, userType === "Free" && styles.userTypeTextActive]}>
                Free
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.userTypeBtn, userType === "Pro" && styles.userTypeBtnActive]}
              onPress={() => setUserType("Pro")}
            >
              <ThemedText style={[styles.userTypeText, userType === "Pro" && styles.userTypeTextActive]}>
                Pro ✨
              </ThemedText>
            </TouchableOpacity>
          </View>
          <View style={styles.inputRow}>
            <View style={[styles.inputFlex, { position: 'relative', justifyContent: 'center' }]}>
              <TextInput
                style={[commonStyles.inputBase, { paddingRight: 40 }]}
                placeholder="Ví dụ: Ephemeral"
                placeholderTextColor={COLORS.gray}
                value={word}
                onChangeText={setWord}
                autoCapitalize="none"
              />
              {word?.length > 0 && (
                <TouchableOpacity
                  style={{ position: 'absolute', right: 12 }}
                  onPress={() => setWord('')}
                >
                  <MaterialIcons name="close" size={20} color={COLORS.gray} />
                </TouchableOpacity>
              )}
            </View>
            <AppButton 
              title="Tự động"
              onPress={handleAutoFill}
              loading={isLoading}
              size="small"
              style={styles.autoBtn}
            />
          </View>
        </FormSection>

        <FormSection label="PHIÊN ÂM">
          <View style={styles.inputRow}>
            <View style={[styles.inputFlex, { position: 'relative', justifyContent: 'center' }]}>
              <TextInput
                style={[commonStyles.inputBase, { paddingRight: 40 }]}
                placeholder="/həˈləʊ/"
                placeholderTextColor={COLORS.gray}
                value={ipa}
                onChangeText={setIpa}
                autoCapitalize="none"
              />
              {ipa?.length > 0 && (
                <TouchableOpacity
                  style={{ position: 'absolute', right: 12 }}
                  onPress={() => setIpa('')}
                >
                  <MaterialIcons name="close" size={20} color={COLORS.gray} />
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={handlePlayAudio}
            >
              <MaterialIcons name="volume-up" size={24} color={COLORS.teal} />
            </TouchableOpacity>
          </View>
        </FormSection>

        <FormSection label="ĐỊNH NGHĨA/MÔ TẢ">
          <View style={{ position: 'relative' }}>
            <TextInput
              style={[commonStyles.inputBase, styles.textArea, { paddingRight: 40 }]}
              placeholder="Kéo dài trong một thời gian rất ngắn..."
              placeholderTextColor={COLORS.gray}
              value={definition}
              onChangeText={setDefinition}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            {definition?.length > 0 && (
              <TouchableOpacity
                style={{ position: 'absolute', right: 12, top: 14 }}
                onPress={() => setDefinition('')}
              >
                <MaterialIcons name="close" size={20} color={COLORS.gray} />
              </TouchableOpacity>
            )}
          </View>
        </FormSection>

        <FormSection label="HỖ TRỢ GHI NHỚ">
          <View style={styles.memoryCards}>
            <AppCard style={styles.memoryCard} padding={16} borderRadius={20} variant="outlined">
                {selectedImage ? (
                  <Image source={{ uri: selectedImage }} style={styles.memoryImage} />
                ) : (
                  <>
                    <View style={styles.memoryIconWrap}>
                      <MaterialIcons name="photo-library" size={32} color={COLORS.teal} />
                    </View>
                    <ThemedText type="body" weight="semibold">Thêm ảnh</ThemedText>
                    <ThemedText type="caption" align="center" style={styles.memorySubtitle}>
                      Gợi nhớ bằng hình ảnh
                    </ThemedText>
                  </>
                )}
                <AppButton 
                  title={selectedImage ? "Đổi ảnh" : "Chọn ảnh"}
                  onPress={handleSelectImage}
                  type="outline"
                  size="small"
                  style={{ marginTop: 'auto', width: '100%' }}
                />
            </AppCard>

            <AppCard style={styles.memoryCard} padding={16} borderRadius={20} variant="outlined">
                <View style={[styles.memoryIconWrap, recording && { backgroundColor: COLORS.errorLight }]}>
                  <MaterialIcons 
                    name={recording ? "stop-circle" : (hasAudio ? "volume-up" : "mic")} 
                    size={32} 
                    color={recording ? COLORS.error : COLORS.teal} 
                  />
                </View>
                <ThemedText type="body" weight="semibold">Âm thanh</ThemedText>
                <ThemedText type="caption" align="center" style={styles.memorySubtitle}>
                  {recording ? "Đang ghi âm..." : (hasAudio ? "Đã có âm thanh" : "Phát âm từ vựng")}
                </ThemedText>
                
                <View style={styles.audioButtonGroup}>
                  <AppButton 
                    title={recording ? "Dừng" : (hasAudio ? "Ghi lại" : "Ghi âm")}
                    onPress={handleRecordAudio}
                    type={recording ? "error" : "outline"}
                    size="small"
                    style={{ flex: 1 }}
                  />
                  {hasAudio && !recording && (
                    <AppButton 
                      title="Nghe"
                      onPress={handlePlayAudio}
                      type="primary"
                      size="small"
                      style={{ flex: 1 }}
                    />
                  )}
                </View>
            </AppCard>
          </View>
        </FormSection>

        <FormSection label="CÂU VÍ DỤ">
          <View style={{ position: 'relative' }}>
            <TextInput
              style={[commonStyles.inputBase, styles.textArea, { paddingRight: 40 }]}
              placeholder="Fame is ephemeral, but art is long..."
              placeholderTextColor={COLORS.gray}
              value={example}
              onChangeText={setExample}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
            {example?.length > 0 && (
              <TouchableOpacity
                style={{ position: 'absolute', right: 12, top: 14 }}
                onPress={() => setExample('')}
              >
                <MaterialIcons name="close" size={20} color={COLORS.gray} />
              </TouchableOpacity>
            )}
          </View>
        </FormSection>

        <View style={{ height: 40 }} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: 16 }]}>
        {wordId && (
          <AppButton 
            title="Xóa từ vựng"
            onPress={handleDelete}
            type="outline" // Use outline or custom color as error might look too aggressive
            style={{ marginBottom: 12, borderColor: COLORS.error }}
            textStyle={{ color: COLORS.error }}
            size="large"
            borderRadius={16}
          />
        )}
        <AppButton 
          title={wordId ? "Cập nhật" : "Lưu từ vựng"}
          onPress={handleSave}
          disabled={!word.trim() || !definition.trim()}
          size="large"
          type="primary"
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
    marginBottom: 24,
  },
  sectionLabel: {
    marginBottom: 10,
    letterSpacing: 1,
  },
  textArea: {
    minHeight: 100,
  },
  inputRow: {
    flexDirection: "row",
    gap: 12,
  },
  inputFlex: {
    flex: 1,
  },
  autoBtn: {
    height: 50,
  },
  actionBtn: {
    width: 50,
    height: 50,
    backgroundColor: COLORS.tealLight,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.teal,
  },
  memoryCards: {
    flexDirection: "row",
    gap: 12,
  },
  memoryCard: {
    flex: 1,
    alignItems: "center",
    minHeight: 200,
  },
  memoryIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.tealLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  memoryImage: {
    width: "100%",
    height: 80,
    borderRadius: 12,
    marginBottom: 12,
    resizeMode: "cover",
  },
  memorySubtitle: {
    marginBottom: 12,
  },
  audioButtonGroup: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 'auto',
    width: '100%',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  userTypeContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.grayLight,
    borderRadius: 10,
    padding: 3,
    marginBottom: 10,
    alignSelf: 'flex-end',
  },
  userTypeBtn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },
  userTypeBtnActive: {
    backgroundColor: COLORS.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  userTypeText: {
    fontSize: 13,
    color: COLORS.gray,
  },
  userTypeTextActive: {
    color: COLORS.teal,
    fontWeight: '700',
  },
});