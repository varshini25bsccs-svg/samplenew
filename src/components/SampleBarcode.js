import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { encodeCode128B } from '../utils/code128';
import {
  borderRadius,
  borders,
  colors,
  fontSizes,
  fontWeights,
  spacing,
  typography,
} from '../theme/theme';

/**
 * Renders a scannable Code 128B specimen barcode with white quiet zones
 * using pure React Native views (compatible with iOS, Android, and Web).
 */
export default function SampleBarcode({
  value,
  sampleId,
  height = 64,
  barWidth = 1.8,
  showValue = true,
  style,
}) {
  const encoded = useMemo(() => {
    try {
      return encodeCode128B(value);
    } catch {
      return { segments: [], totalModules: 0, text: String(value || '') };
    }
  }, [value]);

  if (!encoded.segments.length) {
    return null;
  }

  return (
    <View
      style={[styles.container, style]}
      accessibilityLabel={`Barcode ${encoded.text}`}
    >
      <View style={styles.quietZone}>
        <View style={[styles.barsRow, { height }]}>
          {encoded.segments.map((segment, index) => (
            <View
              key={index}
              style={{
                width: segment.width * barWidth,
                height,
                backgroundColor: segment.isBar
                  ? colors.black
                  : colors.white,
              }}
            />
          ))}
        </View>
      </View>

      {showValue ? (
        <View style={styles.captionBlock}>
          <Text style={styles.barcodeValue}>{encoded.text}</Text>
          {sampleId ? (
            <Text style={styles.sampleIdCaption}>Sample ID: {sampleId}</Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    borderWidth: borders.thin,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
  },
  quietZone: {
    paddingHorizontal: spacing.md,
    backgroundColor: colors.white,
    maxWidth: '100%',
    alignItems: 'center',
    overflow: 'hidden',
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'center',
  },
  captionBlock: {
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  barcodeValue: {
    ...typography.sampleId,
    fontSize: fontSizes.sm,
    color: colors.text,
    letterSpacing: 1.8,
  },
  sampleIdCaption: {
    ...typography.caption,
    color: colors.mutedText,
    fontWeight: fontWeights.medium,
    marginTop: 2,
  },
});
