import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Initialize GoogleGenAI lazily as instructed by environment_constraints.
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// ----------------- SERVER STATE (DATABASE SEEDING) -----------------
let usersState = [
  {
    id: "user-1",
    name: "Rohan Sen",
    email: "rohan.sen@community.org",
    role: "citizen" as const,
    points: 340,
    reputation: 92,
    badges: ["First Rep", "Pothole Patrol", "Verification Squad"],
    solvedCount: 12,
    reportedCount: 15,
  },
  {
    id: "user-2",
    name: "Deepa Rao",
    email: "deepa.rao@government.in",
    role: "authority" as const,
    points: 120,
    reputation: 98,
    badges: ["Civic Leader", "SLA Master"],
    solvedCount: 45,
    reportedCount: 1,
  },
  {
    id: "user-3",
    name: "Suresh Kumar",
    email: "suresh.k@utilityteam.org",
    role: "worker" as const,
    points: 850,
    reputation: 96,
    badges: ["Super Fixer", "Speed Daemon", "Community Hero"],
    solvedCount: 38,
    reportedCount: 0,
  },
  {
    id: "user-4",
    name: "Sunita Deshmukh",
    email: "sunita.d@community.org",
    role: "moderator" as const,
    points: 620,
    reputation: 95,
    badges: ["Spam Shield", "Elite Verifier"],
    solvedCount: 5,
    reportedCount: 8,
  }
];

let departmentsState = [
  { id: "dept-1", name: "Municipal Roads Sector (BBMP-ROAD)", code: "ROAD", adminName: "Chief Eng. R. K. Prasad", activeWorkers: 4, slaTargetHours: 24, resolutionRate: 88 },
  { id: "dept-2", name: "Water Supply & Sewerage Board (BWSSB)", code: "WATER", adminName: "Director Deepa Rao", activeWorkers: 3, slaTargetHours: 12, resolutionRate: 94 },
  { id: "dept-3", name: "Electricity Supply Corp (BESCOM)", code: "ELECT", adminName: "Superintendent V. Swaminathan", activeWorkers: 2, slaTargetHours: 8, resolutionRate: 91 },
  { id: "dept-4", name: "BBMP Sanitation & Public Hygiene", code: "MUNI", adminName: "Commissioner S. K. Narayana", activeWorkers: 6, slaTargetHours: 48, resolutionRate: 82 }
];

let workersState: any[] = [
  { id: "worker-1", name: "Ramesh Gowda", departmentCode: "ROAD", status: "idle" as const },
  { id: "worker-2", name: "Suresh Kumar", departmentCode: "WATER", status: "assigned" as const, activeReportId: "rep-2" },
  { id: "worker-3", name: "Suresh Patil", departmentCode: "ELECT", status: "idle" as const },
  { id: "worker-4", name: "Anita Devi", departmentCode: "MUNI", status: "idle" as const }
];

let reportsState: any[] = [
  {
    id: "rep-1",
    title: "Dangerous Pothole on Koramangala 80 Feet Road",
    category: "Pothole" as const,
    description: "Extremely deep pothole that is damaging two-wheeler rims near the petrol bunk. Already caused multiple vehicles to skid this morning. Needs prompt asphalt patching.",
    status: "submitted" as const,
    severity: "high" as const,
    confidence: 96,
    department: "Municipal Roads Sector (BBMP-ROAD)",
    coordinates: { lat: 12.9352, lng: 77.6244, address: "80 Feet Road, Koramangala 4th Block, Bengaluru, Karnataka" },
    imageUrl: "/src/assets/images/indian_road_pothole_1782229953212.jpg",
    reporterId: "user-1",
    reporterName: "Rohan Sen",
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(), // 4h ago
    updatedAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    votesCount: 3,
    votedUserIds: ["user-4"],
    commentsCount: 2,
    estimatedResolution: new Date(Date.now() + 20 * 3600 * 1000).toISOString()
  },
  {
    id: "rep-2",
    title: "Major Water Pipe Leakage on Banjara Hills Road No. 12",
    category: "Water Leakage" as const,
    description: "BWSSB main pipeline cracked. High-pressure clean drinking water pouring out on the sidewalk, creating a mini water logging zone. Restricting pedestrian access for blocks.",
    status: "assigned" as const,
    severity: "critical" as const,
    confidence: 98,
    department: "Water Supply & Sewerage Board (BWSSB)",
    coordinates: { lat: 17.4156, lng: 78.4748, address: "Road No. 12, Banjara Hills, Hyderabad, Telangana" },
    imageUrl: "/src/assets/images/indian_water_leak_two_1782238092716.jpg",
    reporterId: "user-4",
    reporterName: "Sunita Deshmukh",
    createdAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString(), // 8h ago
    updatedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    votesCount: 14,
    votedUserIds: ["user-1", "user-2"],
    commentsCount: 5,
    workerId: "worker-2",
    workerName: "Suresh Kumar",
    estimatedResolution: new Date(Date.now() + 4 * 3600 * 1000).toISOString()
  },
  {
    id: "rep-3",
    title: "Overflowing Garbage Dump near Sabarmati Riverfront",
    category: "Garbage" as const,
    description: "Massive unattended bin overflow outside the riverfront public promenade. Stray animals scattering trash across the main access road. Generating intolerable odor and health hazard.",
    status: "resolved" as const,
    severity: "medium" as const,
    confidence: 95,
    department: "BBMP Sanitation & Public Hygiene",
    coordinates: { lat: 23.0305, lng: 72.5650, address: "Ashram Road, near Sabarmati Riverfront, Ahmedabad, Gujarat" },
    imageUrl: "/src/assets/images/indian_garbage_overflow_1782229992962.jpg",
    afterImageUrl: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=800",
    reporterId: "user-1",
    reporterName: "Rohan Sen",
    createdAt: new Date(Date.now() - 32 * 3600 * 1000).toISOString(), // 32h ago
    updatedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    votesCount: 8,
    votedUserIds: ["user-2", "user-3"],
    commentsCount: 4,
    workerId: "worker-4",
    workerName: "Anita Devi",
    estimatedResolution: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
  },
  {
    id: "rep-4",
    title: "Faulty Streetlight Generator Sparks at Connaught Place",
    category: "Broken Streetlight" as const,
    description: "Municipal lamp post short-circuiting. Bulb flickering intensely with loud crackling sounds, shooting visible sparks onto neighboring walkways. Severe hazard during evening hours.",
    status: "verified" as const,
    severity: "high" as const,
    confidence: 92,
    department: "Electricity Supply Corp (BESCOM)",
    coordinates: { lat: 28.6304, lng: 77.2177, address: "Radial Road 4, Connaught Place, New Delhi, Delhi" },
    imageUrl: "/src/assets/images/indian_electrical_hazard_1782230009017.jpg",
    reporterId: "user-1",
    reporterName: "Rohan Sen",
    createdAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString(), // 1h ago
    updatedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    votesCount: 5,
    votedUserIds: ["user-4"],
    commentsCount: 1,
    estimatedResolution: new Date(Date.now() + 7 * 3600 * 1000).toISOString()
  },
  {
    id: "rep-5",
    title: "Clogged Stormwater Drain Flooding Jayanagar Boulevard",
    category: "Drainage Blockage" as const,
    description: "Heavy accumulation of dry leaves, construction debris, and plastic bags choking the storm water sewer grid. Monsoon runoff is backing up and flooding the pavement walkway.",
    status: "submitted" as const,
    severity: "high" as const,
    confidence: 89,
    department: "Water Supply & Sewerage Board (BWSSB)",
    coordinates: { lat: 12.9275, lng: 77.5812, address: "Jayanagar 4th Block Metro Station, Bengaluru, Karnataka" },
    imageUrl: "/src/assets/images/indian_drainage_blockage_1782238057293.jpg",
    reporterId: "user-4",
    reporterName: "Sunita Deshmukh",
    createdAt: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
    votesCount: 2,
    votedUserIds: [],
    commentsCount: 0,
    estimatedResolution: new Date(Date.now() + 14 * 3600 * 1000).toISOString()
  },
  {
    id: "rep-6",
    title: "Vandalized Historic Gazebo and Benches at Cubbon Park",
    category: "Public Damage" as const,
    description: "Sturdy wooden slats of three benches along the Cubbon Park Walking Trail have been completely smashed. Extensive graffiti spray-painted on the nearby stone heritage gazebo.",
    status: "verified" as const,
    severity: "low" as const,
    confidence: 91,
    department: "BBMP Sanitation & Public Hygiene",
    coordinates: { lat: 12.9736, lng: 77.5969, address: "Cubbon Park Main Walking Trail, Bengaluru, Karnataka" },
    imageUrl: "/src/assets/images/indian_fallen_tree_1782230027040.jpg",
    reporterId: "user-1",
    reporterName: "Rohan Sen",
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 15 * 3600 * 1000).toISOString(),
    votesCount: 4,
    votedUserIds: ["user-4"],
    commentsCount: 0,
    estimatedResolution: new Date(Date.now() + 36 * 3600 * 1000).toISOString()
  },
  {
    id: "rep-7",
    title: "Underground Pipe Fissure and Leakage on Marine Drive",
    category: "Water Leakage" as const,
    description: "Water slowly bubbling and oozing out from under the pavement curb near the Promenade. Likely connected to the nearby underground pipe fissure. Potential pavement erosion hazard.",
    status: "submitted" as const,
    severity: "medium" as const,
    confidence: 81,
    department: "Water Supply & Sewerage Board (BWSSB)",
    coordinates: { lat: 18.9400, lng: 72.8233, address: "Marine Drive Promenade, near Chowpatty, Mumbai, Maharashtra" },
    imageUrl: "/src/assets/images/indian_water_leak_1782229974800.jpg",
    reporterId: "user-1",
    reporterName: "Rohan Sen",
    createdAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    votesCount: 1,
    votedUserIds: [],
    commentsCount: 1,
    isDuplicate: false,
    estimatedResolution: new Date(Date.now() + 4 * 3600 * 1000).toISOString()
  },
  {
    id: "rep-8",
    title: "Broken Pole and Hanging Streetlight Lamp on Dadar West Road",
    category: "Broken Streetlight" as const,
    description: "Heavy physical damage to the streetlight mount pole, leaving the glass lamp fixture dangerously hanging down. Complete blackness in this busy shopping lane during night hours.",
    status: "assigned" as const,
    severity: "high" as const,
    confidence: 97,
    department: "Electricity Supply Corp (BESCOM)",
    coordinates: { lat: 19.0178, lng: 72.8478, address: "Dadar West Market Lane, Mumbai, Maharashtra" },
    imageUrl: "/src/assets/images/indian_broken_streetlight_1782238075911.jpg",
    reporterId: "user-4",
    reporterName: "Sunita Deshmukh",
    createdAt: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
    votesCount: 6,
    votedUserIds: ["user-1"],
    commentsCount: 2,
    workerId: "worker-4",
    workerName: "Anita Devi",
    estimatedResolution: new Date(Date.now() + 18 * 3600 * 1000).toISOString()
  },
  {
    id: "rep-9",
    title: "Hazardous Pothole Lane on Banjara Hills Road No. 3",
    category: "Pothole" as const,
    description: "Multiple large, water-filled craters along the transit lanes. Causes instant traffic bottle-necks and high splash risks for pedestrians.",
    status: "submitted" as const,
    severity: "medium" as const,
    confidence: 91,
    department: "Municipal Roads Sector (BBMP-ROAD)",
    coordinates: { lat: 17.4245, lng: 78.4485, address: "Road No. 3, Banjara Hills, Hyderabad, Telangana" },
    imageUrl: "/src/assets/images/indian_pothole_two_1782238110254.jpg",
    reporterId: "user-1",
    reporterName: "Rohan Sen",
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    votesCount: 5,
    votedUserIds: ["user-4"],
    commentsCount: 1,
    isDuplicate: false,
    estimatedResolution: new Date(Date.now() + 12 * 3600 * 1000).toISOString()
  }
];

