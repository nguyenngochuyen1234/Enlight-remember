import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function PersonalScreen() {
  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">Personal</ThemedText>
        <ThemedText style={styles.subtitle}>Your profile and settings</ThemedText>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <ThemedText>Manage your account, preferences, and learning goals.</ThemedText>
        <View style={styles.placeholder}>
          <ThemedText style={styles.placeholderText}>Profile and settings will appear here</ThemedText>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  header: {
    marginBottom: 24,
  },
  subtitle: {
    marginTop: 8,
    opacity: 0.8,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
    gap: 16,
  },
  placeholder: {
    marginTop: 24,
    padding: 32,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(128, 128, 128, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    opacity: 0.6,
  },
});
