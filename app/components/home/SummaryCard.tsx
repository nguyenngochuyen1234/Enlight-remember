import { COLORS } from "@/app/themes/colors";
import { AppButton } from "@/components/ui/AppButton";
import { AppCard } from "@/components/ui/AppCard";
import { ThemedText } from "@/components/ui/ThemedText";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { StyleSheet, View } from "react-native";

interface SummaryCardProps {
  totalWords: number;
  onStart: () => void;
}

export function SummaryCard({
  totalWords,
  onStart,
}: SummaryCardProps) {
  return (
    <AppCard style={styles.container} padding={24} borderRadius={24} variant="flat">
      {/* Background Illustration (Book) */}
      <View style={styles.illustrationWrap}>
         <MaterialIcons name="menu-book" size={100} color={COLORS.tealLight} />
      </View>

      <View style={styles.content}>
        <ThemedText type="label" color={COLORS.teal} style={styles.subTitle}>
          TÓM TẮT HỌC TẬP
        </ThemedText>
        <ThemedText type="h2" weight="bold" style={styles.mainTitle}>
          Bạn đã sẵn sàng cho{" "}
          <ThemedText type="h2" weight="extraBold" color={COLORS.teal}>
            {totalWords} từ
          </ThemedText> hôm nay chưa?
        </ThemedText>

        <AppButton 
          title="Bắt đầu" 
          onPress={onStart} 
          icon="play-circle-filled" 
          type="primary" 
          size="small"
          style={styles.btn}
          textStyle={{ color: COLORS.teal }}
          borderRadius={20}
        />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.tealLight + "4D", // 30% opacity
    marginBottom: 20,
    position: "relative",
    minHeight: 180,
    justifyContent: "center",
  },
  illustrationWrap: {
    position: "absolute",
    right: -10,
    bottom: -10,
    opacity: 0.6,
  },
  content: {
    zIndex: 1,
    maxWidth: "75%",
  },
  subTitle: {
    marginBottom: 8,
  },
  mainTitle: {
    color: COLORS.dark,
    lineHeight: 30,
    marginBottom: 20,
  },
  btn: {
    backgroundColor: COLORS.white,
    alignSelf: "flex-start",
  },
});