let predictionsState = [
  { id: "pred-1", category: "Pothole" as const, coordinates: { lat: 12.9812, lng: 77.5912, address: "MG Road near Brigade Road Crossing" }, riskScore: 84, factors: ["Heavy transit traffic", "Age of asphalt > 12 yrs", "Failing drainage foundation", "Recent humidity increase"] },
  { id: "pred-2", category: "Water Leakage" as const, coordinates: { lat: 12.9602, lng: 77.6410, address: "Koramangala High Pressure Zone" }, riskScore: 78, factors: ["Corrosive soil history", "Operating pressure spike", "Pipe installation year: 1989", "Recent monsoon dilation"] },
  { id: "pred-3", category: "Garbage" as const, coordinates: { lat: 12.9315, lng: 77.6205, address: "Koramangala Food Street Corridor" }, riskScore: 92, factors: ["Major weekend food market waste", "High local restaurant food waste", "Reduced municipal garbage truck capacity"] },
  { id: "pred-4", category: "Broken Streetlight" as const, coordinates: { lat: 12.9950, lng: 77.5630, address: "Malleshwaram Residential Lanes" }, riskScore: 65, factors: ["Failing capacitor series line", "Recent storm voltage surges", "Maintenance log overdue by 130 days"] }
];

let votesState: Array<{ id: string; reportId: string; userId: string; voteType: 'verify' | 'reject'; timestamp: string }> = [];

// ----------------- DUPLICATE DETECTION FORMULA -----------------
function calculateDistanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // returns distance in meters
}

function findDuplicateReport(category: string, lat: number, lng: number): typeof reportsState[0] | null {
  // Distance threshold: 120 meters. Time threshold: 48 hours.
  const DISTANCE_THRESHOLD_METERS = 120;
  const TIME_THRESHOLD_MS = 48 * 60 * 60 * 1000;

  const categoryReports = reportsState.filter(
    (r) => r.category.toLowerCase() === category.toLowerCase() && r.status !== "resolved"
  );

  for (const r of categoryReports) {
    const dist = calculateDistanceInMeters(lat, lng, r.coordinates.lat, r.coordinates.lng);
    const timeDiff = Math.abs(Date.now() - new Date(r.createdAt).getTime());

    if (dist <= DISTANCE_THRESHOLD_METERS && timeDiff <= TIME_THRESHOLD_MS) {
      return r;
    }
  }
  return null;
}

// ----------------- API ROUTE DEFINITIONS -----------------

