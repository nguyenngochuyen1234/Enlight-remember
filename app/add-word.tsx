import { BaseHeader } from "@/components/layout/BaseHeader";
import { ScreenLayout } from "@/components/layout/ScreenLayout";
import { createWord, getWordById, updateWord } from "@/data/sqlite/word.sqlite";
import { fetchWordData } from "@/service/dictionary.api";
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

    } catch (error) {
      Alert.alert("Lỗi", "Không tìm thấy thông tin từ này");
    } finally {
      setIsLoading(false);
    }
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
      }
      router.back();
    } catch (error) {
      console.error("Error saving word:", error);
      Alert.alert("Lỗi", "Không thể lưu từ vựng. Vui lòng thử lại.");
    }
  };

  return (
    <ScreenLayout>
      <BaseHeader title={wordId ? "Chỉnh sửa từ" : "Tạo từ mới"} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <FormSection label="TỪ VỰNG">
          <View style={styles.inputRow}>
            <TextInput
              style={[commonStyles.inputBase, styles.inputFlex]}
              placeholder="Ví dụ: Ephemeral"
              placeholderTextColor={COLORS.gray}
              value={word}
              onChangeText={setWord}
              autoCapitalize="none"
            />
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
            <TextInput
              style={[commonStyles.inputBase, styles.inputFlex]}
              placeholder="/həˈləʊ/"
              placeholderTextColor={COLORS.gray}
              value={ipa}
              onChangeText={setIpa}
              autoCapitalize="none"
            />
            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={handlePlayAudio}
            >
              <MaterialIcons name="volume-up" size={24} color={COLORS.teal} />
            </TouchableOpacity>
          </View>
        </FormSection>

        <FormSection label="ĐỊNH NGHĨA/MÔ TẢ">
          <TextInput
            style={[commonStyles.inputBase, styles.textArea]}
            placeholder="Kéo dài trong một thời gian rất ngắn..."
            placeholderTextColor={COLORS.gray}
            value={definition}
            onChangeText={setDefinition}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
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
          <TextInput
            style={[commonStyles.inputBase, styles.textArea]}
            placeholder="Fame is ephemeral, but art is long..."
            placeholderTextColor={COLORS.gray}
            value={example}
            onChangeText={setExample}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </FormSection>

        <View style={{ height: 40 }} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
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
});