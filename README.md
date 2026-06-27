# Community Hero: Hyperlocal Problem Solver 🇮🇳🚀

An AI-powered, multi-role hyperlocal civic remediation platform and digital twin engine designed specifically for Indian municipal landscapes. It bridges the critical communication gap between local citizens, community moderators, municipal field crews, and urban planning authorities.

---

## 📖 Table of Contents
1. [Selected Problem Statement](#🎯-selected-problem-statement)
2. [Solution Overview](#💡-solution-overview)
3. [Key Features](#🌟-key-features)
4. [Technologies Used](#💻-technologies-used)
5. [Google Technologies Utilized](#🛡️-google-technologies-utilized)
6. [Detailed Architecture Blueprint](#🗺️-detailed-architecture-blueprint)
7. [Local Setup & Run Instructions](#🛠️-local-setup--run-instructions)
8. [Codebase Download Guide](#📥-how-to-download-the-source-code)

---

## 🎯 Selected Problem Statement

### **"Community Hero - Hyperlocal Problem Solver"**

#### **Background & Context**
Indian cities (such as Delhi, Mumbai, Bengaluru, Ahmedabad, Pune, Hyderabad, and Chennai) experience rapid, high-density urbanization. Consequently, they are frequently subjected to severe municipal stresses—specifically during extreme monsoon seasons, public gatherings, and infrastructure overloads. Critical local hazards including **potholes, open drains, water pipeline leakages, broken streetlights, electrical spark hazards, and overflowing garbage heaps** are common.

#### **The Challenge**
Traditional civic complaint filing systems in India are highly fragmented, slow, manual, and opaque:
- **No Feedback Loops**: Citizens log complaints but are kept in the dark regarding active remediation.
- **Verification Overhead**: Municipalities are flooded with duplicate, fake, or incomplete reports.
- **Dispatch Disconnection**: Operational silos prevent direct, dynamic task dispatch to nearby field workers.
- **Language Barriers**: A diverse citizenry speaks multiple local regional dialects (Hindi, Gujarati, Tamil, etc.), making text-based reporting difficult for average residents.

This project delivers a robust, real-time, hyperlocal platform to **identify, verify, track, and resolve** municipal issues cooperatively while gamifying civic duty to encourage citizen participation.

---

## 💡 Solution Overview

**Community Hero** is a cohesive, full-stack civic action ecosystem engineered to solve India's urban maintenance bottlenecks. By establishing role-based consoles for **Citizens**, **Community Moderators**, **Field Crews**, and **Municipal Supervisors**, it closes the loop from incident reporting to on-ground resolution.

The application leverages **Multimodal AI Auditing** to verify evidence photos in real-time, processes multi-lingual speech inputs natively, and establishes a geographic **Citizen Moderator Squad** to peer-review incidents before dispatch. This structure removes operational overhead from city departments and utilizes dynamic **Karma Points** to reward citizens for improving their immediate neighborhoods.

---

## 🌟 Key Features

### 1. Multi-Role Unified Consoles
- **Citizen Portal**: Report incidents, track real-time SLA count-downs, participate in the local neighborhood patrol, and view the Karma Leaderboard.
- **Community Moderator Squad**: A peer-to-peer verification gateway where highly active citizens vote on reported issues in their 100-meter radius, screening out duplicates or fake listings before dispatching crews.
- **Field Worker Panel**: Responsive mobile-first dashboard for maintenance crews to claim local tickets, access routing coordinates, and upload visual proof of resolution.
- **Municipal Admin Dashboard**: High-level map monitoring, automated department dispatches, live SLA trackers, and detailed category resolution analytics.

### 2. AI Multimodal Verification & Processing
- **Smart Photo Auditing**: Directly scans uploaded photos via image-processing AI to confirm the presence of real hazards (e.g., classifying a road defect vs. empty spam images).
- **Multilingual Voice Dictation**: Citizen voice-reporting inputs are captured and processed. If the input is in a regional Indian language, the AI translates it to structured English logs.

### 3. Hyperlocal Duplicate Prevention
- Automatically performs **Haversine Distance Checks** (within <= 120 meters) when a new report is made, grouping duplicate reports together to prevent redundant work orders and alert the reporter to upvote the existing issue instead.

### 4. Live Predictive Digital Twin
- Evaluates spatial reporting patterns, historical maintenance frequencies, and seasonal weather variables to map high-risk arterial zones, calculating regional "Infrastructure Fatigue Indices" and predictive hotspots.

### 5. Gamification & Karma Rewards
- Rewards citizens with **Karma Points** for filing reports (`+50`), verifying neighbors' posts (`+20`), or verifying resolution (`+100`), unlocking progressive municipal ranks (e.g., *Pothole Patrol, Verification Squad, Community Hero*).

---

## 💻 Technologies Used

- **Frontend Client**: React 18 with TypeScript and Vite.
- **Styling & Icons**: Tailwind CSS (optimized for adaptive responsive density) and Lucide React.
- **Motion & Micro-animations**: Framer Motion for premium, smooth layout transitions and responsive feed expansions.
- **Interactive Mapping**: Leaflet Map Engine loaded with dynamic geographic cluster markers.
- **Data Visualizations**: Recharts engine rendering live administrative metrics, department workload divisions, and category distributions.
- **Full-Stack Backend**: Node.js & Express server handling secure environment variables, proxy APIs, and assets rendering.

---

## 🛡️ Google Technologies Utilized

### 🤖 Google Gemini 2.5 Flash
Acts as the central, automated intelligence auditor. It handles:
1. **Multimodal Image Audits**: Scans uploaded binary image files on incident creation to verify that a real municipal issue is visible.
2. **Metadata Extraction**: Dynamically parses user descriptions to extract hazard severity (`Low`, `Medium`, `High`, `Critical`), expected SLA resolution window, and responsible city department.
3. **Speech Translation & Summarization**: Translates raw regional language audio transcripts into structured, English municipal descriptions.

### 🗺️ Google Maps Platform (Geocoding API)
Translates latitude and longitude coordinates into human-readable physical addresses across India. It matches reports with actual road corridors (e.g., *Ashram Road, Vastrapur, Satellite in Ahmedabad*) to assist field crews with navigation.

### 🗄️ Google Cloud Firestore & Firebase Auth
The underlying real-time data layer and user gateway:
1. **Real-time NoSQL Syncing**: Broadcasts state changes (e.g., ticket claimed by worker, resolution photos approved) instantly across all roles with zero latency.
2. **Federated Security & Multi-Role Sign-in**: Secures profiles using Google Auth and segregates access tokens by role (Citizen, Moderator, Worker, Authority) with strict Firestore Security Rules.

### 📄 Google Docs & Google Drive APIs
Automates the creation of polished **Hackathon Submission Proposals** and official municipal audit files, directly exporting summaries of active community projects into the user's Google Drive.

---

## 🗺️ Detailed Architecture Blueprint

```
                     +---------------------------------+
                     |          CITIZEN MOBILE         |
                     |  (Voice logging, GPS, Photos)   |
                     +----------------+----------------+
                                      |
                                      v
                     +----------------+----------------+
                     |          EXPRESS NODE           |
                     |  (Server-side Proxy Gateway)    |
                     +---+--------------------------+--+
                         |                          |
                         v                          v
             +-----------+-----------+  +-----------+-----------+
             |    GOOGLE GEMINI 2.5  |  |  FIREBASE AUTH / DB   |
             |   (Visual AI Auditor) |  | (Real-time NoSQL Sync)|
             +-----------------------+  +-----------------------+
                         |                          |
                         v                          v
             +-----------+-----------+  +-----------+-----------+
             |    GOOGLE MAPS API    |  |  GOOGLE DOCS & DRIVE  |
             |  (Indian Geocoding)   |  |  (Export Workflows)   |
             +-----------------------+  +-----------------------+
```

---

## 🛠️ Local Setup & Run Instructions

### 1. Environment Configuration
Create a `.env` file in the root directory (using `.env.example` as a template):
```env
GEMINI_API_KEY=your_google_gemini_api_key
PORT=3000
```

### 2. Install Dependencies
Install all the Node.js packages:
```bash
npm install
```

### 3. Run in Developer Mode
Start the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

### 4. Build for Production
Generate the optimized React static build and bundle the server using esbuild:
```bash
npm run build
```
Start the compiled output:
```bash
npm run start
```

---

## 📥 How to Download the Source Code

You can download this entire project codebase as a standalone ZIP archive or push it directly into your own GitHub repository instantly:

1. **Locate the Settings Menu**: Look at the top-right corner of the **Google AI Studio** interface.
2. **Export ZIP**: Click on the **Settings/Export** button and select **"Export to ZIP"** to download the complete source code directly to your local computer.
3. **Export to GitHub**: Alternatively, select **"Export to GitHub"** to securely authenticate your GitHub account and create a brand-new repository containing all the project files, including this documentation!