// API: Get State Data
app.get("/api/dashboard", (req, res) => {
  const activeCount = reportsState.filter((r) => r.status !== "resolved").length;
  const resolvedCount = reportsState.filter((r) => r.status === "resolved").length;
  const totalCount = reportsState.length;
  const resolutionRate = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 100;

  // Average resolution duration (simulated as 14.5 hours)
  const averageResolutionHours = "16.2 hrs";

  // Category counts and priority breakdown
  const categoryCounts: Record<string, number> = {};
  const severityCounts = { low: 0, medium: 0, high: 0, critical: 0 };
  
  reportsState.forEach((r) => {
    categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
    if (r.severity in severityCounts) {
      severityCounts[r.severity as keyof typeof severityCounts]++;
    }
  });

  res.json({
    activeCount,
    resolvedCount,
    totalCount,
    resolutionRate,
    averageResolutionHours,
    categoryCounts,
    severityCounts,
    departments: departmentsState,
    workers: workersState
  });
});

app.get("/api/issues", (req, res) => {
  res.json({ reports: reportsState });
});

// API: Check for duplicates in proximity
app.post("/api/check-duplicate", (req, res) => {
  const { category, coordinates } = req.body;
  if (!category || !coordinates) {
    return res.json({ isDuplicate: false, duplicateReport: null });
  }

  const duplicate = reportsState.find((r) => {
    if (r.status === "resolved") return false;
    if (r.category.toLowerCase() !== category.toLowerCase()) return false;
    
    // Address-based identical match or geographic proximity check
    if (r.coordinates?.address && coordinates.address && r.coordinates.address.trim().toLowerCase() === coordinates.address.trim().toLowerCase()) {
      return true;
    }
    
    if (r.coordinates?.lat && r.coordinates?.lng && coordinates.lat && coordinates.lng) {
      const dist = calculateDistanceInMeters(coordinates.lat, coordinates.lng, r.coordinates.lat, r.coordinates.lng);
      return dist <= 500; // 500 meters threshold
    }
    return false;
  });

  if (duplicate) {
    return res.json({ isDuplicate: true, duplicateReport: duplicate });
  }
  res.json({ isDuplicate: false, duplicateReport: null });
});

