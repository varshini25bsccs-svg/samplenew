import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  borderRadius,
  borders,
  colors,
  fontSizes,
  fontWeights,
  opacity,
  shadows,
  spacing,
  typography,
} from '../theme/theme';

/**
 * Distinct clinical color palette for LabLink sample tracking statuses.
 */
export const STATUS_STYLES = {
  Registered: {
    label: 'Registered',
    color: colors.primaryDark,
    dot: colors.primary,
    background: colors.primarySoft,
    border: colors.primaryBorder,
  },
  Processing: {
    label: 'Processing',
    color: colors.warningDark,
    dot: colors.warning,
    background: colors.warningSoft,
    border: colors.warningBorder,
  },
  Delayed: {
    label: 'Delayed',
    color: colors.dangerDark,
    dot: colors.danger,
    background: colors.dangerSoft,
    border: colors.dangerBorder,
  },
  'Awaiting Verification': {
    label: 'Awaiting Verification',
    color: colors.secondaryDark,
    dot: colors.secondary,
    background: colors.secondarySoft,
    border: colors.secondaryBorder,
  },
  'Report Delivered': {
    label: 'Report Delivered',
    color: colors.successDark,
    dot: colors.success,
    background: colors.successSoft,
    border: colors.successBorder,
  },
};

const STATUS_ALIASES = {
  registered: 'Registered',
  collected: 'Registered',
  received: 'Registered',
  processing: 'Processing',
  'in progress': 'Processing',
  delayed: 'Delayed',
  'awaiting verification': 'Awaiting Verification',
  'quality check': 'Awaiting Verification',
  'report delivered': 'Report Delivered',
  'report ready': 'Report Delivered',
  completed: 'Report Delivered',
};

export function getStatusStyle(status = '') {
  const key = String(status).trim().toLowerCase();
  const canonical = STATUS_ALIASES[key];
  if (canonical && STATUS_STYLES[canonical]) {
    return {
      ...STATUS_STYLES[canonical],
      label: STATUS_STYLES[canonical].label,
    };
  }

  return {
    label: status || 'Registered',
    color: colors.textSecondary,
    dot: colors.mutedText,
    background: colors.surfaceMuted,
    border: colors.borderStrong,
  };
}

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatReceivedDate(value) {
  if (!value) {
    return '—';
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return String(value);
  }

  const day = parsed.getDate();
  const month = MONTHS_SHORT[parsed.getMonth()];
  const year = parsed.getFullYear();
  const hours24 = parsed.getHours();
  const minutes = String(parsed.getMinutes()).padStart(2, '0');
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;

  return `${day} ${month} ${year}, ${hours12}:${minutes} ${period}`;
}

export default function SampleCard({ sample, onPress, style }) {
  if (!sample) {
    return null;
  }

  const sampleId = sample.sampleId || sample.id || '—';
  const patientReference =
    sample.patientReference || sample.patientName || '—';
  const testType = sample.testType || sample.testName || '—';
  const currentStage = sample.currentStage || 'Registered';
  const receivedDate = formatReceivedDate(
    sample.receivedDate || sample.receivedAt
  );
  const rawStatus = sample.sampleStatus || sample.status || 'Registered';
  const statusTheme = getStatusStyle(rawStatus);

  const Container = onPress ? TouchableOpacity : View;
  const containerProps = onPress
    ? {
        onPress: () => onPress(sample),
        activeOpacity: opacity.pressed,
        accessibilityRole: 'button',
        accessibilityLabel: `Sample ${sampleId}, ${testType}, status ${statusTheme.label}`,
      }
    : {};

  return (
    <Container style={[styles.card, style]} {...containerProps}>
      {/* Left color accent stripe matching sample status */}
      <View
        style={[
          styles.accentStripe,
          { backgroundColor: statusTheme.dot },
        ]}
      />

      <View style={styles.content}>
        {/* Header: Sample ID + Status Badge */}
        <View style={styles.headerRow}>
          <Text style={styles.sampleId} numberOfLines={1}>
            {sampleId}
          </Text>

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: statusTheme.background,
                borderColor: statusTheme.border,
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                { backgroundColor: statusTheme.dot },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                { color: statusTheme.color },
              ]}
              numberOfLines={1}
            >
              {statusTheme.label}
            </Text>
          </View>
        </View>

        {/* Primary Info: Test Type & Patient Reference */}
        <Text style={styles.testType} numberOfLines={2}>
          {testType}
        </Text>
        <Text style={styles.patientReference} numberOfLines={1}>
          {patientReference}
        </Text>

        <View style={styles.divider} />

        {/* Footer Metadata: Current Stage & Received Date */}
        <View style={styles.metaRow}>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Current Stage</Text>
            <Text style={styles.metaValue} numberOfLines={1}>
              {currentStage}
            </Text>
          </View>

          <View style={[styles.metaBlock, styles.metaBlockRight]}>
            <Text style={styles.metaLabel}>Received Date</Text>
            <Text style={styles.metaValue} numberOfLines={1}>
              {receivedDate}
            </Text>
          </View>
        </View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    borderWidth: borders.thin,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.md,
    ...shadows.xs,
  },
  accentStripe: {
    width: 4,
  },
  content: {
    flex: 1,
    padding: spacing.base,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  sampleId: {
    ...typography.sampleId,
    flexShrink: 1,
    marginRight: spacing.sm,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: borderRadius.pill,
    borderWidth: borders.thin,
    flexShrink: 0,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: borderRadius.full,
    marginRight: 5,
  },
  statusText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
  },
  testType: {
    ...typography.title,
    marginBottom: 2,
  },
  patientReference: {
    ...typography.bodySmall,
    color: colors.mutedText,
  },
  divider: {
    height: borders.thin,
    backgroundColor: colors.divider,
    marginVertical: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  metaBlock: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  metaBlockRight: {
    alignItems: 'flex-end',
    paddingRight: 0,
    paddingLeft: spacing.sm,
  },
  metaLabel: {
    ...typography.caption,
    color: colors.mutedText,
    marginBottom: 2,
  },
  metaValue: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
  },
});
