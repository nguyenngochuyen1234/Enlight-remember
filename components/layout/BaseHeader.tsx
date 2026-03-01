import { COLORS } from "@/app/themes/colors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

interface BaseHeaderProps {
  title?: string;

  showBack?: boolean;

  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;

  containerStyle?: ViewStyle;
}

export function BaseHeader({
  title,
  showBack = true,
  rightIcon,
  onRightPress,
  containerStyle,
}: BaseHeaderProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      {/* Left */}
      <View style={styles.side}>
        {showBack && (
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.dark} />
          </TouchableOpacity>
        )}
      </View>

      {/* Center */}
      <Text numberOfLines={1} style={styles.title}>
        {title}
      </Text>

      {/* Right */}
      <View style={styles.side}>
        {rightIcon && (
          <TouchableOpacity onPress={onRightPress}>
            <Ionicons name={rightIcon} size={24} color={COLORS.dark} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  side: {
    width: 32,
    alignItems: "center",
  },
  title: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "600",
    color: COLORS.dark,
  },
});