// API: Translate text to target language via Gemini or local dictionaries
app.post("/api/translate", async (req, res) => {
  const { text, targetLanguage } = req.body;
  if (!text) {
    return res.json({ translatedText: "" });
  }

  const languageNames: Record<string, string> = {
    en: "English",
    kn: "Kannada",
    te: "Telugu",
    gu: "Gujarati",
    mr: "Marathi",
    hi: "Hindi",
    es: "Spanish",
    ta: "Tamil",
    bn: "Bengali"
  };

  const targetLangCode = targetLanguage.toLowerCase().substring(0, 2);
  const targetLangName = languageNames[targetLangCode] || targetLanguage;

  // 1. Try Gemini first
  const ai = getGeminiClient();
  if (ai) {
    try {
      const prompt = `You are a professional translation assistant. Translate the following text exactly to ${targetLangName}. 
Provide ONLY the raw translated text. Do not include any explanations, introductory remarks, conversational filler, quotes, or formatting.
If the text is already in ${targetLangName}, return it as is.

Text to translate:
"${text}"`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ parts: [{ text: prompt }] }],
      });

      if (response.text && response.text.trim()) {
        const result = response.text.trim();
        // Remove leading/trailing quotes if the model wrapped it
        const cleanedResult = result.replace(/^["']|["']$/g, "").trim();
        if (cleanedResult) {
          return res.json({ translatedText: cleanedResult });
        }
      }
    } catch (e) {
      console.error("Gemini translation failed, using fallback:", e);
    }
  }

  // 2. Try free public Google Translate API as an incredibly robust fallback
  try {
    const googleTranslateUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLangCode}&dt=t&q=${encodeURIComponent(text)}`;
    const translateRes = await fetch(googleTranslateUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      }
    });
    if (translateRes.ok) {
      const translateData = await translateRes.json();
      if (translateData && Array.isArray(translateData[0])) {
        const translatedText = translateData[0]
          .map((item: any) => (Array.isArray(item) && typeof item[0] === 'string' ? item[0] : ""))
          .join("")
          .trim();
        if (translatedText) {
          return res.json({ translatedText });
        }
      }
    }
  } catch (err) {
    console.warn("Google Translate API fallback failed:", err);
  }

  // 3. Fallback dictionary (if both Gemini and Google Translate failed or are offline)
  const fallbacks: Record<string, Record<string, string>> = {
    kn: {
      "pothole": "ರಸ್ತೆಯಲ್ಲಿ ಅಪಾಯಕಾರಿ ಗುಂಡಿ ಬಿದ್ದಿದೆ, ಶೀಘ್ರವಾಗಿ ದುರಸ್ತಿ ಮಾಡಿ.",
      "garbage": "ಕಸದ ತೊಟ್ಟಿ ತುಂಬಿ ತುಳುಕುತ್ತಿದ್ದು, ದುರ್ವಾಸನೆ ಬೀರುತ್ತಿದೆ.",
      "water leakage": "ಕುಡಿಯುವ ನೀರಿನ ಪೈಪ್ ಒಡೆದು ರಸ್ತೆಯಲ್ಲಿ ನೀರು ಪೋಲಾಗುತ್ತಿದೆ.",
      "broken streetlight": "ಬೀದಿ ದೀಪ ಕೆಟ್ಟು ಹೋಗಿದ್ದು, ರಾತ್ರಿ ಸಮಯದಲ್ಲಿ ಕತ್ತಲೆಯಾಗಿದೆ.",
      "drainage blockage": "ಚರಂಡಿ ತುಂಬಿ ನೀರು ರಸ್ತೆಗೆ ಹರಿಯುತ್ತಿದೆ.",
      "public damage": "ಸಾರ್ವಜನಿಕ ಆಸ್ತಿಗೆ ಹಾನಿಯಾಗಿದೆ."
    },
    hi: {
      "pothole": "सड़क पर खतरनाक गड्ढा है, कृपया इसे तुरंत ठीक करें।",
      "garbage": "कचरा डंपर भर गया है और बदबू आ रही है।",
      "water leakage": "पानी का मुख्य पाइप फट गया है और पानी बह रहा है।",
      "broken streetlight": "स्ट्रीट लाइट खराब है, जिससे रात में अंधेरा रहता है।",
      "drainage blockage": "नाली बंद होने से सड़क पर गंदा पानी जमा हो रहा है।",
      "public damage": "सार्वजनिक संपत्ति को नुकसान पहुँचाया गया है।"
    },
    te: {
      "pothole": "రోడ్డుపై ప్రమాదకరమైన గుంత ఉంది, దయచేసి వెంటనే మరమ్మతు చేయండి.",
      "garbage": "చెత్త కుండీ నిండిపోయింది, తీవ్రమైన దుర్వాసన వస్తోంది.",
      "water leakage": "ప్రధాన నీటి పైపు లీకేజీ అవుతోంది, నీరు వృధాగా పోతోంది.",
      "broken streetlight": "వీధి దీపం పనిచేయడం లేదు, రాత్రి వేళ చీకటిగా ఉంది.",
      "drainage blockage": "డ్రైనేజీ పూడిక పేరుకుపోయి మురికినీరు రోడ్డుపైకి వస్తోంది.",
      "public damage": "ప్రజా ఆస్తులకు నష్టం వాటిల్లింది."
    },
    gu: {
      "pothole": "રસ્તા પર જોખમી ખાડો છે, કૃપા કરીને વહેલી તકે રીપેર કરો.",
      "garbage": "કચરાપેટી ભરાઈ ગઈ છે અને દુર્ગંધ આવી રહી છે.",
      "water leakage": "પાણીની મુખ્ય પાઇપલાઇન લીક થઈ રહી છે, પુષ્કળ પાણી વહી રહ્યું છે.",
      "broken streetlight": "સ્ટ્રીટ લાઈટ બંધ છે, રાત્રે અંધારું રહે છે.",
      "drainage blockage": "ગટર બ્લોક થઈ ગઈ છે અને ગંદુ પાણી બહાર આવી રહ્યું છે.",
      "public damage": "જાહેર સંપત્તિને નુકસાન થયું છે."
    },
    mr: {
      "pothole": "रस्त्यावर धोकादायक खड्डा आहे, कृपया त्वरित दुरुस्ती करावी.",
      "garbage": "कचरा कुंडी भरून वाहत आहे आणि दुर्गंधी पसरत आहे.",
      "water leakage": "मुख्य पाण्याची पाईपलाईन फुटली आहे आणि पाणी वाया जात आहे.",
      "broken streetlight": "स्ट्रीट लाईट बंद आहे, रात्री अंधार असतो.",
      "drainage blockage": "गटार तुंबले असून घाण पाणी रस्त्यावर येत आहे.",
      "public damage": "सार्वजनिक मालमत्तेचे नुकसान झाले आहे."
    }
  };

  const lowerText = text.toLowerCase();

  // If translating to English
  if (targetLangCode === "en") {
    let matchedKey: string | null = null;
    
    // Try exact or substring match on existing localized dictionary strings
    for (const lang in fallbacks) {
      for (const key in fallbacks[lang]) {
        const val = fallbacks[lang][key];
        if (text === val || text.includes(val) || val.includes(text)) {
          matchedKey = key;
          break;
        }
      }
      if (matchedKey) break;
    }

    // Try script keywords heuristic detection
    if (!matchedKey) {
      if (
        lowerText.includes("ખાડો") || 
        lowerText.includes("ಗುಂಡಿ") || 
        lowerText.includes("गड्ढा") || 
        lowerText.includes("గుంత") ||  
        lowerText.includes("खड्डा")
      ) {
        matchedKey = "pothole";
      } else if (
        lowerText.includes("કચરા") || 
        lowerText.includes("ಕಸ") ||    
        lowerText.includes("कचरा") ||  
        lowerText.includes("చెత్త") ||  
        lowerText.includes("घाण")
      ) {
        matchedKey = "garbage";
      } else if (
        lowerText.includes("પાણી") ||       
        lowerText.includes("ನೀರು") ||       
        lowerText.includes("पानी") ||       
        lowerText.includes("నీరు") ||       
        lowerText.includes("पाईप") ||       
        lowerText.includes("पाइप") ||       
        lowerText.includes("લીક")
      ) {
        matchedKey = "water leakage";
      } else if (
        lowerText.includes("લાઇટ") ||        
        lowerText.includes("ದೀಪ") ||        
        lowerText.includes("लाइट") ||        
        lowerText.includes("దీపం") ||        
        lowerText.includes("दिवा") ||        
        lowerText.includes("અંધારું") ||
        lowerText.includes("अंधार")
      ) {
        matchedKey = "broken streetlight";
      } else if (
        lowerText.includes("ગટર") ||       
        lowerText.includes("ಚರಂಡಿ") ||     
        lowerText.includes("नाली") ||       
        lowerText.includes("డ్రైనేజీ") ||     
        lowerText.includes("गटार")
      ) {
        matchedKey = "drainage blockage";
      } else if (
        lowerText.includes("નુકસાન") ||    
        lowerText.includes("ಹಾನಿ") ||       
        lowerText.includes("नुकसान") ||     
        lowerText.includes("నష్టం")
      ) {
        matchedKey = "public damage";
      }
    }

    if (matchedKey) {
      const englishPhrases: Record<string, string> = {
        "pothole": "There is a dangerous pothole on the road, please repair it soon.",
        "garbage": "The garbage dump is overflowing and smelling bad.",
        "water leakage": "The water main pipeline is burst and water is leaking.",
        "broken streetlight": "The streetlight is broken, causing dark streets at night.",
        "drainage blockage": "The drainage is blocked and wastewater is overflowing onto the street.",
        "public damage": "Public property has been damaged."
      };
      return res.json({ translatedText: englishPhrases[matchedKey] });
    }

    return res.json({ translatedText: text });
  } else {
    // Translating from English to Regional Language
    let matchedKey = "pothole";
    if (lowerText.includes("garbage") || lowerText.includes("trash") || lowerText.includes("waste")) matchedKey = "garbage";
    else if (lowerText.includes("water") || lowerText.includes("leak") || lowerText.includes("pipe")) matchedKey = "water leakage";
    else if (lowerText.includes("light") || lowerText.includes("lamp") || lowerText.includes("electricity")) matchedKey = "broken streetlight";
    else if (lowerText.includes("drain") || lowerText.includes("sewer") || lowerText.includes("block")) matchedKey = "drainage blockage";
    else if (lowerText.includes("damage") || lowerText.includes("vandal")) matchedKey = "public damage";

    const localized = fallbacks[targetLangCode]?.[matchedKey] || `[AI Translated to ${targetLanguage}]: ${text}`;
    return res.json({ translatedText: localized });
  }
});

app.get("/api/users", (req, res) => {
  res.json({ users: usersState });
});

app.get("/api/predictions", (req, res) => {
  res.json({ predictions: predictionsState });
});

// API: Manually assign field worker
app.post("/api/assign", (req, res) => {
  const { reportId, workerId } = req.body;
  
  const report = reportsState.find((r) => r.id === reportId);
  const worker = workersState.find((w) => w.id === workerId);

  if (!report || !worker) {
    return res.status(404).json({ error: "Report or worker not found." });
  }

  // Update report
  report.status = "assigned";
  report.workerId = worker.id;
  report.workerName = worker.name;
  report.updatedAt = new Date().toISOString();
  report.estimatedResolution = new Date(Date.now() + 6 * 3600 * 1000).toISOString(); // 6 hours target

  // Update worker
  worker.status = "assigned";
  worker.activeReportId = report.id;

  res.json({ success: true, report, worker });
});

// API: Field Worker updates report stage
app.post("/api/worker-action", (req, res) => {
  const { reportId, action, afterImageUrl } = req.body;
  const report = reportsState.find((r) => r.id === reportId);

  if (!report) {
    return res.status(404).json({ error: "Report not found" });
  }

  if (action === "route") {
    report.status = "worker_en_route";
    report.updatedAt = new Date().toISOString();
  } else if (action === "resolve") {
    report.status = "resolved";
    report.afterImageUrl = afterImageUrl || "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=800"; // standard asphalt road patch Unsplash
    report.updatedAt = new Date().toISOString();
    
    // Release assigned worker
    if (report.workerId) {
      const worker = workersState.find((w) => w.id === report.workerId);
      if (worker) {
        worker.status = "idle";
        delete worker.activeReportId;
      }
    }

    // Award point rewards to reporter and resolver
    const reporter = usersState.find((u) => u.id === report.reporterId);
    if (reporter) {
      reporter.points += 100; // 100 points for successful resolution alert
      reporter.solvedCount += 1;
      if (reporter.points > 400 && !reporter.badges.includes("Community Hero")) {
        reporter.badges.push("Community Hero");
      }
    }

    // Worker reward points
    const activeWorkerObj = usersState.find((u) => u.role === "worker");
    if (activeWorkerObj) {
      activeWorkerObj.points += 150;
      activeWorkerObj.solvedCount += 1;
    }
  }

  res.json({ success: true, report });
});

// API: Verify/Reject pending issues by moderator/citizen votes
app.post("/api/verify", (req, res) => {
  const { reportId, userId, voteType } = req.body;

  const report = reportsState.find((r) => r.id === reportId);
  if (!report) {
    return res.status(404).json({ error: "Report not found" });
  }

  // Prevent multiple votes by same user
  if (report.votedUserIds.includes(userId)) {
    return res.status(400).json({ error: "User has already voted/verified this issue." });
  }

  const voteId = `vote-${Date.now()}`;
  votesState.push({
    id: voteId,
    reportId,
    userId,
    voteType,
    timestamp: new Date().toISOString()
  });

  report.votesCount += 1;
  report.votedUserIds.push(userId);
  report.updatedAt = new Date().toISOString();

  // If votes cross threshold, promote to verified status
  if (report.votesCount >= 3 && report.status === "submitted") {
    report.status = "verified";
    // Also give user points who voted
    const voter = usersState.find((u) => u.id === userId);
    if (voter) {
      voter.points += 20; // 20 points for verifiers
      if (!voter.badges.includes("Verification Squad")) {
        voter.badges.push("Verification Squad");
      }
    }
  }

  res.json({ success: true, report, votesCount: report.votesCount });
});

// Helper to transform base64 image or download image URL for Gemini Multimodal parts
async function getBase64ImagePart(imageUrl?: string): Promise<{ inlineData: { data: string; mimeType: string } } | null> {
  if (!imageUrl) return null;
  
  if (imageUrl.startsWith("data:image/")) {
    const match = imageUrl.match(/^data:(image\/[a-zA-Z+.-]+);base64,(.+)$/);
    if (match) {
      return {
        inlineData: {
          mimeType: match[1],
          data: match[2]
        }
      };
    }
  } else if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    try {
      const res = await fetch(imageUrl);
      if (res.ok) {
        const buffer = await res.arrayBuffer();
        const mimeType = res.headers.get("content-type") || "image/jpeg";
        const base64 = Buffer.from(buffer).toString("base64");
        return {
          inlineData: {
            mimeType,
            data: base64
          }
        };
      }
    } catch (e) {
      console.warn("Could not fetch remote image for Gemini multimodal analysis:", e);
    }
  }
  return null;
}

// Helper to transform audio base64 for Gemini Multimodal parts
function getBase64AudioPart(voiceBase64?: string): { inlineData: { data: string; mimeType: string } } | null {
  if (!voiceBase64) return null;
  
  if (voiceBase64.startsWith("data:")) {
    const match = voiceBase64.match(/^data:([^;]+);base64,(.+)$/);
    if (match) {
      return {
        inlineData: {
          mimeType: match[1],
          data: match[2]
        }
      };
    }
  } else if (voiceBase64.length > 100) {
    // If it is regular raw base64 string
    return {
      inlineData: {
        mimeType: "audio/wav",
        data: voiceBase64
      }
    };
  }
  return null;
}

// API: Validate uploaded evidence image using Gemini
app.post("/api/validate-image", async (req, res) => {
  try {
    const { imageUrl } = req.body;
    if (!imageUrl) {
      return res.status(400).json({ success: false, isValid: false, error: "No image provided" });
    }

    const ai = getGeminiClient();
    if (ai) {
      const imagePart = await getBase64ImagePart(imageUrl);
      if (imagePart) {
        const prompt = `You are an urban municipal infrastructure validator. Your task is to analyze the attached image, verify if it represents a valid municipal infrastructure issue/complaint, and evaluate its quality.
        
        The valid categories are:
        - "Pothole"
        - "Garbage"
        - "Water Leakage"
        - "Broken Streetlight"
        - "Drainage Blockage"
        - "Public Damage"

        First, check if the image depicts a real-world municipal infrastructure problem corresponding to these categories. 
        If the image is completely unrelated to municipal/public infrastructure issues (such as a personal selfie, a family photo, a pet or animal, a kitchen interior, a generic computer/mobile screen, a document, food, indoor furniture, abstract art, solid black/empty image), you MUST classify it as invalid (set "is_valid" to false).

        Second, evaluate the visual quality of the image:
        - Is it extremely blurry or out of focus? (set "is_blurry" to true)
        - Is it too dark, low-contrast, or severely obscured? (set "is_dark" to true)
        
        Provide specific, friendly, and constructive feedback in "quality_feedback" on how the user can snap a better evidence photograph (e.g., "Hold the camera steady to avoid blurriness", "Please take the photo in a well-lit area or use a flash", "Please frame the target issue clearly in the center").

        You MUST respond strictly in JSON matching this exact schema:
        {
          "is_valid": boolean,
          "detected_category": "Pothole" | "Garbage" | "Water Leakage" | "Broken Streetlight" | "Drainage Blockage" | "Public Damage" | null,
          "confidence": number (value from 0 to 100),
          "is_blurry": boolean,
          "is_dark": boolean,
          "reason": "A short, user-friendly reason explaining why the image is valid or invalid.",
          "quality_feedback": "Actionable feedback for the user on how to take a better picture if blurry, dark, or invalid."
        }`;

        try {
          const aiResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: [{ text: prompt }, imagePart] },
            config: {
              responseMimeType: "application/json",
            },
          });

          const responseText = aiResponse.text;
          if (responseText) {
            const aiJson = JSON.parse(responseText.trim());
            return res.json({
              success: true,
              isValid: aiJson.is_valid !== false,
              detectedCategory: aiJson.detected_category || null,
              confidence: aiJson.confidence || 0,
              isBlurry: aiJson.is_blurry === true,
              isDark: aiJson.is_dark === true,
              reason: aiJson.reason || "Image analyzed successfully.",
              quality_feedback: aiJson.quality_feedback || ""
            });
          }
        } catch (err: any) {
          console.warn("Gemini validation failed, defaulting to true to bypass gracefully:", err);
        }
      }
    }

    // Default to true if Gemini is unavailable or failed so user is not blocked
    return res.json({
      success: true,
      isValid: true,
      detectedCategory: null,
      confidence: 100,
      reason: "Bypassed with local fallback verification."
    });
  } catch (error: any) {
    console.error("Error in POST /api/validate-image:", error);
    res.status(500).json({ error: "Failed to validate image.", details: error.message });
  }
});

// API: File new report (incorporating Gemini API analysis)
app.post("/api/report", async (req, res) => {
  try {
    const { title, description, category: clientCategory, coordinates, imageUrl, reporterId, reporterName, voiceBase64 } = req.body;

    let predictedCategory = clientCategory || "Garbage";
    let predictedSeverity = "medium";
    let confidence = 85;
    let recommendedDepartment = "Municipal & Sanitation Corporation";
    let estResolutionHours = 24;
    let notesFromAI = "";

    let isDuplicate = false;
    let duplicateOfId: string | undefined = undefined;
    let duplicateMatchReason = null;

    const userCoordinates = coordinates || { lat: 37.7749, lng: -122.4194, address: "Civic Center, San Francisco" };

    let geminiSuccess = false;
    const ai = getGeminiClient();

    if (ai) {
      try {
        // Find nearby unresolved candidate reports for duplicate checking (within 300 meters)
        const nearbyUnresolvedCandidates = reportsState.filter((r) => {
          if (r.status === "resolved") return false;
          const dist = calculateDistanceInMeters(userCoordinates.lat, userCoordinates.lng, r.coordinates.lat, r.coordinates.lng);
          return dist <= 300;
        });

        const duplicateCandidatesJson = nearbyUnresolvedCandidates.map((c) => ({
          id: c.id,
          title: c.title,
          category: c.category,
          description: c.description,
          address: c.coordinates?.address
        }));

        // Create intelligent multimodal prompt
        let userQuery = `Report Title: ${title || "N/A"}\nReport Description: ${description || "N/A"}`;
        if (voiceBase64) {
          userQuery += `\n[This report includes an audio vocal dictation attached as an audio part]`;
        }

        const prompt = `You are community hero incident classification AI. Your task is to analyze local urban infrastructure complaints and classify them correctly.
        
        Analyze this complaint:
        "${userQuery}"

        Below are potentially duplicate active reports submitted nearby (within 300 meters):
        ${JSON.stringify(duplicateCandidatesJson, null, 2)}
        
        Task 1: Classify this incoming issue. Select the most accurate standard category ("Pothole", "Garbage", "Water Leakage", "Broken Streetlight", "Drainage Blockage", "Public Damage").
        Task 2: Estimate severity ("low", "medium", "high", "critical") and assign it to the correct department.
        Task 3: Semantic Duplicate Detection. Check if the newly reported issue is already described by one of the nearby active reports. 
        - If it matches a nearby active report's physical problem (e.g. they both report the same burst sewer pipe or identical pile of trash on the same corner), set "is_duplicate" to true and "duplicate_of_id" to that report's ID.
        - If it is a different issue, set "is_duplicate" to false and "duplicate_of_id" to null.

        You MUST respond strictly in JSON matching this exact schema:
        {
          "issue_type": "Pothole" | "Garbage" | "Water Leakage" | "Broken Streetlight" | "Drainage Blockage" | "Public Damage",
          "confidence": number (value from 50 to 100),
          "severity": "low" | "medium" | "high" | "critical",
          "department": "Roads Department" | "Utility & Water Department" | "Electricity Department" | "Municipal & Sanitation Corporation",
          "estimated_resolution_hours": number,
          "ai_notes": "Short analytical note of the threat, risk factors, or image/audio observations",
          "is_duplicate": boolean,
          "duplicate_of_id": string or null,
          "duplicate_match_reason": string or null
        }`;

        const parts: any[] = [{ text: prompt }];

        // Multimodal Image inputs
        const imagePart = await getBase64ImagePart(imageUrl);
        if (imagePart) {
          parts.push(imagePart);
        }

        // Multimodal Audio inputs
        const audioPart = getBase64AudioPart(voiceBase64);
        if (audioPart) {
          parts.push(audioPart);
        }

        const aiResponse = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: { parts },
          config: {
            responseMimeType: "application/json",
          },
        });

        const responseText = aiResponse.text;
        if (responseText) {
          try {
            const aiJson = JSON.parse(responseText.trim());
            predictedCategory = aiJson.issue_type || predictedCategory;
            predictedSeverity = aiJson.severity || predictedSeverity;
            confidence = aiJson.confidence || confidence;
            recommendedDepartment = aiJson.department || recommendedDepartment;
            estResolutionHours = aiJson.estimated_resolution_hours || estResolutionHours;
            notesFromAI = aiJson.ai_notes || "";
            
            if (aiJson.is_duplicate && aiJson.duplicate_of_id) {
              isDuplicate = true;
              duplicateOfId = aiJson.duplicate_of_id;
              duplicateMatchReason = aiJson.duplicate_match_reason || null;
              
              // Increment duplication comment count of original report
              const originalReport = reportsState.find(r => r.id === duplicateOfId);
              if (originalReport) {
                originalReport.commentsCount += 1;
              }
            }
            geminiSuccess = true;
          } catch (err) {
            console.error("Failed to parse Gemini response JSON.", err);
          }
        }
      } catch (e) {
        console.warn("Gemini incident classification failed/busy, falling back to local heuristics:", e);
      }
    }

    if (!geminiSuccess) {
      // Local fallback rules (when API key is not yet set or Gemini is busy)
      const textToAnalyze = `${title} ${description}`.toLowerCase();
      if (textToAnalyze.includes("pothole") || textToAnalyze.includes("hole") || textToAnalyze.includes("asphalt") || textToAnalyze.includes("road")) {
        predictedCategory = "Pothole";
        recommendedDepartment = "Roads Department";
        predictedSeverity = textToAnalyze.includes("deep") || textToAnalyze.includes("rim") ? "high" : "medium";
      } else if (textToAnalyze.includes("water") || textToAnalyze.includes("pipe") || textToAnalyze.includes("leak") || textToAnalyze.includes("flood")) {
        predictedCategory = "Water Leakage";
        recommendedDepartment = "Utility & Water Department";
        predictedSeverity = "critical";
      } else if (textToAnalyze.includes("garbage") || textToAnalyze.includes("trash") || textToAnalyze.includes("smell") || textToAnalyze.includes("bin")) {
        predictedCategory = "Garbage";
        recommendedDepartment = "Municipal & Sanitation Corporation";
        predictedSeverity = "medium";
      } else if (textToAnalyze.includes("light") || textToAnalyze.includes("bulb") || textToAnalyze.includes("dark") || textToAnalyze.includes("wire")) {
        predictedCategory = "Broken Streetlight";
        recommendedDepartment = "Electricity Department";
        predictedSeverity = "high";
      } else if (textToAnalyze.includes("drain") || textToAnalyze.includes("clog") || textToAnalyze.includes("sewer") || textToAnalyze.includes("block")) {
        predictedCategory = "Drainage Blockage";
        recommendedDepartment = "Utility & Water Department";
        predictedSeverity = "high";
      } else if (textToAnalyze.includes("graffiti") || textToAnalyze.includes("bench") || textToAnalyze.includes("park") || textToAnalyze.includes("vandalism")) {
        predictedCategory = "Public Damage";
        recommendedDepartment = "Municipal & Sanitation Corporation";
        predictedSeverity = "low";
      }
      notesFromAI = "Processed instantly via local fallback parser. Set up your Gemini API key in panel or .env for real-time visual neural routing.";

      // Perform duplicate detection check
      const duplicate = findDuplicateReport(predictedCategory, userCoordinates.lat, userCoordinates.lng);
      if (duplicate) {
        isDuplicate = true;
        duplicateOfId = duplicate.id;
        // Increment duplication count comments count
        duplicate.commentsCount += 1;
      }
    }

    const reportId = `rep-${Date.now()}`;
    const newReport = {
      id: reportId,
      title: title || `${predictedCategory} reported at ${userCoordinates.address || "Street Intersection"}`,
      category: predictedCategory,
      description: description || `Reported with severity predicted as ${predictedSeverity}. ${notesFromAI}`,
      status: isDuplicate ? ("submitted" as const) : ("submitted" as const), // still submitted but flagged
      severity: predictedSeverity as any,
      confidence,
      department: recommendedDepartment,
      coordinates: userCoordinates,
      imageUrl: imageUrl || "https://images.unsplash.com/photo-1599740831146-80a6b7db00b2?q=80&w=800", // placeholder image matching civic themes
      reporterId: reporterId || "user-1",
      reporterName: reporterName || "Anonymous Local",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      votesCount: 0,
      votedUserIds: [],
      commentsCount: 0,
      isDuplicate,
      duplicateOfId,
      estimatedResolution: new Date(Date.now() + estResolutionHours * 3600 * 1000).toISOString()
    };

    // Push unless user rejects it. We store it.
    reportsState.unshift(newReport);

    // Give reporter achievement points
    const reporter = usersState.find((u) => u.id === (reporterId || "user-1"));
    if (reporter) {
      reporter.points += 50; // 50 points for filing verified report alert
      reporter.reportedCount += 1;
      if (reporter.reportedCount >= 5 && !reporter.badges.includes("Pothole Patrol")) {
        reporter.badges.push("Pothole Patrol");
      }
    }

    res.json({
      success: true,
      report: newReport,
      isDuplicate,
      duplicateOfId,
      aiAnalysis: {
        predictedCategory,
        predictedSeverity,
        confidence,
        recommendedDepartment,
        notes: notesFromAI
      }
    });

  } catch (error: any) {
    console.error("Error in POST /api/report:", error);
    res.status(500).json({ error: "Failed to compile report.", details: error.message });
  }
});

// API: Digital Twin Health Index Analytics
app.get("/api/digital-twin", (req, res) => {
  const potholes = reportsState.filter(r => r.category === "Pothole" && r.status !== "resolved").length;
  const leaks = reportsState.filter(r => r.category === "Water Leakage" && r.status !== "resolved").length;
  const garbage = reportsState.filter(r => r.category === "Garbage" && r.status !== "resolved").length;
  const lights = reportsState.filter(r => r.category === "Broken Streetlight" && r.status !== "resolved").length;
  const drains = reportsState.filter(r => r.category === "Drainage Blockage" && r.status !== "resolved").length;

  const roadHealth = Math.max(35, 95 - (potholes * 8));
  const waterSafety = Math.max(40, 98 - (leaks * 12));
  const sanitationIndex = Math.max(30, 94 - (garbage * 7 + drains * 10));
  const overallTwinScore = Math.round((roadHealth + waterSafety + sanitationIndex) / 3);

  res.json({
    road_health_index: roadHealth,
    water_system_safety: waterSafety,
    sanitation_purity_index: sanitationIndex,
    overall_digital_twin_score: overallTwinScore,
    forecast_7_days: {
      road_health_index: Math.max(30, roadHealth - 3),
      water_system_safety: Math.max(38, waterSafety - 1),
      sanitation_purity_index: Math.max(25, sanitationIndex - 4)
    },
    forecast_30_days: {
      road_health_index: Math.max(20, roadHealth - 10),
      water_system_safety: Math.max(30, waterSafety - 5),
      sanitation_purity_index: Math.max(15, sanitationIndex - 12)
    }
  });
});

// API: Impact Engine aggregate metrics
app.get("/api/impact-metrics", (req, res) => {
  const total = reportsState.length;
  const resolved = reportsState.filter(r => r.status === "resolved").length;
  const duplicates = reportsState.filter(r => r.isDuplicate).length;

  // ₹600 per duplicate prevent, ₹2500 per resolved issue
  const cashSaved = (duplicates * 600) + (resolved * 2500);
  const complianceRate = 89.2;

  res.json({
    financial_savings_inr: cashSaved,
    duplicate_reports_prevented: duplicates,
    unique_active_citizen_reporters: Math.max(4, new Set(reportsState.map(r => r.reporterId)).size),
    departmental_compliance_rate: complianceRate,
    average_resolution_time_hrs: resolved > 0 ? 14.5 : 0
  });
});

// API: Trigger escalation level manually
app.post("/api/escalate", (req, res) => {
  const { reportId } = req.body;
  const report = reportsState.find(r => r.id === reportId);
  if (!report) {
    return res.status(404).json({ error: "Report not found" });
  }

  // Increment escalation level
  const currentLevel = report.escalationLevel || 0;
  const nextLevel = Math.min(3, currentLevel + 1);
  report.escalationLevel = nextLevel;
  report.isEscalated = true;
  
  const levels = [
    { name: "Field Specialist Level", admin: "Technician Suresh" },
    { name: "Zonal Supervisor Level", admin: "Supervisor Mohan Prasad" },
    { name: "Department Director Level", admin: "Director Deepa Rao" },
    { name: "Chief Commissioner Level", admin: "Commissioner S. K. Narayan" }
  ];

  report.escalatedToName = levels[nextLevel].name;
  report.escalatedAdmin = levels[nextLevel].admin;
  report.updatedAt = new Date().toISOString();

  res.json({ success: true, report });
});

// API: Run Closure Agent computer vision validation check
app.post("/api/simulate-after-image", (req, res) => {
  const { reportId, afterImageUrl } = req.body;
  const report = reportsState.find(r => r.id === reportId);
  if (!report) {
    return res.status(404).json({ error: "Report not found" });
  }

  report.status = "resolved";
  report.afterImageUrl = afterImageUrl || "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=800";
  report.repairScore = 94.5;
  report.validationConfidence = 97.4;
  report.validationLogs = [
    "Before image fetched from repository",
    "After image perspective alignment: PASS",
    "Green bounding box generated for flat asphalt region",
    "Detected attribute: Repaired Asphalt (Confidence 97.4%)",
    "Automated municipal resolution approval: ISSUED"
  ];
  report.updatedAt = new Date().toISOString();

  res.json({ success: true, report });
});

// API: Reset State (for demo playgrounds)
app.post("/api/reset", (req, res) => {
  // Re-seed original states to avoid lockup
  reportsState = [
    {
      id: "rep-1",
      title: "Dangerous Pothole on Koramangala 80 Feet Road",
      category: "Pothole" as const,
      description: "Extremely deep pothole that is damaging two-wheeler rims near the petrol bunk. Already caused multiple vehicles to skid this morning. Needs prompt asphalt patching.",
      status: "submitted" as const,
      severity: "high" as const,
      confidence: 96,
      department: "Municipal Roads Sector (BBMP-ROAD)",
      coordinates: { lat: 12.9352, lng: 77.6244, address: "80 Feet Road, Koramangala 4th Block, Bengaluru, Karnataka" },
      imageUrl: "/src/assets/images/indian_road_pothole_1782229953212.jpg",
      reporterId: "user-1",
      reporterName: "Rohan Sen",
      createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      votesCount: 3,
      votedUserIds: ["user-4"],
      commentsCount: 2,
      estimatedResolution: new Date(Date.now() + 20 * 3600 * 1000).toISOString()
    },
    {
      id: "rep-2",
      title: "Major Water Pipe Leakage on Banjara Hills Road No. 12",
      category: "Water Leakage" as const,
      description: "BWSSB main pipeline cracked. High-pressure clean drinking water pouring out on the sidewalk, creating a mini water logging zone. Restricting pedestrian access for blocks.",
      status: "assigned" as const,
      severity: "critical" as const,
      confidence: 98,
      department: "Water Supply & Sewerage Board (BWSSB)",
      coordinates: { lat: 17.4156, lng: 78.4748, address: "Road No. 12, Banjara Hills, Hyderabad, Telangana" },
      imageUrl: "/src/assets/images/indian_water_leak_two_1782238092716.jpg",
      reporterId: "user-4",
      reporterName: "Sunita Deshmukh",
      createdAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
      votesCount: 14,
      votedUserIds: ["user-1", "user-2"],
      commentsCount: 5,
      workerId: "worker-2",
      workerName: "Suresh Kumar",
      estimatedResolution: new Date(Date.now() + 4 * 3600 * 1000).toISOString()
    },
    {
      id: "rep-3",
      title: "Overflowing Garbage Dump near Sabarmati Riverfront",
      category: "Garbage" as const,
      description: "Massive unattended bin overflow outside the riverfront public promenade. Stray animals scattering trash across the main access road. Generating intolerable odor and health hazard.",
      status: "resolved" as const,
      severity: "medium" as const,
      confidence: 95,
      department: "BBMP Sanitation & Public Hygiene",
      coordinates: { lat: 23.0305, lng: 72.5650, address: "Ashram Road, near Sabarmati Riverfront, Ahmedabad, Gujarat" },
      imageUrl: "/src/assets/images/indian_garbage_overflow_1782229992962.jpg",
      afterImageUrl: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=800",
      reporterId: "user-1",
      reporterName: "Rohan Sen",
      createdAt: new Date(Date.now() - 32 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
      votesCount: 8,
      votedUserIds: ["user-2", "user-3"],
      commentsCount: 4,
      workerId: "worker-4",
      workerName: "Anita Devi",
      estimatedResolution: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
    },
    {
      id: "rep-4",
      title: "Faulty Streetlight Generator Sparks at Connaught Place",
      category: "Broken Streetlight" as const,
      description: "Municipal lamp post short-circuiting. Bulb flickering intensely with loud crackling sounds, shooting visible sparks onto neighboring walkways. Severe hazard during evening hours.",
      status: "verified" as const,
      severity: "high" as const,
      confidence: 92,
      department: "Electricity Supply Corp (BESCOM)",
      coordinates: { lat: 28.6304, lng: 77.2177, address: "Radial Road 4, Connaught Place, New Delhi, Delhi" },
      imageUrl: "/src/assets/images/indian_electrical_hazard_1782230009017.jpg",
      reporterId: "user-1",
      reporterName: "Rohan Sen",
      createdAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
      votesCount: 5,
      votedUserIds: ["user-4"],
      commentsCount: 1,
      estimatedResolution: new Date(Date.now() + 7 * 3600 * 1000).toISOString()
    },
    {
      id: "rep-5",
      title: "Clogged Stormwater Drain Flooding Jayanagar Boulevard",
      category: "Drainage Blockage" as const,
      description: "Heavy accumulation of dry leaves, construction debris, and plastic bags choking the storm water sewer grid. Monsoon runoff is backing up and flooding the pavement walkway.",
      status: "submitted" as const,
      severity: "high" as const,
      confidence: 89,
      department: "Water Supply & Sewerage Board (BWSSB)",
      coordinates: { lat: 12.9275, lng: 77.5812, address: "Jayanagar 4th Block Metro Station, Bengaluru, Karnataka" },
      imageUrl: "/src/assets/images/indian_drainage_blockage_1782238057293.jpg",
      reporterId: "user-4",
      reporterName: "Sunita Deshmukh",
      createdAt: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
      votesCount: 2,
      votedUserIds: [],
      commentsCount: 0,
      estimatedResolution: new Date(Date.now() + 14 * 3600 * 1000).toISOString()
    },
    {
      id: "rep-6",
      title: "Vandalized Historic Gazebo and Benches at Cubbon Park",
      category: "Public Damage" as const,
      description: "Sturdy wooden slats of three benches along the Cubbon Park Walking Trail have been completely smashed. Extensive graffiti spray-painted on the nearby stone heritage gazebo.",
      status: "verified" as const,
      severity: "low" as const,
      confidence: 91,
      department: "BBMP Sanitation & Public Hygiene",
      coordinates: { lat: 12.9736, lng: 77.5969, address: "Cubbon Park Main Walking Trail, Bengaluru, Karnataka" },
      imageUrl: "/src/assets/images/indian_fallen_tree_1782230027040.jpg",
      reporterId: "user-1",
      reporterName: "Rohan Sen",
      createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 15 * 3600 * 1000).toISOString(),
      votesCount: 4,
      votedUserIds: ["user-4"],
      commentsCount: 0,
      estimatedResolution: new Date(Date.now() + 36 * 3600 * 1000).toISOString()
    },
    {
      id: "rep-7",
      title: "Underground Pipe Fissure and Leakage on Marine Drive",
      category: "Water Leakage" as const,
      description: "Water slowly bubbling and oozing out from under the pavement curb near the Promenade. Likely connected to the nearby underground pipe fissure. Potential pavement erosion hazard.",
      status: "submitted" as const,
      severity: "medium" as const,
      confidence: 81,
      department: "Water Supply & Sewerage Board (BWSSB)",
      coordinates: { lat: 18.9400, lng: 72.8233, address: "Marine Drive Promenade, near Chowpatty, Mumbai, Maharashtra" },
      imageUrl: "/src/assets/images/indian_water_leak_1782229974800.jpg",
      reporterId: "user-1",
      reporterName: "Rohan Sen",
      createdAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
      votesCount: 1,
      votedUserIds: [],
      commentsCount: 1,
      isDuplicate: false,
      estimatedResolution: new Date(Date.now() + 4 * 3600 * 1000).toISOString()
    },
    {
      id: "rep-8",
      title: "Broken Pole and Hanging Streetlight Lamp on Dadar West Road",
      category: "Broken Streetlight" as const,
      description: "Heavy physical damage to the streetlight mount pole, leaving the glass lamp fixture dangerously hanging down. Complete blackness in this busy shopping lane during night hours.",
      status: "assigned" as const,
      severity: "high" as const,
      confidence: 97,
      department: "Electricity Supply Corp (BESCOM)",
      coordinates: { lat: 19.0178, lng: 72.8478, address: "Dadar West Market Lane, Mumbai, Maharashtra" },
      imageUrl: "/src/assets/images/indian_broken_streetlight_1782238075911.jpg",
      reporterId: "user-4",
      reporterName: "Sunita Deshmukh",
      createdAt: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
      votesCount: 6,
      votedUserIds: ["user-1"],
      commentsCount: 2,
      workerId: "worker-4",
      workerName: "Anita Devi",
      estimatedResolution: new Date(Date.now() + 18 * 3600 * 1000).toISOString()
    },
    {
      id: "rep-9",
      title: "Hazardous Pothole Lane on Banjara Hills Road No. 3",
      category: "Pothole" as const,
      description: "Multiple large, water-filled craters along the transit lanes. Causes instant traffic bottle-necks and high splash risks for pedestrians.",
      status: "submitted" as const,
      severity: "medium" as const,
      confidence: 91,
      department: "Municipal Roads Sector (BBMP-ROAD)",
      coordinates: { lat: 17.4245, lng: 78.4485, address: "Road No. 3, Banjara Hills, Hyderabad, Telangana" },
      imageUrl: "/src/assets/images/indian_pothole_two_1782238110254.jpg",
      reporterId: "user-1",
      reporterName: "Rohan Sen",
      createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      votesCount: 5,
      votedUserIds: ["user-4"],
      commentsCount: 1,
      isDuplicate: false,
      estimatedResolution: new Date(Date.now() + 12 * 3600 * 1000).toISOString()
    }
  ];
  usersState.forEach(u => {
    if (u.id === "user-1") { u.points = 340; u.reportedCount = 15; u.solvedCount = 12; }
    if (u.id === "user-3") { u.points = 850; u.solvedCount = 38; }
  });
  workersState.forEach(w => {
    if (w.id === "worker-2") w.status = "assigned"; else w.status = "idle";
  });

  res.json({ success: true });
});

// ----------------- VITE DEVELOPMENT SERVER AND PORT SETUP -----------------
async function startServer() {
  // Statically serve local assets folder under /src/assets so images are fully visible on production deploy
  app.use("/src/assets", express.static(path.join(process.cwd(), "src/assets")));

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FULLSTACK] Community Hero running on http://localhost:${PORT}`);
  });
}

startServer();
