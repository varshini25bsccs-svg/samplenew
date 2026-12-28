import React, { useMemo, useState } from 'react';
import {
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import SampleCard from '../components/SampleCard';
import { SAMPLE_DATA } from '../utils/sampleData';
import {
  borderRadius,
  borders,
  colors,
  fontSizes,
  fontWeights,
  layout,
  shadows,
  spacing,
  typography,
} from '../theme/theme';

function matchesSearchQuery(sample, rawQuery) {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return true;
  }

  const sampleId = String(sample.sampleId || '').toLowerCase();
  const barcodeNumber = String(sample.barcodeNumber || '').toLowerCase();
  const patientReference = String(sample.patientReference || '').toLowerCase();

  return (
    sampleId.includes(query) ||
    barcodeNumber.includes(query) ||
    patientReference.includes(query)
  );
}

export default function SamplesScreen({
  navigation,
  route,
  samples = SAMPLE_DATA,
  onSamplePress,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const statusFilter = route?.params?.filter || 'all';

  const filteredSamples = useMemo(() => {
    return samples.filter((sample) => {
      if (statusFilter !== 'all') {
        const normalizedStatus = String(sample.sampleStatus || '')
          .trim()
          .toLowerCase();
        if (
          statusFilter === 'processing' &&
          normalizedStatus !== 'in progress' &&
          normalizedStatus !== 'processing'
        ) {
          return false;
        }
        if (statusFilter === 'delayed' && normalizedStatus !== 'delayed') {
          return false;
        }
        if (
          statusFilter === 'completed' &&
          normalizedStatus !== 'completed' &&
          normalizedStatus !== 'report delivered'
        ) {
          return false;
        }
      }

      return matchesSearchQuery(sample, searchQuery);
    });
  }, [samples, statusFilter, searchQuery]);

  const handleSamplePress = (sample) => {
    if (onSamplePress) {
      onSamplePress(sample);
      return;
    }

    if (navigation?.navigate) {
      navigation.navigate('SampleDetails', { sampleId: sample.sampleId, sample });
    }
  };

  const hasQuery = searchQuery.trim().length > 0;

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.card} />

      {/* Search Bar Header (pinned outside FlatList to preserve input focus) */}
      <View style={styles.searchSection}>
        <View style={styles.searchSectionInner}>
          <View
            style={[
              styles.searchBar,
              isSearchFocused && styles.searchBarFocused,
            ]}
          >
            {/* Minimalist magnifying glass drawn with pure views */}
            <View style={styles.searchIcon}>
              <View style={styles.searchIconCircle} />
              <View style={styles.searchIconHandle} />
            </View>

            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              placeholder="Search Sample ID, Barcode, or Patient Ref"
              placeholderTextColor={colors.placeholder}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              clearButtonMode="never"
              accessibilityLabel="Search samples by Sample ID, Barcode Number, or Patient Reference"
            />

            {hasQuery ? (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={() => setSearchQuery('')}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.clearButtonText}>×</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <Text style={styles.resultCount}>
            {hasQuery
              ? `${filteredSamples.length} ${
                  filteredSamples.length === 1 ? 'match' : 'matches'
                } for "${searchQuery.trim()}"`
              : `Showing ${filteredSamples.length} of ${samples.length} registered samples`}
          </Text>
        </View>
      </View>

      {/* Registered Samples List */}
      <FlatList
        data={filteredSamples}
        keyExtractor={(item) => item.sampleId}
        contentContainerStyle={[
          styles.listContent,
          filteredSamples.length === 0 && styles.listContentEmpty,
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <SampleCard
            sample={item}
            onPress={onSamplePress ? handleSamplePress : undefined}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No matching samples</Text>
            <Text style={styles.emptySubtitle}>
              Try searching by a different Sample ID, barcode number, or patient
              reference.
            </Text>
            {hasQuery ? (
              <TouchableOpacity
                style={styles.resetButton}
                onPress={() => setSearchQuery('')}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Clear search query"
              >
                <Text style={styles.resetButtonText}>Clear Search</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  searchSection: {
    backgroundColor: colors.card,
    borderBottomWidth: borders.thin,
    borderBottomColor: colors.border,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm + 2,
    ...shadows.xs,
  },
  searchSectionInner: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: layout.inputHeight - 2,
    backgroundColor: colors.surfaceMuted,
    borderWidth: borders.thin,
    borderColor: colors.borderStrong,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
  },
  searchBarFocused: {
    backgroundColor: colors.surface,
    borderColor: colors.borderFocus,
    borderWidth: borders.medium,
  },
  searchIcon: {
    width: 18,
    height: 18,
    marginRight: spacing.sm,
    position: 'relative',
  },
  searchIconCircle: {
    width: 12,
    height: 12,
    borderRadius: borderRadius.full,
    borderWidth: 2,
    borderColor: colors.mutedText,
    position: 'absolute',
    top: 1,
    left: 1,
  },
  searchIconHandle: {
    width: 6,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.mutedText,
    position: 'absolute',
    bottom: 2,
    right: 1,
    transform: [{ rotate: '45deg' }],
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: fontSizes.md,
    color: colors.text,
    paddingVertical: 0,
  },
  clearButton: {
    width: 24,
    height: 24,
    borderRadius: borderRadius.full,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs,
  },
  clearButtonText: {
    fontSize: 16,
    lineHeight: 18,
    fontWeight: fontWeights.bold,
    color: colors.textSecondary,
  },
  resultCount: {
    ...typography.caption,
    color: colors.mutedText,
    marginTop: spacing.xs + 2,
  },
  listContent: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    padding: layout.screenPadding,
    paddingBottom: spacing.xxl,
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    borderWidth: borders.thin,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows.xs,
  },
  emptyTitle: {
    ...typography.title,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    ...typography.bodySmall,
    color: colors.mutedText,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.base,
  },
  resetButton: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  resetButtonText: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.primary,
  },
});
