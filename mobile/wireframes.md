# Mobile App Wireframes (Field Data Collection)

## 1. Login Screen
- **Elements:**
  - Logo: "Blue Carbon MRV"
  - Buttons: "Login with Email", "Connect Wallet (Optional)"
  - Status: "Offline Mode Ready" indicator
- **Action:** Authenticates user, downloads project definitions if online.

## 2. Home Dashboard (Projects List)
- **Header:** "Welcome, Ranger [Name]"
- **List Item (Card):**
  - **Title:** "Project Alpha - Mangrove Restoration"
  - **Location:** "Sundarbans, India"
  - **Status:** "Active"
  - **Action:** Tap to view details / start report.

## 3. Report Submission Flow (The Core Loop)
### Screen A: Location Check
- **Map View:** Shows user's current blue dot vs. Project Polygon (red outline).
- **Validation:** "You are within the project boundary ✅" (Green checkmark).
- **Button:** "Start Report" (only active if inside boundary).

### Screen B: Evidence Capture
- **Camera View:** Full screen camera.
- **Overlay:** Date/Time, GPS Coordinates stamped on viewfinder.
- **Action:** Capture Photo.
- **Preview:** Shows photo with computed SHA-256 hash overlay (e.g., `a7f3...`).

### Screen C: Metadata Input
- **Fields:**
  - Tree Height (m): [ Input ]
  - Girth (cm): [ Input ]
  - Species: [ Dropdown ]
  - Notes: [ Text Area ]
- **Auto-Filled:** GPS Lat/Lng, User ID, Timestamp.

### Screen D: Review & Hash
- **Summary:** Shows all data + Photo thumb.
- **Encryption:** "Generating Data Packet..." (Progress bar).
- **Result:** "Data Packet Hash: 0x1234..."
- **Button:** "Sign & Upload" (if online) or "Save to Outbox" (if offline).

## 4. Offline Outbox
- **List:** Pending reports waiting for internet.
- **Action:** "Sync All" button activates when connection is detected.
