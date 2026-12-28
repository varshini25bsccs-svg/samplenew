import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import SampleCard, { getStatusStyle, STATUS_STYLES } from '../components/SampleCard';
import { useSamples } from '../context/SampleContext';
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

const STATUS_FILTER_OPTIONS = [
  'All',
  'Registered',
  'Processing',
  'Delayed',
  'Awaiting Verification',
  'Report Delivered',
];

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

function getInitialStatusFilter(routeFilter) {
  if (!routeFilter || routeFilter === 'all') {
    return 'All';
  }
  if (routeFilter === 'processing') {
    return 'Processing';
  }
  if (routeFilter === 'delayed') {
    return 'Delayed';
  }
  if (routeFilter === 'completed') {
    return 'Report Delivered';
  }
  return 'All';
}

export default function SamplesScreen({
  navigation,
  route,
  samples: samplesProp,
  onSamplePress,
  onAddSamplePress,
}) {
  const { samples: contextSamples } = useSamples();
  const samples = samplesProp ?? contextSamples;

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(() =>
    getInitialStatusFilter(route?.params?.filter)
  );
  const [selectedTestType, setSelectedTestType] = useState('All');

  const testTypeOptions = useMemo(() => {
    const uniqueTypes = Array.from(
      new Set(samples.map((item) => item.testType).filter(Boolean))
    );
    return ['All', ...uniqueTypes];
  }, [samples]);

  const filteredSamples = useMemo(() => {
    return samples.filter((sample) => {
      if (selectedStatus !== 'All') {
        const sampleStatusLabel = getStatusStyle(sample.sampleStatus).label;
        if (sampleStatusLabel !== selectedStatus) {
          return false;
        }
      }

      if (selectedTestType !== 'All' && sample.testType !== selectedTestType) {
        return false;
      }

      return matchesSearchQuery(sample, searchQuery);
    });
  }, [samples, selectedStatus, selectedTestType, searchQuery]);

  const hasQuery = searchQuery.trim().length > 0;
  const hasActiveFilters =
    hasQuery || selectedStatus !== 'All' || selectedTestType !== 'All';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStatus('All');
    setSelectedTestType('All');
  };

  const handleSamplePress = (sample) => {
    if (onSamplePress) {
      onSamplePress(sample);
      return;
    }

    if (navigation?.navigate) {
      navigation.navigate('SampleDetails', {
        sampleId: sample.sampleId,
        sample,
      });
    }
  };

  const handleAddSample = () => {
    if (onAddSamplePress) {
      onAddSamplePress();
      return;
    }

    if (navigation?.navigate) {
      navigation.navigate('AddSample');
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.card} />

      {/* Search & Filter Controls (pinned outside FlatList to preserve input focus) */}
      <View style={styles.controlsSection}>
        <View style={styles.controlsInner}>
          {/* Search Bar + Scan Button */}
          <View style={styles.searchRow}>
            <View
              style={[
                styles.searchBar,
                isSearchFocused && styles.searchBarFocused,
              ]}
            >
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

            <TouchableOpacity
              style={styles.scanButton}
              onPress={() => navigation?.navigate('BarcodeScanner')}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Scan barcode"
            >
              <View style={styles.scanMiniBars}>
                <View style={[styles.miniBar, { width: 2 }]} />
                <View style={[styles.miniBar, { width: 1 }]} />
                <View style={[styles.miniBar, { width: 3 }]} />
                <View style={[styles.miniBar, { width: 1 }]} />
                <View style={[styles.miniBar, { width: 2, marginRight: 0 }]} />
              </View>
              <Text style={styles.scanButtonText}>Scan</Text>
            </TouchableOpacity>
          </View>

          {/* Status Filter Chips */}
          <Text style={styles.filterGroupLabel}>Status</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
            keyboardShouldPersistTaps="handled"
          >
            {STATUS_FILTER_OPTIONS.map((status) => {
              const isSelected = selectedStatus === status;
              const statusStyle = STATUS_STYLES[status];

              return (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.filterChip,
                    isSelected &&
                      (statusStyle
                        ? {
                            backgroundColor: statusStyle.background,
                            borderColor: statusStyle.dot,
                          }
                        : styles.filterChipSelectedPrimary),
                  ]}
                  onPress={() => setSelectedStatus(status)}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel={`Filter by status ${status}`}
                  accessibilityState={{ selected: isSelected }}
                >
                  {statusStyle ? (
                    <View
                      style={[
                        styles.chipDot,
                        { backgroundColor: statusStyle.dot },
                      ]}
                    />
                  ) : null}
                  <Text
                    style={[
                      styles.filterChipText,
                      isSelected &&
                        (statusStyle
                          ? {
                              color: statusStyle.color,
                              fontWeight: fontWeights.semibold,
                            }
                          : styles.filterChipTextSelectedPrimary),
                    ]}
                  >
                    {status}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Test Type Filter Chips */}
          <Text style={styles.filterGroupLabel}>Test Type</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
            keyboardShouldPersistTaps="handled"
          >
            {testTypeOptions.map((testType) => {
              const isSelected = selectedTestType === testType;

              return (
                <TouchableOpacity
                  key={testType}
                  style={[
                    styles.filterChip,
                    isSelected && styles.filterChipSelectedTeal,
                  ]}
                  onPress={() => setSelectedTestType(testType)}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel={`Filter by test type ${testType}`}
                  accessibilityState={{ selected: isSelected }}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      isSelected && styles.filterChipTextSelectedTeal,
                    ]}
                  >
                    {testType === 'All' ? 'All Tests' : testType}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Result Count + Reset */}
          <View style={styles.metaBar}>
            <Text style={styles.resultCount}>
              Showing {filteredSamples.length} of {samples.length} samples
            </Text>

            {hasActiveFilters ? (
              <TouchableOpacity
                onPress={handleResetFilters}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Reset all filters"
              >
                <Text style={styles.resetLink}>Reset Filters</Text>
              </TouchableOpacity>
            ) : null}
          </View>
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
            onPress={handleSamplePress}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No matching samples</Text>
            <Text style={styles.emptySubtitle}>
              Adjust your search query or status and test type filters to see
              registered specimens.
            </Text>
            {hasActiveFilters ? (
              <TouchableOpacity
                style={styles.resetButton}
                onPress={handleResetFilters}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Reset filters"
              >
                <Text style={styles.resetButtonText}>Reset Filters</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        }
      />

      {/* Floating Add Sample Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={handleAddSample}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Add Sample"
      >
        <Text style={styles.fabPlus}>+</Text>
        <Text style={styles.fabLabel}>Add Sample</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  controlsSection: {
    backgroundColor: colors.card,
    borderBottomWidth: borders.thin,
    borderBottomColor: colors.border,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm + 2,
    ...shadows.xs,
  },
  controlsInner: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm + 2,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: layout.inputHeight - 2,
    backgroundColor: colors.surfaceMuted,
    borderWidth: borders.thin,
    borderColor: colors.borderStrong,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
  },
  scanButton: {
    height: layout.inputHeight - 2,
    backgroundColor: colors.secondarySoft,
    borderColor: colors.secondaryBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  scanMiniBars: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 12,
    marginBottom: 2,
  },
  miniBar: {
    height: 12,
    backgroundColor: colors.secondaryDark,
    marginRight: 2,
    borderRadius: 0.5,
  },
  scanButtonText: {
    fontSize: fontSizes.xxs,
    fontWeight: fontWeights.bold,
    color: colors.secondaryDark,
    letterSpacing: 0.4,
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
  filterGroupLabel: {
    ...typography.overline,
    color: colors.mutedText,
    marginBottom: spacing.xs,
  },
  chipsScroll: {
    paddingBottom: spacing.sm,
    paddingRight: spacing.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderStrong,
    borderWidth: borders.thin,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    marginRight: spacing.sm,
  },
  filterChipSelectedPrimary: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  filterChipSelectedTeal: {
    backgroundColor: colors.secondarySoft,
    borderColor: colors.secondary,
  },
  chipDot: {
    width: 6,
    height: 6,
    borderRadius: borderRadius.full,
    marginRight: 5,
  },
  filterChipText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
    color: colors.textSecondary,
  },
  filterChipTextSelectedPrimary: {
    color: colors.primaryDark,
    fontWeight: fontWeights.semibold,
  },
  filterChipTextSelectedTeal: {
    color: colors.secondaryDark,
    fontWeight: fontWeights.semibold,
  },
  metaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xxs,
  },
  resultCount: {
    ...typography.caption,
    color: colors.mutedText,
  },
  resetLink: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.primary,
  },
  listContent: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    padding: layout.screenPadding,
    paddingBottom: 96,
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 96,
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
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.lg,
    height: 52,
    ...shadows.lg,
  },
  fabPlus: {
    fontSize: 22,
    lineHeight: 24,
    fontWeight: fontWeights.bold,
    color: colors.textInverse,
    marginRight: spacing.xs + 2,
    marginTop: -1,
  },
  fabLabel: {
    ...typography.button,
    color: colors.textInverse,
  },
});
