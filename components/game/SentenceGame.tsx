import { COLORS } from '@/app/themes/colors';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { ThemedText } from '@/components/ui/ThemedText';
import { Word } from '@/data/types/word.type';
import { evaluateSentence } from '@/service/gemini.service';
import { MaterialIcons } from '@expo/vector-icons';
import confetti from 'canvas-confetti';
import React, { useState } from 'react';
import {
    Dimensions,
    Image,
    Platform,
    ScrollView,
    StyleSheet,
    TextInput,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface SentenceGameProps {
  word: Word;
  onFinish?: (isCorrect: boolean) => void;
  onClose?: () => void;
}

export const SentenceGame: React.FC<SentenceGameProps> = ({ word, onFinish, onClose }) => {
  const insets = useSafeAreaInsets();
  const [userSentence, setUserSentence] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ score: number; feedback: string; isPassed: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!userSentence.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const evaluation = await evaluateSentence(word.word, userSentence);
      setResult(evaluation);
      
      if (evaluation.isPassed && Platform.OS === 'web') {
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
      }
    } catch (err: any) {
      setError(err.message || "Có lỗi xảy ra khi chấm điểm.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = () => {
    if (onFinish && result) {
      onFinish(result.isPassed);
    }
  };

  const handleRetry = () => {
    setResult(null);
    setUserSentence('');
    setError(null);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.questionSection}>
          <ThemedText type="label" color={COLORS.teal} style={styles.questionLabel}>
            ĐẶT CÂU VỚI TỪ VỰNG
          </ThemedText>
          <ThemedText type="h1" weight="extraBold" align="center" style={styles.wordTitle}>
            {word.word}
          </ThemedText>
          <ThemedText type="body" color={COLORS.gray} align="center" style={styles.definitionText}>
            ({word.definition})
          </ThemedText>
          
          {word.image_uri && (
            <Image 
              source={{ uri: word.image_uri }} 
              style={styles.wordImage}
              resizeMode="cover"
            />
          )}
        </View>

        {!result ? (
          <View style={styles.inputSection}>
            <TextInput
              style={styles.textInput}
              multiline
              numberOfLines={4}
              placeholder={`Viết một câu có chứa từ "${word.word}"...`}
              value={userSentence}
              onChangeText={setUserSentence}
              placeholderTextColor={COLORS.gray}
              editable={!isLoading}
            />

            {error && (
              <ThemedText color={COLORS.error} style={styles.errorText}>
                {error}
              </ThemedText>
            )}

            <AppButton
              title={isLoading ? "Đang chấm điểm..." : "Gửi câu trả lời"}
              onPress={handleSubmit}
              disabled={isLoading || !userSentence.trim()}
              loading={isLoading}
              style={styles.submitBtn}
            />
          </View>
        ) : (
          <View style={styles.resultSection}>
            <AppCard borderRadius={24} padding={20} style={styles.resultCard}>
               <View style={styles.scoreCircle}>
                  <ThemedText style={[styles.scoreText, { color: result.isPassed ? COLORS.success : COLORS.error }]}>
                    {result.score}%
                  </ThemedText>
                  <ThemedText type="caption" color={COLORS.gray}>Điểm số</ThemedText>
               </View>

               <View style={styles.feedbackBox}>
                  <View style={[styles.statusBadge, { backgroundColor: result.isPassed ? COLORS.successLight : COLORS.errorLight }]}>
                    <MaterialIcons 
                      name={result.isPassed ? "check-circle" : "cancel"} 
                      size={20} 
                      color={result.isPassed ? COLORS.success : COLORS.error} 
                    />
                    <ThemedText weight="bold" color={result.isPassed ? COLORS.success : COLORS.error}>
                      {result.isPassed ? "Đạt yêu cầu" : "Chưa đạt"}
                    </ThemedText>
                  </View>
                  <ThemedText style={styles.feedbackText}>{result.feedback}</ThemedText>
               </View>
            </AppCard>

            <View style={styles.actionButtons}>
              <AppButton
                title="Tiếp tục"
                onPress={handleNext}
                type="primary"
                style={{ flex: 1 }}
              />
              {!result.isPassed && (
                <AppButton
                  title="Thử lại"
                  onPress={handleRetry}
                  type="outline"
                  style={{ flex: 1, marginLeft: 12 }}
                />
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.screenBg,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  questionSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  questionLabel: {
    marginBottom: 12,
    letterSpacing: 1,
  },
  wordTitle: {
    fontSize: 42,
    marginBottom: 4,
  },
  definitionText: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  wordImage: {
    width: width - 48,
    height: 180,
    borderRadius: 24,
    marginTop: 10,
    backgroundColor: COLORS.grayLight,
  },
  inputSection: {
    width: '100%',
  },
  textInput: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 20,
    fontSize: 18,
    color: COLORS.text,
    textAlignVertical: 'top',
    minHeight: 120,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,
  },
  errorText: {
    marginBottom: 16,
    textAlign: 'center',
  },
  submitBtn: {
    width: '100%',
  },
  resultSection: {
    width: '100%',
  },
  resultCard: {
    backgroundColor: COLORS.white,
    alignItems: 'center',
    marginBottom: 24,
  },
  scoreCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 8,
    borderColor: COLORS.grayLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  scoreText: {
    fontSize: 24,
    fontWeight: '900',
  },
  feedbackBox: {
    width: '100%',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
    marginBottom: 16,
  },
  feedbackText: {
    textAlign: 'center',
    lineHeight: 24,
    color: COLORS.text,
    fontSize: 16,
  },
  actionButtons: {
    flexDirection: 'row',
  },
});
