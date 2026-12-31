# 🚖 UberEdgeAI — Smarter Rides, Powered by Edge AI

An offline-first, multi-role ride-hailing platform built with **React Native (Expo)**, **Firebase**, **MapLibre**, **OSRM**, and a **Node.js Edge-AI Telemetry Gateway**. Designed as a scalable monorepo workspace sharing core MVVM architecture, repositories, and on-device AI telemetry engines across Customer and Driver mobile applications.

> **Project Status:** 🚧 **75% Complete** (Core ride lifecycle, real-time GPS telemetry, Edge-AI smoothing, and FCM/Notifee push notifications implemented)

---

## 🏗️ Monorepo Architecture

```text
UberEdgeAI/
├── UberEdgeAICustomer/     # Customer mobile application (Expo / React Native)
├── UberEdgeAIDriver/       # Driver mobile application (Expo / React Native)
├── shared/                 # @uberedgeai/shared — MVVM repositories, models & Edge-AI engines
└── telemetry-gateway/      # Node.js + Express + WebSockets + Firebase Admin backend
```

---

## ✨ Key Features & Completed Modules 

### 🔗 Shared Workspace (`@uberedgeai/shared`)
* **MVVM Architecture:** Unified data models, Firestore repositories, and state utilities shared across apps.
* **On-Device Edge-AI Engines:**
  * **2D Kalman Filter:** Real-time GPS coordinate smoothing to eliminate location jitter.
  * **Edge ETA Predictor:** On-device travel time estimation.
  * **Offline-First CRDT Outbox Sync:** Conflict-free replicated data queue for resilient state syncing during network drops.

### 🔐 Authentication & Role-Based Onboarding
* **Multi-Provider Auth:** Firebase Phone OTP and Google Sign-In with encrypted session persistence (`expo-secure-store` + `AsyncStorage`).
* **Role Separation:** Dedicated Firestore collections (`users`, `customers`, `drivers`) governed by strict Firestore Security Rules.
* **Driver KYC:** Multi-step document capture and verification flow for driver onboarding.

### 📱 Customer App (`UberEdgeAICustomer`)
* **Smart Pickup & Saved Places:** Live GPS tracking, reverse-geocoded pickup detection, and full CRUD saved addresses (`Home`, `Work`, `Custom`) synced with Firestore.
* **Routing & Fare Estimation:** [Project OSRM](https://project-osrm.org) road routing with dynamic surge pricing across **Auto**, **Bike**, and **Car** tiers.
* **End-to-End Ride Lifecycle:**
  * `ConfirmPickupScreen` — Pin-drop pickup confirmation.
  * `LocatingDriverScreen` — Real-time driver matching with optional tip boost.
  * `DriverDetailScreen` — Live Kalman-smoothed driver tracking, WhatsApp/contact ride sharing, and 4-digit OTP reveal upon driver arrival.
  * `RideCompletedScreen` — Detailed fare summary and 5-star driver rating.

### 🚘 Driver App (`UberEdgeAIDriver`)
* **Live Telemetry Dashboard:** Full-screen [MapLibre](https://maplibre.org) map with live WebSocket/GPS sampling telemetry and an Online/Offline availability toggle.
* **Real-Time Dispatch:** Firestore ride request listener with an interactive **20-second auto-decline timer**.
* **Trip Execution & History:**
  * `ActiveRideNavigationScreen` — Turn-by-turn route guidance to pickup and drop-off.
  * `RideOtpScreen` — 4-digit customer PIN verification before trip start.
  * `TripStartedScreen` & `TripCompletedScreen` — Live trip tracking and earnings summary.
  * `TripsScreen` & `TripDetailScreen` — Real-time Firestore trip history.

### 🔔 Push Notifications & Telemetry Gateway
* **Push Notification Stack:** Integrated [React Native Firebase](https://rnfirebase.io) Messaging (FCM) and [Notifee](https://notifee.app) for foreground, background, and quit-state ride alerts (`TRIP_REQUESTED`, `TRIP_ACCEPTED`, `DRIVER_ARRIVED`, `TRIP_COMPLETED`).
* **Backend Gateway:** Node.js + Express + WebSockets server powered by `firebase-admin` for high-frequency telemetry ingestion and push dispatch.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Mobile Framework** | [React Native](https://reactnative.dev), [Expo](https://expo.dev), [React Navigation](https://reactnavigation.org) |
| **Maps & Routing** | [MapLibre GL](https://maplibre.org), [Project OSRM](https://project-osrm.org) |
| **Backend & Database** | Firebase Auth, Cloud Firestore, Firebase Admin SDK, Node.js, Express, WebSockets |
| **Notifications** | [React Native Firebase](https://rnfirebase.io) (`@react-native-firebase/messaging`), [Notifee](https://notifee.app) |
| **Edge AI & Sync** | 2D Kalman Filter, Edge ETA Predictor, CRDT Outbox Queue |

---

## 🚀 Getting Started

### Prerequisites
* Node.js (v18+) & npm/yarn
* JDK 17+ and Android Studio / Android SDK (for local native builds)
* Firebase project with `google-services.json` (Android) and `serviceAccountKey.json` (Backend)

### Installation & Local Development

1. **Install workspace dependencies from the root directory:**
   ```bash
   npm install
   ```

2. **Configure Firebase credentials:**
   * Place `google-services.json` inside both `UberEdgeAICustomer/` and `UberEdgeAIDriver/`.
   * Place `serviceAccountKey.json` inside `telemetry-gateway/`.

3. **Start the Telemetry Gateway:**
   ```bash
   cd telemetry-gateway
   node server.js
   ```

4. **Run the Customer and Driver Apps (Sequential Builds):**
   > **Note:** Build the Android apps sequentially on separate Metro ports (`8081` and `8082`) to prevent Windows Gradle JAR file locks in shared `node_modules`.

   ```bash
   # Terminal 1 — Customer App (Port 8081)
   cd UberEdgeAICustomer
   npx expo run:android --port 8081

   # Terminal 2 — Driver App (Port 8082)
   cd UberEdgeAIDriver
   npx expo run:android --port 8082
   ```

---

## 💡 Engineering Challenges & Solutions

* **CLI-to-Expo & Supabase-to-Firebase Migration:** Started building the authentication module in bare React Native CLI with Supabase, encountering native linking friction. Migrated to Expo for streamlined Continuous Native Generation (CNG) and switched to Firebase for real-time Firestore snapshot listeners and native mobile SDK stability.
* **Monorepo Resolution in Metro (`@uberedgeai/shared`):** Resolved Metro bundler resolution errors across workspaces by configuring explicit `.js` file extension mappings in `shared/package.json` `exports` alongside `unstable_enablePackageExports` in `metro.config.js`.
* **Windows Gradle File Locks:** Adding native modules (`@react-native-firebase/messaging`, `@notifee/react-native`, `expo-camera`) triggered Gradle file locks when compiling both apps simultaneously. Solved by stopping Gradle daemons (`./gradlew --stop`), cleaning build caches, and running builds sequentially on isolated ports (`8081` & `8082`).
* **Multi-Device Sync & High-Priority Android Channels:** Synchronized Firestore security rules for atomic trip status handoffs and configured high-importance Notifee notification channels for reliable background/locked-screen alerts.

---

## 📚 Reference Documentation

* [Expo Documentation](https://expo.dev) & [React Native Docs](https://reactnative.dev)
* [React Native Firebase](https://rnfirebase.io)
* [Notifee Local Notifications](https://notifee.app)
* [MapLibre Native & GL](https://maplibre.org)
* [Project OSRM](https://project-osrm.org)
* [React Navigation](https://reactnavigation.org)
