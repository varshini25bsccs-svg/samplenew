import React, { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import AppButton from '../components/AppButton';
import SampleBarcode from '../components/SampleBarcode';
import { getStatusStyle } from '../components/SampleCard';
import { useSamples } from '../context/SampleContext';
import theme, {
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

const SUPPORTED_BARCODE_TYPES = [
  'code128',
  'ean13',
  'ean8',
  'code39',
  'upc_a',
  'upc_e',
  'qr',
];

export default function BarcodeScannerScreen({ navigation }) {
  const { getSampleByBarcodeOrId } = useSamples();
  const [permission, requestPermission] = useCameraPermissions();

  const [manualInput, setManualInput] = useState('');
  const [scanLocked, setScanLocked] = useState(false);
  const [lastScannedCode, setLastScannedCode] = useState('');
  const [foundSample, setFoundSample] = useState(null);
  const [notFoundError, setNotFoundError] = useState(false);

  const performLookup = (rawCode) => {
    const code = String(rawCode || '').trim();
    if (!code) {
      return;
    }

    Keyboard.dismiss();
    setLastScannedCode(code);
    const match = getSampleByBarcodeOrId(code);

    if (match) {
      setFoundSample(match);
      setNotFoundError(false);
    } else {
      setFoundSample(null);
      setNotFoundError(true);
    }
  };

  const handleBarcodeScanned = ({ data }) => {
    if (scanLocked || !data) {
      return;
    }

    setScanLocked(true);
    performLookup(data);
  };

  const handleManualLookup = () => {
    if (!manualInput.trim()) {
      return;
    }
    setScanLocked(true);
    performLookup(manualInput);
  };

  const handleResetScanner = () => {
    setScanLocked(false);
    setLastScannedCode('');
    setFoundSample(null);
    setNotFoundError(false);
  };

  const handleOpenFullDetails = () => {
    if (!foundSample || !navigation?.navigate) {
      return;
    }
    navigation.navigate('SampleDetails', {
      sampleId: foundSample.sampleId,
      sample: foundSample,
    });
  };

  const statusTheme = foundSample
    ? getStatusStyle(foundSample.sampleStatus)
    : null;

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.card} />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Camera Scanner Section */}
        <View style={[theme.commonStyles.card, styles.scannerCard]}>
          <Text style={styles.sectionOverline}>CAMERA BARCODE SCANNER</Text>

          {!permission ? (
            <View style={styles.permissionBox}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.permissionText}>
                Checking camera permission...
              </Text>
            </View>
          ) : !permission.granted ? (
            <View style={styles.permissionBox}>
              <Text style={styles.permissionTitle}>
                Camera Access Required
              </Text>
              <Text style={styles.permissionText}>
                Allow camera access to scan specimen barcodes, or use the manual
                Sample ID search below.
              </Text>
              <AppButton
                title="Grant Camera Permission"
                onPress={requestPermission}
                size="sm"
                fullWidth={false}
                style={styles.permissionButton}
              />
            </View>
          ) : (
            <View style={styles.cameraContainer}>
              <CameraView
                style={styles.cameraView}
                facing="back"
                barcodeScannerSettings={{
                  barcodeTypes: SUPPORTED_BARCODE_TYPES,
                }}
                onBarcodeScanned={scanLocked ? undefined : handleBarcodeScanned}
              />
              {/* Scanner Viewfinder Overlay */}
              <View pointerEvents="none" style={styles.overlay}>
                <View style={styles.viewfinder}>
                  <View style={[styles.corner, styles.cornerTL]} />
                  <View style={[styles.corner, styles.cornerTR]} />
                  <View style={[styles.corner, styles.cornerBL]} />
                  <View style={[styles.corner, styles.cornerBR]} />
                  {!scanLocked ? <View style={styles.scanLaser} /> : null}
                </View>
                <Text style={styles.overlayHint}>
                  {scanLocked
                    ? 'Scan paused — tap Scan Again below'
                    : 'Align sample barcode within the frame'}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Manual Sample ID / Barcode Search Alternative */}
        <View style={[theme.commonStyles.card, styles.manualCard]}>
          <Text style={styles.sectionOverline}>
            MANUAL SAMPLE ID / BARCODE SEARCH
          </Text>
          <View style={styles.manualRow}>
            <TextInput
              style={styles.manualInput}
              value={manualInput}
              onChangeText={setManualInput}
              placeholder="e.g. LAB-2026-1001 or 8901234501001"
              placeholderTextColor={colors.placeholder}
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="search"
              onSubmitEditing={handleManualLookup}
              accessibilityLabel="Enter Sample ID or Barcode Number"
            />
            <TouchableOpacity
              style={[
                styles.findButton,
                !manualInput.trim() && styles.findButtonDisabled,
              ]}
              onPress={handleManualLookup}
              disabled={!manualInput.trim()}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Find sample"
            >
              <Text style={styles.findButtonText}>Find</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Sample Not Found State */}
        {notFoundError ? (
          <View style={styles.notFoundCard} accessibilityRole="alert">
            <View style={styles.notFoundBadge}>
              <Text style={styles.notFoundBadgeText}>!</Text>
            </View>
            <Text style={styles.notFoundTitle}>Sample Not Found</Text>
            <Text style={styles.notFoundSubtitle}>
              No registered sample matched &quot;{lastScannedCode}&quot;. Verify
              the barcode or try searching by Sample ID.
            </Text>
            <AppButton
              title="Scan Again"
              variant="outline"
              size="sm"
              onPress={handleResetScanner}
              fullWidth={false}
              style={styles.retryButton}
            />
          </View>
        ) : null}

        {/* Matched Sample Details Card */}
        {foundSample && statusTheme ? (
          <View style={[theme.commonStyles.card, styles.resultCard]}>
            <View style={styles.resultTopRow}>
              <View>
                <Text style={styles.sectionOverline}>MATCHED SAMPLE</Text>
                <Text style={styles.resultSampleId}>
                  {foundSample.sampleId}
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: statusTheme.background,
                    borderColor: statusTheme.border,
                  },
                ]}
              >
                <Text
                  style={[styles.statusText, { color: statusTheme.color }]}
                >
                  {statusTheme.label}
                </Text>
              </View>
            </View>

            <Text style={styles.resultTestType}>{foundSample.testType}</Text>
            <Text style={styles.resultPatient}>
              {foundSample.patientReference}
            </Text>

            <View style={styles.stageBanner}>
              <Text style={styles.stageBannerLabel}>
                CURRENT PROCESSING STAGE
              </Text>
              <Text style={styles.stageBannerValue}>
                {foundSample.currentStage}
              </Text>
            </View>

            <SampleBarcode
              value={foundSample.barcodeNumber}
              height={54}
              barWidth={1.4}
              style={styles.resultBarcode}
            />

            <AppButton
              title="View Full Details"
              onPress={handleOpenFullDetails}
              style={styles.detailsButton}
            />
            <AppButton
              title="Scan Another Sample"
              variant="outline"
              onPress={handleResetScanner}
            />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    padding: layout.screenPadding,
    paddingBottom: spacing.xxl,
  },
  sectionOverline: {
    ...typography.overline,
    color: colors.mutedText,
    marginBottom: spacing.sm,
  },
  scannerCard: {
    borderRadius: borderRadius.xl,
    padding: spacing.base,
    marginBottom: spacing.base,
    ...shadows.md,
  },
  permissionBox: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: borderRadius.md,
    borderWidth: borders.thin,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
  },
  permissionTitle: {
    ...typography.title,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  permissionText: {
    ...typography.bodySmall,
    color: colors.mutedText,
    textAlign: 'center',
    marginTop: spacing.xs,
    lineHeight: 20,
  },
  permissionButton: {
    marginTop: spacing.base,
  },
  cameraContainer: {
    height: 240,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    backgroundColor: colors.text,
    position: 'relative',
  },
  cameraView: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.28)',
  },
  viewfinder: {
    width: 220,
    height: 120,
    position: 'relative',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderColor: colors.white,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 6,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 6,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 6,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 6,
  },
  scanLaser: {
    height: 2,
    marginHorizontal: 10,
    backgroundColor: colors.secondaryLight,
    borderRadius: borderRadius.full,
  },
  overlayHint: {
    marginTop: spacing.md,
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.white,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
  },
  manualCard: {
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.base,
    ...shadows.xs,
  },
  manualRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  manualInput: {
    flex: 1,
    height: layout.inputHeight,
    backgroundColor: colors.surfaceMuted,
    borderWidth: borders.thin,
    borderColor: colors.borderStrong,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    fontSize: fontSizes.md,
    color: colors.text,
  },
  findButton: {
    height: layout.inputHeight,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  findButtonDisabled: {
    opacity: 0.45,
  },
  findButtonText: {
    ...typography.button,
    color: colors.textInverse,
  },
  notFoundCard: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    borderWidth: borders.medium,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  notFoundBadge: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  notFoundBadgeText: {
    fontSize: 22,
    fontWeight: fontWeights.extrabold,
    color: colors.white,
  },
  notFoundTitle: {
    ...typography.h3,
    color: colors.dangerDark,
    marginBottom: spacing.xs,
  },
  notFoundSubtitle: {
    ...typography.bodySmall,
    color: colors.dangerDark,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.base,
  },
  retryButton: {
    borderColor: colors.danger,
  },
  resultCard: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderColor: colors.primaryBorder,
    ...shadows.md,
  },
  resultTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  resultSampleId: {
    ...typography.sampleId,
    fontSize: fontSizes.lg,
  },
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
    borderWidth: borders.thin,
  },
  statusText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
  },
  resultTestType: {
    ...typography.title,
    marginBottom: 2,
  },
  resultPatient: {
    ...typography.bodySmall,
    color: colors.mutedText,
    marginBottom: spacing.base,
  },
  stageBanner: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
    borderWidth: borders.thin,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.base,
  },
  stageBannerLabel: {
    ...typography.overline,
    color: colors.primaryDark,
    marginBottom: 2,
  },
  stageBannerValue: {
    ...typography.title,
    color: colors.primaryDark,
  },
  resultBarcode: {
    marginBottom: spacing.base,
  },
  detailsButton: {
    marginBottom: spacing.sm,
  },
});
