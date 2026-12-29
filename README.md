# Application Name : LabLink

# Problem Description & Solution
# A sample tracking system for diagnostic laboratories. Technicians scan sample barcodes, record stages and results, the app alerts on delayed tests and delivers verified reports securely to patients.

# Application Outcome / Use
# Diagnostic labs track every sample through barcode scans at each stage. Delay alerts and secure delivery of verified reports to patients improve reliability.

## Student Details
- **Name:** `[Enter your Name]`
- **Class:** `[Enter your Class]`
- **Register Number:** `[Enter your Register Number]`

## Features Used
- **Custom Medical Laboratory Theme (`src/theme/theme.js`):** Clean clinical colour palette, spacing, border radius, typography, shadows, and reusable style tokens.
- **Authentication & Form Validation:** Welcome, Login, and Registration screens with show/hide password, keyboard-friendly layouts (`KeyboardAvoidingView`), live field validation (email format, 8+ character password, matching confirm password), and persistent local demo authentication using `expo-secure-store` and `expo-crypto` (salted SHA-256).
- **Navigation & Role-Based Access Control:** React Navigation native stack with `AuthStack` and `AppStack`; session restoration on app launch; patient accounts strictly isolated to their own verified reports.
- **Laboratory Dashboard & Workflow Sections:** Welcome header, today's date, logout with confirmation, live KPI cards, and urgency/due-time-sorted sections (`Newly Received`, `In Processing`, `Quality Check`, `Awaiting Verification`, `Delayed Samples`, `Completed Samples`) with empty sections hidden.
- **Sample Registration & Management:** Reusable `SampleCard`, `AppTextInput`, and `AppButton` components; `SamplesScreen` with `FlatList`, live search (Sample ID, Barcode, Patient Reference), status and test type filters, and `AddSampleScreen` with auto-generated unique Sample IDs and barcodes.
- **Barcode Generation & Scanning:** Pure JS ISO/IEC 15417 Code 128B barcode generator (`SampleBarcode`), camera barcode scanning via `expo-camera`, manual Sample ID lookup fallback, and `"Sample Not Found"` handling.
- **8-Stage Sample Processing Workflow:** Strict forward-only transitions (`Registered` → `Collected` → `Received` → `Processing` → `Quality Check` → `Awaiting Verification` → `Verified` → `Report Delivered`) with role authorization and complete audit history.
- **Data Persistence:** Sample records, stage histories, results, and alert acknowledgements persisted across app restarts with `@react-native-async-storage/async-storage`, scoped to each laboratory and staff account.
- **Delayed Sample Alerts:** Timezone-safe overdue/delay calculation (`src/utils/dateUtils.js`), excluding completed samples, with red warning indicators, delay duration display, and deduplicated staff alerts.
- **Test Result Entry & Verification:** `ResultEntryScreen` (`Pending Verification` status with operator details) and `ResultVerificationScreen` (Approve or Return for Correction with mandatory reason); only verified results are eligible for delivery.
- **Verified Reports & Patient Report View:** `ReportsScreen` for publishing verified reports to the right patient account and `PatientReportsScreen` with formatted report document preview, share/export (`Share.share`), pull-to-refresh, loading, empty, and error states.
- **Unit Testing:** Jest test suite (`npm test`) covering sample validation, stage transitions, delay calculations, workflow grouping, result verification, and report delivery permissions (6 suites, 21 tests passing).
