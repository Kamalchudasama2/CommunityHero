import React, { useState, useEffect } from "react";
import { 
  Camera, 
  MapPin, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  ShieldAlert, 
  TrendingUp, 
  User, 
  Award, 
  Layers, 
  Users, 
  ArrowRight, 
  Volume2, 
  Globe, 
  WifiOff, 
  QrCode, 
  RefreshCw, 
  Map as MapIcon, 
  Check, 
  FileText, 
  Plus, 
  Activity, 
  Zap, 
  UserCheck, 
  Search, 
  ChevronRight, 
  ThumbsUp, 
  Send,
  Droplet,
  Trash2,
  Lightbulb,
  Hammer,
  Play,
  X,
  UploadCloud
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from "recharts";
import { IssueReport, UserProfile, Department, Worker, PredictiveRiskPoint } from "./types";
import GoogleIssueMap from "./components/GoogleIssueMap";
import CameraModal from "./components/CameraModal";
import { onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import { auth, getUserProfile, syncUserProfile, getWorkspaceAccessToken } from "./firebase";
import AuthModal from "./components/AuthModal";
import Leaderboard from "./components/Leaderboard";
import { LogIn, LogOut } from "lucide-react";

const REGIONS = [
  {
    id: "bengaluru",
    name: "Karnataka (Bengaluru)",
    state: "Karnataka",
    languageCode: "kn",
    languageName: "ಕನ್ನಡ (Kannada)",
    mapCenter: { lat: 12.9716, lng: 77.5946 },
    defaultLocation: {
      lat: 12.9352,
      lng: 77.6244,
      address: "80 Feet Road, Koramangala 4th Block, Bengaluru, Karnataka"
    },
    voiceText: "ಇಂದಿರಾನಗರ ಡಬಲ್ ರೋಡ್ ಬಳಿ ನೀರಿನ ಪೈಪ್ ಒಡೆದು ರಸ್ತೆಯಲ್ಲಾ ನೀರು ತುಂಬಿ ಹರಿಯುತ್ತಿದೆ.",
    voiceTitle: "ಇಂದಿರಾನಗರ ನೀರಿನ ಸೋರಿಕೆ",
    voiceDesc: "ಇಂದಿರಾನಗರ ಡಬಲ್ ರೋಡ್ ಬಳಿ ಮುಖ್ಯ ನೀರಿನ ಪೈಪ್ ಒಡೆದು ರಸ್ತೆಯಲ್ಲಾ ನೀರು ತುಂಬಿ ಹರಿಯುತ್ತಿದೆ ಮತ್ತು ಸಂಚಾರಕ್ಕೆ ತೊಂದರೆಯಾಗಿದೆ.",
    voiceTitleEn: "Indiranagar Water Leak",
    voiceDescEn: "A major water supply pipeline has burst near Indiranagar Double Road, flooding the street and disrupting transit flow."
  },
  {
    id: "hyderabad",
    name: "Telangana (Hyderabad)",
    state: "Telangana",
    languageCode: "te",
    languageName: "తెలుగు (Telugu)",
    mapCenter: { lat: 17.3850, lng: 78.4867 },
    defaultLocation: {
      lat: 17.4156,
      lng: 78.4748,
      address: "Road No. 12, Banjara Hills, Hyderabad, Telangana"
    },
    voiceText: "బంజారాహిల్స్ రోడ్డుపై తీవ్రమైన మంచినీటి పైపు లీకేజీ వల్ల కాలినడక దారి అంతా నీటితో మునిగిపోయింది.",
    voiceTitle: "బంజారాహిల్స్ నీటి లీకేజీ",
    voiceDesc: "బంజారాహిల్స్ రోడ్డుపై తీవ్రమైన మంచినీటి పైపు లీకేజీ వల్ల కాలినడక దారి అంతా నీటితో మునిగిపోయింది. వెంటనే పరిష్కరించండి.",
    voiceTitleEn: "Banjara Hills Water Leak",
    voiceDescEn: "Severe clean drinking water pipeline leakage on Banjara Hills road, flooding the entire walking pathway and pavement."
  },
  {
    id: "ahmedabad",
    name: "Gujarat (Ahmedabad)",
    state: "Gujarat",
    languageCode: "gu",
    languageName: "ગુજરાતી (Gujarati)",
    mapCenter: { lat: 23.0225, lng: 72.5714 },
    defaultLocation: {
      lat: 23.0305,
      lng: 72.5650,
      address: "Ashram Road, near Sabarmati Riverfront, Ahmedabad, Gujarat"
    },
    voiceText: "આશ્રમ રોડ પાસે નદી કિનારે મોટો પાણીનો પાઇપ ફાટ્યો છે, જેના કારણે બધે પાણી ભરાઈ ગયું છે.",
    voiceTitle: "આશ્રમ રોડ પાણી લીકેજ",
    voiceDesc: "આશ્રમ રોડ પાસે નદી કિનારે મોટો પાણીનો પાઇપ ફાટ્યો છે, જેના કારણે બધે પાણી ભરાઈ ગયું છે અને વાહનવ્યવહાર ખોરવાયો છે.",
    voiceTitleEn: "Ashram Road Water Leak",
    voiceDescEn: "A large water pipeline has burst near Sabarmati Riverfront on Ashram Road, causing substantial waterlogging and slowing traffic."
  },
  {
    id: "mumbai",
    name: "Maharashtra (Mumbai)",
    state: "Maharashtra",
    languageCode: "mr",
    languageName: "मराठी (Marathi)",
    mapCenter: { lat: 19.0760, lng: 72.8777 },
    defaultLocation: {
      lat: 18.9400,
      lng: 72.8233,
      address: "Marine Drive Promenade, near Chowpatty, Mumbai, Maharashtra"
    },
    voiceText: "मरीन ड्राईव्ह परिसरात मुख्य पाणी वाहिनी फुटल्याने रस्त्यावर मोठ्या प्रमाणात पाणी साठले आहे.",
    voiceTitle: "मरीन ड्राईव्ह पाणी गळती",
    voiceDesc: "मरीन ड्राईव्ह परिसरात मुख्य पाणी वाहिनी फुटल्याने रस्त्यावर मोठ्या प्रमाणात पाणी साठले आहे. नागरिकांना पायदळ जाणे अशक्य झाले आहे.",
    voiceTitleEn: "Marine Drive Water Leak",
    voiceDescEn: "The main water pipeline burst near the Marine Drive Promenade, accumulating massive amounts of water. Impassable for pedestrians."
  },
  {
    id: "delhi",
    name: "Delhi NCR",
    state: "Delhi",
    languageCode: "hi",
    languageName: "हिन्दी (Hindi)",
    mapCenter: { lat: 28.6139, lng: 77.2090 },
    defaultLocation: {
      lat: 28.6304,
      lng: 77.2177,
      address: "Radial Road 4, Connaught Place, New Delhi, Delhi"
    },
    voiceText: "कनॉट प्लेस के पास मुख्य जल आपूर्ति पाइप फटने से सड़क पर पानी भर गया है।",
    voiceTitle: "कनॉट प्लेस वॉटर लीक",
    voiceDesc: "कनॉट प्लेस के पास मुख्य जल आपूर्ति पाइप फटने से सड़क पर पानी भर गया है। पानी की बर्बादी रोकने के लिए कृपया इसे तुरंत ठीक करें।",
    voiceTitleEn: "Connaught Place Water Leak",
    voiceDescEn: "A primary water supply pipe burst near Connaught Place Radial Road 4, flooding the road completely. Action needed to save water."
  },
  {
    id: "national_en",
    name: "National Portal (English)",
    state: "All India",
    languageCode: "en",
    languageName: "English (National)",
    mapCenter: { lat: 20.5937, lng: 78.9629 },
    defaultLocation: {
      lat: 12.9716,
      lng: 77.5946,
      address: "National Highways Division Head Office, India"
    },
    voiceText: "There is a major water pipeline burst spilling millions of liters onto the sidewalk transit bypass corridor.",
    voiceTitle: "National Corridor Leak",
    voiceDesc: "There is a major water pipeline burst spilling millions of liters onto the sidewalk transit bypass corridor. Needs urgent repair.",
    voiceTitleEn: "National Corridor Leak",
    voiceDescEn: "There is a major water pipeline burst spilling millions of liters onto the sidewalk transit bypass corridor. Needs urgent repair."
  }
];

export const REGIONAL_TWIN_SECTORS: Record<string, {
  cityName: string;
  overallScore: number;
  roadHealth: number;
  waterSafety: number;
  sanitationPurity: number;
  advisories: { type: string; bg: string; text: string; message: string }[];
  roads: {
    title: string;
    description: string;
    sector: string;
    criticalVal: number;
    nominalVal: number;
    warningVal: number;
  }[];
  water: {
    title: string;
    description: string;
    sector: string;
    criticalVal: number;
    nominalVal: number;
    stableVal: number;
  }[];
  garbage: {
    title: string;
    description: string;
    sector: string;
    blockedVal: number;
    nominalVal: number;
    clearVal: number;
  }[];
}> = {
  bengaluru: {
    cityName: "Bengaluru",
    overallScore: 85,
    roadHealth: 84,
    waterSafety: 92,
    sanitationPurity: 78,
    advisories: [
      { type: "Erosion", bg: "bg-red-100 text-red-800 border-red-200", text: "Erosion", message: "Monsoon saturation warning active near Koramangala block sector 4." },
      { type: "Pressure", bg: "bg-amber-100 text-amber-800 border-amber-200", text: "Pressure", message: "Water static pressure spikes registered on Indiranagar lateral." }
    ],
    roads: [
      { sector: "Sector K-8: Koramangala 80ft Rd", title: "Koramangala 80ft Rd", description: "Heavy moisture retention & bus wear", criticalVal: 48, nominalVal: 95, warningVal: 71 },
      { sector: "Sector O-15: Outer Ring Rd", title: "Outer Ring Rd", description: "Heavy multi-axle freight loading stress", criticalVal: 55, nominalVal: 90, warningVal: 71 },
      { sector: "Sector A-3: MG Road Commercial corridor", title: "MG Road Commercial", description: "Normal light vehicle transit wear", criticalVal: 62, nominalVal: 92, warningVal: 82 }
    ],
    water: [
      { sector: "Sub-lateral IL-4: Indiranagar Zone", title: "Indiranagar Zone", description: "Registered spike on hydrologic pressure sensors", criticalVal: 6.8, nominalVal: 4.4, stableVal: 4.2 },
      { sector: "Main Trunk MDT-1: Central distribution conduit", title: "Central distribution conduit", description: "Normal arterial water movement stress", criticalVal: 5.8, nominalVal: 4.2, stableVal: 4.2 },
      { sector: "Whitefield Lateral WF-9: Technical area loop", title: "Technical area loop", description: "Nominal flow rate under residential supply schedule", criticalVal: 5.5, nominalVal: 3.9, stableVal: 3.9 }
    ],
    garbage: [
      { sector: "Storm Drain SD-2: Koramangala block", title: "Koramangala block drain", description: "Solid plastic blockage & low flow-velocity", blockedVal: 78, nominalVal: 12, clearVal: 15 },
      { sector: "Silt Inlet S-1: Outer Sector interceptor", title: "Outer Sector interceptor", description: "Pristine mechanical trash screen condition", blockedVal: 65, nominalVal: 15, clearVal: 15 },
      { sector: "Varthur Exit VE-3: Sluice system bypass", title: "Varthur Exit bypass", description: "Medium suspended particulate accumulation", blockedVal: 50, nominalVal: 40, clearVal: 40 }
    ]
  },
  hyderabad: {
    cityName: "Hyderabad",
    overallScore: 88,
    roadHealth: 87,
    waterSafety: 94,
    sanitationPurity: 83,
    advisories: [
      { type: "Erosion", bg: "bg-red-100 text-red-800 border-red-200", text: "Erosion", message: "Gradient and hill runoff erosion active near Banjara Hills Rd 12." },
      { type: "Overflow", bg: "bg-amber-100 text-amber-800 border-amber-200", text: "Overflow", message: "Construction debris clogging observed in Madhapur Drainage Channel." }
    ],
    roads: [
      { sector: "Sector BH-12: Banjara Hills Road No. 12", title: "Banjara Hills Rd 12", description: "Erosion due to gradient and hill runoff", criticalVal: 42, nominalVal: 91, warningVal: 68 },
      { sector: "Sector JH-2: Jubilee Hills Checkpost", title: "Jubilee Hills Checkpost", description: "High volume commuter traffic fatigue", criticalVal: 50, nominalVal: 89, warningVal: 68 },
      { sector: "Sector HIT-5: Hitec City Tech Corridor", title: "Hitec City Tech Corridor", description: "Premium reinforced asphalt slab condition", criticalVal: 65, nominalVal: 94, warningVal: 85 }
    ],
    water: [
      { sector: "Sub-lateral GH-3: Gachibowli Lateral", title: "Gachibowli Lateral", description: "Rapid corporate supply pressure surge", criticalVal: 7.2, nominalVal: 4.5, stableVal: 4.5 },
      { sector: "Main Trunk HMT-3: Krishna River supply conduit", title: "Krishna River conduit", description: "Nominal high-pressure water main transport", criticalVal: 6.0, nominalVal: 4.5, stableVal: 4.5 },
      { sector: "Secunderabad Sec-4: Cantonment Zone loop", title: "Cantonment Zone loop", description: "Low static load due to scheduled rationing", criticalVal: 5.2, nominalVal: 3.6, stableVal: 3.6 }
    ],
    garbage: [
      { sector: "Storm Drain MD-5: Madhapur Drainage Channel", title: "Madhapur Drainage Channel", description: "Construction debris and silt blockage", blockedVal: 81, nominalVal: 15, clearVal: 10 },
      { sector: "Silt Inlet K-2: KBR Park Perimeter grid", title: "KBR Park Perimeter grid", description: "Pristine leafy biomass filtration", blockedVal: 45, nominalVal: 10, clearVal: 10 },
      { sector: "Hussain Sagar Exit HS-1: Lake outfall gate", title: "Hussain Sagar Exit", description: "High industrial water hyacinth presence", blockedVal: 65, nominalVal: 55, clearVal: 55 }
    ]
  },
  ahmedabad: {
    cityName: "Ahmedabad",
    overallScore: 82,
    roadHealth: 81,
    waterSafety: 90,
    sanitationPurity: 75,
    advisories: [
      { type: "Moisture", bg: "bg-red-100 text-red-800 border-red-200", text: "Moisture", message: "Subgrade soil saturation alert active near Sabarmati Riverfront." },
      { type: "Silt", bg: "bg-amber-100 text-amber-800 border-amber-200", text: "Silt", message: "Kalupur Station storm drains experiencing high commercial silt load." }
    ],
    roads: [
      { sector: "Sector AR-3: Ashram Road riverside route", title: "Ashram Road route", description: "Subgrade soil saturation near Sabarmati", criticalVal: 45, nominalVal: 93, warningVal: 73 },
      { sector: "Sector SG-5: SG Highway bypass", title: "SG Highway bypass", description: "Heavy heavy-vehicle freight bypass friction", criticalVal: 52, nominalVal: 88, warningVal: 73 },
      { sector: "Sector CG-1: CG Road commercial walk", title: "CG Road commercial walk", description: "Recently resurfaced polymer-modified bitumen", criticalVal: 70, nominalVal: 96, warningVal: 88 }
    ],
    water: [
      { sector: "Sub-lateral NF-2: Naranpura lateral", title: "Naranpura lateral", description: "Extreme local residential demand head-loss", criticalVal: 6.5, nominalVal: 4.2, stableVal: 4.2 },
      { sector: "Main Trunk SM-1: Sabarmati intake pipeline", title: "Sabarmati intake", description: "High pressure arterial transmission loop", criticalVal: 5.9, nominalVal: 4.8, stableVal: 4.8 },
      { sector: "Satellite Loop ST-8: Residential overhead branch", title: "Satellite overhead branch", description: "Nominal steady pressure under gravity feed", criticalVal: 5.0, nominalVal: 3.5, stableVal: 3.5 }
    ],
    garbage: [
      { sector: "Storm Drain KL-9: Kalupur Station drain", title: "Kalupur Station drain", description: "High commercial plastic waste clogging", blockedVal: 84, nominalVal: 18, clearVal: 8 },
      { sector: "Silt Inlet RF-4: Riverfront promenade grid", title: "Riverfront promenade grid", description: "Very low silt accumulation, clean screens", blockedVal: 35, nominalVal: 8, clearVal: 8 },
      { sector: "Vasna Barrage VB-2: Outlet gate spillway", title: "Vasna Barrage spillway", description: "Medium municipal silt buildup", blockedVal: 55, nominalVal: 38, clearVal: 38 }
    ]
  },
  mumbai: {
    cityName: "Mumbai",
    overallScore: 79,
    roadHealth: 75,
    waterSafety: 88,
    sanitationPurity: 74,
    advisories: [
      { type: "Salinity", bg: "bg-red-100 text-red-800 border-red-200", text: "Salinity", message: "High saline humidity corrosion active along Marine Drive corridor." },
      { type: "Monsoon", bg: "bg-amber-100 text-amber-800 border-amber-200", text: "Monsoon", message: "Extremely high water accumulation danger near Dadar Pumping loop." }
    ],
    roads: [
      { sector: "Sector MD-1: Marine Drive Promenade", title: "Marine Drive", description: "High saline humidity corrosion & splash", criticalVal: 39, nominalVal: 92, warningVal: 82 },
      { sector: "Sector LBS-7: LBS Marg central corridor", title: "LBS Marg corridor", description: "Severe pothole development due to monsoons", criticalVal: 45, nominalVal: 85, warningVal: 82 },
      { sector: "Sector WE-2: Western Express Highway", title: "Western Express", description: "Highly resilient micro-surfacing concrete overlay", criticalVal: 68, nominalVal: 89, warningVal: 80 }
    ],
    water: [
      { sector: "Sub-lateral DP-4: Dadar Pumping loop", title: "Dadar Pumping loop", description: "Extreme water hammer on trunk valves", criticalVal: 7.9, nominalVal: 4.8, stableVal: 4.8 },
      { sector: "Main Trunk Tansa-2: Tansa lake main pipeline", title: "Tansa lake main", description: "Gigantic 1800mm gravity main supply pressure", criticalVal: 6.2, nominalVal: 5.1, stableVal: 5.1 },
      { sector: "Colaba Branch C-12: Heritage district loop", title: "Heritage district loop", description: "Stable pressure with aging cast-iron pipelines", criticalVal: 5.1, nominalVal: 3.8, stableVal: 3.8 }
    ],
    garbage: [
      { sector: "Storm Drain MH-3: Mithi River outfall channel", title: "Mithi River outfall", description: "High marine silt & solid waste blockage", blockedVal: 89, nominalVal: 20, clearVal: 12 },
      { sector: "Silt Inlet BKC-1: BKC central business block", title: "BKC business block", description: "Automated trash-rake screen interceptor", blockedVal: 40, nominalVal: 12, clearVal: 12 },
      { sector: "Love Grove LG-2: Worli outfall pumps", title: "Worli outfall pumps", description: "Severe sea-weed and organic matter clog", blockedVal: 70, nominalVal: 60, clearVal: 60 }
    ]
  },
  delhi: {
    cityName: "Delhi NCR",
    overallScore: 81,
    roadHealth: 79,
    waterSafety: 89,
    sanitationPurity: 75,
    advisories: [
      { type: "Congestion", bg: "bg-red-100 text-red-800 border-red-200", text: "Congestion", message: "Commuter transit wear warning active near Connaught Place Radial 4." },
      { type: "Silt", bg: "bg-amber-100 text-amber-800 border-amber-200", text: "Silt", message: "Najafgarh Drain inlet reporting heavy municipal silt blockage." }
    ],
    roads: [
      { sector: "Sector CP-4: Connaught Place Radial Road 4", title: "Connaught Place Radial 4", description: "High commercial commuter vehicular wear", criticalVal: 46, nominalVal: 94, warningVal: 70 },
      { sector: "Sector R-9: Ring Road arterial loop", title: "Ring Road loop", description: "Heavy transport trucks and bus wear fatigue", criticalVal: 50, nominalVal: 85, warningVal: 70 },
      { sector: "Sector KG-1: Kartavya Path VIP avenue", title: "Kartavya Path VIP", description: "Zero-defect micro-silica concrete paving", criticalVal: 72, nominalVal: 98, warningVal: 88 }
    ],
    water: [
      { sector: "Sub-lateral GK-2: Greater Kailash lateral", title: "Greater Kailash lateral", description: "High residential water pumping head spikes", criticalVal: 7.0, nominalVal: 4.3, stableVal: 4.3 },
      { sector: "Main Trunk YMT-1: Yamuna treatment main", title: "Yamuna treatment main", description: "Sustained water transmission pipeline load", criticalVal: 5.8, nominalVal: 4.6, stableVal: 4.6 },
      { sector: "Dwarka Sector DW-11: High-rise feeder loop", title: "Dwarka feeder loop", description: "Stable regulated hydraulic pressure", criticalVal: 5.0, nominalVal: 3.7, stableVal: 3.7 }
    ],
    garbage: [
      { sector: "Storm Drain ND-4: Najafgarh Drain inlet", title: "Najafgarh Drain inlet", description: "Extremely heavy municipal silt and garbage clogging", blockedVal: 85, nominalVal: 16, clearVal: 5 },
      { sector: "Silt Inlet L-3: Lutyens Delhi drainage grid", title: "Lutyens drainage grid", description: "Extremely clean leaves-only collection grates", blockedVal: 30, nominalVal: 5, clearVal: 5 },
      { sector: "Yamuna Outfall Y-2: Direct spillway gate", title: "Yamuna outfall gate", description: "High suspended fly-ash and toxic sludge", blockedVal: 60, nominalVal: 50, clearVal: 50 }
    ]
  }
};

export const getReportState = (r: IssueReport): string => {
  const address = (r.coordinates?.address || "").toLowerCase();
  if (address.includes("karnataka") || address.includes("bengaluru") || address.includes("bangalore") || address.includes("indiranagar") || address.includes("koramangala") || address.includes("malleshwaram") || address.includes("whitefield") || address.includes("jayanagar")) {
    return "Karnataka";
  }
  if (address.includes("telangana") || address.includes("hyderabad") || address.includes("banjara")) {
    return "Telangana";
  }
  if (address.includes("gujarat") || address.includes("ahmedabad") || address.includes("ashram") || address.includes("sabarmati")) {
    return "Gujarat";
  }
  if (address.includes("maharashtra") || address.includes("mumbai") || address.includes("marine drive") || address.includes("chowpatty")) {
    return "Maharashtra";
  }
  if (address.includes("delhi") || address.includes("connaught") || address.includes("radial")) {
    return "Delhi";
  }
  
  // fallback based on coordinates if available
  const lat = r.coordinates.lat;
  const lng = r.coordinates.lng;
  if (lat > 12.0 && lat < 13.5 && lng > 77.0 && lng < 78.0) return "Karnataka";
  if (lat > 17.0 && lat < 18.0 && lng > 78.0 && lng < 79.0) return "Telangana";
  if (lat > 22.5 && lat < 23.5 && lng > 72.0 && lng < 73.0) return "Gujarat";
  if (lat > 18.5 && lat < 19.5 && lng > 72.5 && lng < 73.5) return "Maharashtra";
  if (lat > 28.0 && lat < 29.0 && lng > 77.0 && lng < 78.0) return "Delhi";
  
  return "Karnataka"; // Default fallback
};

export const getReportNeighborhood = (r: IssueReport, state: string): string => {
  const address = (r.coordinates?.address || "").toLowerCase();
  if (state === "Karnataka") {
    if (address.includes("indiranagar")) return "Indiranagar";
    if (address.includes("koramangala")) return "Koramangala";
    if (address.includes("malleshwaram")) return "Malleshwaram";
    if (address.includes("whitefield")) return "Whitefield";
    if (address.includes("jayanagar")) return "Jayanagar";
    if (address.includes("mg road") || address.includes("cubbon") || address.includes("shivajinagar")) return "Shivajinagar/MG Road";
    return "Central Bengaluru";
  }
  if (state === "Telangana") {
    if (address.includes("banjara")) return "Banjara Hills";
    if (address.includes("jubilee")) return "Jubilee Hills";
    if (address.includes("gachibowli")) return "Gachibowli";
    if (address.includes("madhapur")) return "Madhapur";
    if (address.includes("secunderabad")) return "Secunderabad";
    return "Central Hyderabad";
  }
  if (state === "Gujarat") {
    if (address.includes("ashram")) return "Ashram Road";
    if (address.includes("sabarmati")) return "Sabarmati Riverfront";
    if (address.includes("navrangpura")) return "Navrangpura";
    if (address.includes("satellite")) return "Satellite";
    if (address.includes("vastrapur")) return "Vastrapur";
    return "Central Ahmedabad";
  }
  if (state === "Maharashtra") {
    if (address.includes("marine drive") || address.includes("promenade")) return "Marine Drive";
    if (address.includes("nariman")) return "Nariman Point";
    if (address.includes("bandra")) return "Bandra";
    if (address.includes("andheri")) return "Andheri";
    if (address.includes("chowpatty")) return "Chowpatty";
    return "Central Mumbai";
  }
  if (state === "Delhi") {
    if (address.includes("connaught")) return "Connaught Place";
    if (address.includes("karol bagh")) return "Karol Bagh";
    if (address.includes("saket")) return "Saket";
    if (address.includes("dwarka")) return "Dwarka";
    if (address.includes("chanakyapuri")) return "Chanakyapuri";
    return "Central New Delhi";
  }
  return "Unknown Sector";
};

const getRegionalPlaceholder = (lang: string) => {
  const normalizedLang = lang.split("-")[0].toLowerCase();
  switch (normalizedLang) {
    case "hi":
      return "अपनी स्थानीय शिकायत का विवरण यहाँ हिन्दी में लिखें...";
    case "kn":
      return "ನಿಮ್ಮ ಸ್ಥಳೀಯ ದೂರನ್ನು ಇಲ್ಲಿ ಕನ್ನಡದಲ್ಲಿ ಬರೆಯಿರಿ...";
    case "te":
      return "మీ స్థానిక ఫిర్యాదును ఇక్కడ తెలుగులో వ్రాయండి...";
    case "gu":
      return "તમારી સ્થાનિક ફરિયાદ અહીં ગુજરાતીમાં લખો...";
    case "mr":
      return "आपली स्थानिक तक्रार येथे मराठीत लिहा...";
    case "es":
      return "Escriba la descripción de su queja en español aquí...";
    case "ta":
      return "உங்கள் உள்ளூர் புகாரை இங்கே தமிழில் எழுதவும்...";
    case "bn":
      return "আপনার স্থানীয় অভিযোগের বিবরণ এখানে বাংলায় লিখুন...";
    default:
      return "Type your local description in regional language...";
  }
};

export default function App() {
  // Active Region ID
  const [currentRegionId, setCurrentRegionId] = useState<string>("bengaluru");
  // System Language
  const [language, setLanguage] = useState<string>("kn"); // default to Kannada (Bengaluru)
  const [selectedLedgerState, setSelectedLedgerState] = useState<string>("All");

  // --- APPLICATION STATES ---
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem("local_user");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      // ignore
    }
    return {
      id: "user-1",
      name: "Alex Rivera",
      email: "alex.rivera@community.org",
      role: "citizen",
      points: 340,
      reputation: 92,
      badges: ["First Rep", "Pothole Patrol", "Verification Squad"],
      solvedCount: 12,
      reportedCount: 15,
    };
  });

  const isAdmin = (user: UserProfile | null) => {
    if (!user) return false;
    const emailLower = user.email?.trim().toLowerCase() || "";
    const nameLower = user.name?.trim().toLowerCase() || "";
    return (
      emailLower === "kamalchudasama6@gmail.com" ||
      emailLower === "admin@gmail.com" ||
      emailLower === "admin" ||
      nameLower === "admin"
    );
  };

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<any>(() => {
    try {
      const saved = localStorage.getItem("local_user");
      if (saved) {
        const parsed = JSON.parse(saved);
        return { uid: parsed.id, email: parsed.email, displayName: parsed.name };
      }
    } catch (e) {
      // ignore
    }
    return null;
  });

  const [reports, setReports] = useState<IssueReport[]>([]);
  const [predictions, setPredictions] = useState<PredictiveRiskPoint[]>([]);
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [docCreationState, setDocCreationState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [createdDocUrl, setCreatedDocUrl] = useState<string>("");
  const [docErrorMsg, setDocErrorMsg] = useState<string>("");
  const [roleMode, setRoleMode] = useState<"citizen" | "authority" | "worker" | "moderator" | "digital_twin" | "impact">("citizen");
  const [citizenActiveTab, setCitizenActiveTab] = useState<"dashboard" | "leaderboard">("dashboard");
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [digitalTwinData, setDigitalTwinData] = useState<any>({
    road_health_index: 84,
    water_system_safety: 92,
    sanitation_purity_index: 78,
    overall_digital_twin_score: 85,
    forecast_7_days: { road_health_index: 81, water_system_safety: 91, sanitation_purity_index: 74 },
    forecast_30_days: { road_health_index: 74, water_system_safety: 87, sanitation_purity_index: 66 }
  });
  const [impactMetrics, setImpactMetrics] = useState<any>({
    financial_savings_inr: 122000,
    duplicate_reports_prevented: 4,
    unique_active_citizen_reporters: 12,
    departmental_compliance_rate: 89.2,
    average_resolution_time_hrs: 14.5
  });
  const [digitalTwinLayer, setDigitalTwinLayer] = useState<"roads" | "water" | "garbage">("roads");
  const [digitalTwinForecast, setDigitalTwinForecast] = useState<"current" | "7days" | "30days">("current");
  const [isTwinSimulating, setIsTwinSimulating] = useState<boolean>(false);
  const [twinProgress, setTwinProgress] = useState<number>(100);

  const getCityActiveReports = (regionId: string) => {
    const reg = REGIONS.find(r => r.id === regionId);
    if (!reg) return [];
    const stateName = reg.state;
    return reports.filter(r => r.status !== "resolved" && getReportState(r) === stateName);
  };

  const getCityTwinScores = (regionId: string) => {
    const activeReports = getCityActiveReports(regionId);
    const potholes = activeReports.filter(r => r.category === "Pothole").length;
    const leaks = activeReports.filter(r => r.category === "Water Leakage").length;
    const garbage = activeReports.filter(r => r.category === "Garbage").length;
    const drains = activeReports.filter(r => r.category === "Drainage Blockage").length;

    const baseScores = REGIONAL_TWIN_SECTORS[regionId] || REGIONAL_TWIN_SECTORS.bengaluru;

    const roadHealth = Math.max(35, baseScores.roadHealth - (potholes * 8));
    const waterSafety = Math.max(40, baseScores.waterSafety - (leaks * 12));
    const sanitationIndex = Math.max(30, baseScores.sanitationPurity - (garbage * 7 + drains * 10));
    const overallTwinScore = Math.round((roadHealth + waterSafety + sanitationIndex) / 3);

    return {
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
    };
  };

  const currentTwinScores = React.useMemo(() => {
    if (currentRegionId === "national_en") {
      const cities = ["bengaluru", "hyderabad", "ahmedabad", "mumbai", "delhi"];
      let totalOverall = 0, totalRoad = 0, totalWater = 0, totalSanitation = 0;
      cities.forEach(cid => {
        const scores = getCityTwinScores(cid);
        totalOverall += scores.overall_digital_twin_score;
        totalRoad += scores.road_health_index;
        totalWater += scores.water_system_safety;
        totalSanitation += scores.sanitation_purity_index;
      });

      const avgOverall = Math.round(totalOverall / 5);
      const avgRoad = Math.round(totalRoad / 5);
      const avgWater = Math.round(totalWater / 5);
      const avgSanitation = Math.round(totalSanitation / 5);

      return {
        road_health_index: avgRoad,
        water_system_safety: avgWater,
        sanitation_purity_index: avgSanitation,
        overall_digital_twin_score: avgOverall,
        forecast_7_days: {
          road_health_index: Math.max(30, avgRoad - 3),
          water_system_safety: Math.max(38, avgWater - 1),
          sanitation_purity_index: Math.max(25, avgSanitation - 4)
        },
        forecast_30_days: {
          road_health_index: Math.max(20, avgRoad - 10),
          water_system_safety: Math.max(30, avgWater - 5),
          sanitation_purity_index: Math.max(15, avgSanitation - 12)
        }
      };
    } else {
      return getCityTwinScores(currentRegionId);
    }
  }, [reports, currentRegionId]);

  useEffect(() => {
    if (isTwinSimulating) {
      let currentProgress = 0;
      const interval = setInterval(() => {
        currentProgress += 10;
        if (currentProgress >= 100) {
          clearInterval(interval);
          setIsTwinSimulating(false);
          setTwinProgress(100);
        } else {
          setTwinProgress(currentProgress);
        }
      }, 50);
      return () => clearInterval(interval);
    }
  }, [isTwinSimulating]);
  const [closureVerifying, setClosureVerifying] = useState<string | null>(null);
  const [demoStep, setDemoStep] = useState<number>(0);
  const [demoRunning, setDemoRunning] = useState<boolean>(false);
  const [demoLog, setDemoLog] = useState<string[]>([]);

  const [roadPatchStatus, setRoadPatchStatus] = useState<boolean>(false);
  const [waterReliefStatus, setWaterReliefStatus] = useState<boolean>(false);
  const [sanitationFlushStatus, setSanitationFlushStatus] = useState<boolean>(false);

  const triggerTwinSimulation = (layerAction?: () => void, forecastAction?: () => void) => {
    setIsTwinSimulating(true);
    setTwinProgress(0);
    if (layerAction) layerAction();
    if (forecastAction) forecastAction();
  };

  useEffect(() => {
    if (roleMode === "digital_twin") {
      setIsTwinSimulating(true);
      setTwinProgress(0);
    }
  }, [roleMode]);
  
  useEffect(() => {
    if (!isAdmin(currentUser) && roleMode !== "citizen") {
      setRoleMode("citizen");
    }
  }, [currentUser, roleMode]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setFirebaseUser(user);
        const profile = await getUserProfile(user.uid);
        const isUserAdmin = user.email?.toLowerCase() === "kamalchudasama6@gmail.com" || user.email?.toLowerCase() === "admin@gmail.com";
        if (profile) {
          const updatedProfile = {
            ...profile,
            role: isUserAdmin ? "authority" as const : profile.role
          };
          setCurrentUser(updatedProfile);
          setRoleMode("citizen"); // Default home window is Command Center (citizen)
        } else {
          const synced = await syncUserProfile(user, { role: isUserAdmin ? "authority" : "citizen" });
          const updatedProfile = {
            ...synced,
            role: isUserAdmin ? "authority" as const : synced.role
          };
          setCurrentUser(updatedProfile);
          setRoleMode("citizen"); // Default home window is Command Center (citizen)
        }
      } else {
        if (!localStorage.getItem("local_user")) {
          setFirebaseUser(null);
        }
      }
    });
    return () => unsubscribe();
  }, []);
  
  // Offline Reporting Capability
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [offlineQueue, setOfflineQueue] = useState<any[]>([]);

  // Selected state for maps/details
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [showQRModalId, setShowQRModalId] = useState<string | null>(null);

  // Form Reporting States (Citizen)
  const [reportTitle, setReportTitle] = useState("");
  const [reportDesc, setReportDesc] = useState("");
  const [reportDescLocal, setReportDescLocal] = useState("");
  const [lastModifiedField, setLastModifiedField] = useState<"local" | "english" | null>(null);
  const [reportCategory, setReportCategory] = useState<string>("Pothole");
  const [imageFileUrl, setImageFileUrl] = useState<string>("");
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState<boolean>(false);
  
  // Custom non-blocking visual alert state and trigger helper
  const [customAlert, setCustomAlert] = useState<{
    isOpen: boolean;
    type: "success" | "warning" | "error" | "info";
    title: string;
    message: string;
    qualityFeedback?: string;
  }>({
    isOpen: false,
    type: "success",
    title: "",
    message: ""
  });

  const showAlert = (type: "success" | "warning" | "error" | "info", title: string, message: string, qualityFeedback?: string) => {
    setCustomAlert({
      isOpen: true,
      type,
      title,
      message,
      qualityFeedback
    });
  };

  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [voiceFeedbackText, setVoiceFeedbackText] = useState("");
  const [speechInstance, setSpeechInstance] = useState<any>(null);
  const [isCheckingDuplicate, setIsCheckingDuplicate] = useState(false);
  const [selectedGPSLocation, setSelectedGPSLocation] = useState({
    lat: 12.9352,
    lng: 77.6244,
    address: "80 Feet Road, Koramangala 4th Block, Bengaluru"
  });

  const selectRegion = (regionId: string) => {
    setCurrentRegionId(regionId);
    const selectedReg = REGIONS.find(r => r.id === regionId);
    if (selectedReg) {
      setLanguage(selectedReg.languageCode);
      setSelectedGPSLocation(selectedReg.defaultLocation);
    }
  };

  // Map selection modal state
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [isResolvingAddress, setIsResolvingAddress] = useState(false);

  const resolveAddress = async (lat: number, lng: number) => {
    setIsResolvingAddress(true);
    try {
      // First try open Nominatim reverse geocoder
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18`, {
        headers: {
          'Accept-Language': language || 'en'
        }
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.display_name) {
          setSelectedGPSLocation({
            lat,
            lng,
            address: data.display_name
          });
          setIsResolvingAddress(false);
          return;
        }
      }
    } catch (err) {
      console.warn("Nominatim reverse geocode failed, trying Google Maps Geocode...", err);
    }

    // Try Google Maps Geocoding if key is present
    const apiKey = process.env.GOOGLE_MAPS_PLATFORM_KEY || (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY;
    if (apiKey && apiKey !== 'YOUR_API_KEY') {
      try {
        const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`);
        if (res.ok) {
          const data = await res.json();
          if (data.results && data.results[0]) {
            setSelectedGPSLocation({
              lat,
              lng,
              address: data.results[0].formatted_address
            });
            setIsResolvingAddress(false);
            return;
          }
        }
      } catch (err) {
        console.warn("Google Maps Geocoding failed", err);
      }
    }

    // Realistic address fallback generator based on nearby region
    const activeRegion = REGIONS.find(r => r.id === currentRegionId) || REGIONS[0];
    const randomStreets = [
      "Dr. Ambedkar Road", "MG Road", "Subhash Chandra Bose Marg", 
      "Main Bazaar Road", "Gandhi Nagar 3rd Main", "Railway Station Road",
      "Nehru Circle Bypass", "Vidhana Soudha Ext", "Green Glen Layout"
    ];
    const randomStreet = randomStreets[Math.floor(Math.abs(lat + lng) * 1000) % randomStreets.length];
    const generatedAddress = `${randomStreet}, near Landmark Sector-${Math.floor(Math.abs(lat) % 1 * 100)}, ${activeRegion.name}`;
    
    setSelectedGPSLocation({
      lat,
      lng,
      address: generatedAddress
    });
    setIsResolvingAddress(false);
  };

  // Dual-Filing Language & Translation States
  const [filingLanguage, setFilingLanguage] = useState<string>("en");
  const [translatedDesc, setTranslatedDesc] = useState<string>("");
  const [isTranslating, setIsTranslating] = useState<boolean>(false);

  // Computer Vision Smart Duplicate Scanner States
  const [isComparingImage, setIsComparingImage] = useState<boolean>(false);
  const [detectedDuplicateReport, setDetectedDuplicateReport] = useState<any | null>(null);
  const [showDuplicateModal, setShowDuplicateModal] = useState<boolean>(false);

  // Live Translator function using server-side AI or localized dictionary
  const handleTranslateText = async (textToTranslate: string, langCode: string, direction: "toLocal" | "toEnglish") => {
    if (!textToTranslate) return;
    setIsTranslating(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToTranslate, targetLanguage: langCode })
      });
      const data = await res.json();
      const outputText = data.translatedText || "";
      if (direction === "toEnglish") {
        setReportDesc(outputText);
      } else {
        setReportDescLocal(outputText);
      }
    } catch (e) {
      console.error("Translation error:", e);
    } finally {
      setIsTranslating(false);
    }
  };

  // Debounced translation from local language to English
  useEffect(() => {
    if (lastModifiedField !== "local" || filingLanguage === "en") return;
    const delayDebounceFn = setTimeout(() => {
      if (reportDescLocal) {
        handleTranslateText(reportDescLocal, "en", "toEnglish");
      } else {
        setReportDesc("");
      }
    }, 800);
    return () => clearTimeout(delayDebounceFn);
  }, [reportDescLocal, filingLanguage]);

  // Debounced translation from English to local language
  useEffect(() => {
    if (lastModifiedField !== "english" || filingLanguage === "en") return;
    const delayDebounceFn = setTimeout(() => {
      if (reportDesc) {
        handleTranslateText(reportDesc, filingLanguage, "toLocal");
      } else {
        setReportDescLocal("");
      }
    }, 800);
    return () => clearTimeout(delayDebounceFn);
  }, [reportDesc, filingLanguage]);

  // AI Image Duplicate Scanner Simulation helper
  const triggerImageScan = async (url: string, categoryToScan?: string, locationToScan?: any) => {
    if (!url) return;
    setIsComparingImage(true);
    setDetectedDuplicateReport(null);
    
    setTimeout(async () => {
      setIsComparingImage(false);
      try {
        const cat = categoryToScan || reportCategory;
        const loc = locationToScan || selectedGPSLocation;
        const res = await fetch("/api/check-duplicate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ category: cat, coordinates: loc })
        });
        const data = await res.json();
        if (data.isDuplicate) {
          setDetectedDuplicateReport(data.duplicateReport);
          setShowDuplicateModal(true);
        }
      } catch (err) {
        console.error("Duplicate checking failed:", err);
      }
    }, 2000);
  };

  // Worker Upload state
  const [completionImageUrl, setCompletionImageUrl] = useState("");

  // AI analysis slide
  const [aiAnalysisResult, setAiAnalysisResult] = useState<any>(null);
  const [submittingReport, setSubmittingReport] = useState(false);

  // Search filter
  const [searchFilter, setSearchFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Voice Assistant state
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);

  // Notifications simulation
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; text: string; time: string }>>([
    { id: "1", title: "Issue Assigned", text: "Suresh Kumar is en route to fix your water leakage report at Indiranagar.", time: "10 mins ago" },
    { id: "2", title: "Karma Unlocked", text: "You earned +20 points for verifying a dark streetlight malfunctioning.", time: "1 hr ago" }
  ]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  // Initial Seeding & REST state loader
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const statsRes = await fetch("/api/dashboard");
      const statsData = await statsRes.json();
      setDashboardStats(statsData);

      const issuesRes = await fetch("/api/issues");
      const issuesData = await issuesRes.json();
      setReports(issuesData.reports || []);

      const pRes = await fetch("/api/predictions");
      const pData = await pRes.json();
      setPredictions(pData.predictions || []);

      // Load Digital Twin indices
      const twinRes = await fetch("/api/digital-twin");
      if (twinRes.ok) {
        const twinData = await twinRes.json();
        setDigitalTwinData(twinData);
      }

      // Load Impact Metrics
      const impactRes = await fetch("/api/impact-metrics");
      if (impactRes.ok) {
        const impactData = await impactRes.json();
        setImpactMetrics(impactData);
      }

      // Synch current role profile data from backend and set allUsers state for leaderboard
      const usersRes = await fetch("/api/users");
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setAllUsers(usersData.users || []);
        if (!auth.currentUser) {
          const effectiveRole = (roleMode === "digital_twin" || roleMode === "impact") ? "authority" : roleMode;
          const matched = usersData.users.find((u: any) => u.role === effectiveRole);
          if (matched) {
            setCurrentUser(matched);
          }
        }
      }

      if (auth.currentUser) {
        const profile = await getUserProfile(auth.currentUser.uid);
        if (profile) {
          setCurrentUser(profile);
        }
      }
    } catch (err) {
      console.error("Failed to synchrony API endpoints:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [roleMode]);

  // --- ACTIONS HANDLERS ---
  
  // Real Voice Reporting using Web Speech API with bidirectional translation
  const handleSimulateVoiceInput = () => {
    // If we are already recording, click will STOP the recording session
    if (isVoiceRecording) {
      if (speechInstance) {
        try {
          speechInstance.stop();
        } catch (e) {
          console.error("Error stopping speech recognition:", e);
        }
      }
      setIsVoiceRecording(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // High-fidelity fallback simulator if SpeechRecognition is not supported
      console.warn("SpeechRecognition not supported. Falling back to high-fidelity AI voice simulator.");
      setIsVoiceRecording(true);
      setVoiceFeedbackText("🎙️ Speech API not supported on this browser. Starting AI voice simulator...");

      const activeRegion = REGIONS.find(r => r.id === currentRegionId) || REGIONS[0];
      
      setTimeout(() => {
        setIsVoiceRecording(false);
        const voiceText = activeRegion.voiceText || "Complaint about water leak";
        const voiceDesc = activeRegion.voiceDesc || "નળ લીકેજ થઈ રહ્યો છે અને રસ્તા પર પાણી વહી રહ્યું છે";
        const voiceDescEn = activeRegion.voiceDescEn || "The water main pipeline is burst and water is leaking.";

        if (filingLanguage === "en") {
          setReportDesc(voiceDescEn);
          setLastModifiedField("english");
          setVoiceFeedbackText(`[Simulated Speech in English]: "${voiceDescEn}"`);
          handleTranslateText(voiceDescEn, activeRegion.languageCode || "gu", "toLocal");
        } else {
          setReportDescLocal(voiceDesc);
          setLastModifiedField("local");
          setVoiceFeedbackText(`[Simulated Speech in ${filingLanguage}]: "${voiceDesc}"`);
          handleTranslateText(voiceDesc, "en", "toEnglish");
        }

        setReportTitle(activeRegion.voiceTitleEn || "Water Leakage");
        setReportCategory("Water Leakage");
        setSelectedGPSLocation(activeRegion.defaultLocation);
        // User will enter or snap the evidence photo manually as per custom guidelines
      }, 2500);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false; // Capture single utterance
    recognition.interimResults = true; // Stream results as they come

    // Map filing language code to regional locale strings
    const localeMap: Record<string, string> = {
      kn: "kn-IN",
      te: "te-IN",
      gu: "gu-IN",
      mr: "mr-IN",
      hi: "hi-IN",
      en: "en-IN"
    };
    const activeLocale = localeMap[filingLanguage] || "en-IN";
    recognition.lang = activeLocale;

    recognition.onstart = () => {
      setIsVoiceRecording(true);
      const readableLang = filingLanguage === "en" ? "English" : REGIONS.find(r => r.languageCode === filingLanguage)?.languageName?.split(" (")[0] || filingLanguage;
      setVoiceFeedbackText(`🎙️ Listening... Speak in ${readableLang} now. Tap button again to stop.`);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      let errorMsg = `Microphone error: ${event.error}`;
      if (event.error === "not-allowed") {
        errorMsg = "⚠️ Microphone access denied. Please grant permission in your browser settings.";
      } else if (event.error === "no-speech") {
        errorMsg = "⚠️ No speech detected. Please try speaking closer to your mic.";
      }
      setVoiceFeedbackText(errorMsg);
      setIsVoiceRecording(false);
    };

    recognition.onend = () => {
      setIsVoiceRecording(false);
    };

    recognition.onresult = (event: any) => {
      let liveText = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        liveText += event.results[i][0].transcript;
      }
      
      setVoiceFeedbackText(`🎙️ Live: "${liveText}"`);

      if (event.results[0].isFinal) {
        const finalText = liveText.trim();
        if (!finalText) return;

        if (filingLanguage === "en") {
          // If filing in English, save to reportDesc (English textarea)
          setReportDesc(finalText);
          setLastModifiedField("english");
          setVoiceFeedbackText(`✅ Spoke English: "${finalText}". Auto-translating...`);

          // Translate to regional language
          const activeRegion = REGIONS.find(r => r.id === currentRegionId) || REGIONS[0];
          const localLangCode = activeRegion.languageCode !== "en" ? activeRegion.languageCode : "kn";
          handleTranslateText(finalText, localLangCode, "toLocal");
        } else {
          // If filing in regional language, save to reportDescLocal
          setReportDescLocal(finalText);
          setLastModifiedField("local");
          setVoiceFeedbackText(`✅ Spoke Regional: "${finalText}". Auto-translating to English...`);

          // Translate to English
          handleTranslateText(finalText, "en", "toEnglish");
        }

        // Auto-assign category & title from speech
        const lowerText = finalText.toLowerCase();
        let detectedCat = "Pothole";
        if (
          lowerText.includes("trash") || 
          lowerText.includes("garbage") || 
          lowerText.includes("waste") ||
          lowerText.includes("કચરા") || 
          lowerText.includes("ಕಸ") ||    
          lowerText.includes("कचरा") ||  
          lowerText.includes("చెత్త") ||  
          lowerText.includes("घाण")
        ) {
          detectedCat = "Garbage";
        } else if (
          lowerText.includes("water") || 
          lowerText.includes("leak") || 
          lowerText.includes("pipe") ||
          lowerText.includes("પાણી") ||       
          lowerText.includes("ನೀರು") ||       
          lowerText.includes("पानी") ||       
          lowerText.includes("ನೀರು") ||       
          lowerText.includes("લીક")
        ) {
          detectedCat = "Water Leakage";
        } else if (
          lowerText.includes("light") || 
          lowerText.includes("lamp") || 
          lowerText.includes("street") ||
          lowerText.includes("લાઇટ") ||        
          lowerText.includes("ದೀಪ") ||        
          lowerText.includes("लाइट") ||        
          lowerText.includes("దీపం") ||        
          lowerText.includes("दिवा")
        ) {
          detectedCat = "Broken Streetlight";
        } else if (
          lowerText.includes("drain") || 
          lowerText.includes("sewer") || 
          lowerText.includes("block") ||
          lowerText.includes("ગટર") ||       
          lowerText.includes("ಚರಂಡಿ") ||     
          lowerText.includes("नाली") ||       
          lowerText.includes("డ్రైనేజీ") ||     
          lowerText.includes("गटार")
        ) {
          detectedCat = "Drainage Blockage";
        } else if (
          lowerText.includes("damage") || 
          lowerText.includes("vandal") ||
          lowerText.includes("નુકસાન") ||    
          lowerText.includes("ಹಾನಿ") ||       
          lowerText.includes("नुकसान") ||     
          lowerText.includes("నష్టం")
        ) {
          detectedCat = "Public Damage";
        }

        setReportCategory(detectedCat);
        const words = finalText.split(" ");
        const summaryTitle = words.slice(0, 4).join(" ") + (words.length > 4 ? "..." : "");
        setReportTitle(summaryTitle || `${detectedCat} Reported`);
      }
    };

    setSpeechInstance(recognition);
    recognition.start();
  };

  const handleCreateHackathonDoc = async () => {
    setDocCreationState("loading");
    setDocErrorMsg("");
    try {
      // 1. Get OAuth access token requesting Google Docs & Drive file permission
      const token = await getWorkspaceAccessToken();
      if (!token) {
        throw new Error("Failed to obtain Google OAuth access token.");
      }

      // 2. Create the document metadata
      const createResponse = await fetch("https://docs.googleapis.com/v1/documents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: "Neighborhood Action Tracker (Hero.io) - Hackathon Submission Proposal"
        })
      });

      if (!createResponse.ok) {
        const errData = await createResponse.json();
        throw new Error(errData?.error?.message || "Failed to create Google Document.");
      }

      const docData = await createResponse.json();
      const documentId = docData.documentId;

      // 3. Define structured content blocks.
      // We insert blocks in REVERSE order at index 1 so that formatting index alignment is effortless and robust.
      const blocks = [
        { text: "\n", style: "NORMAL_TEXT" },
        { text: "This proposal was generated automatically by the Hero.io Civic Platform to serve as an official hackathon submission package. It showcases the integration of Google Cloud and Google Workspace APIs in solving critical municipal infrastructure challenges in Ahmedabad, Gujarat.\n", style: "SUBTITLE" },
        { text: "DOCUMENT METADATA\n", style: "HEADING_3" },
        { text: "\n", style: "NORMAL_TEXT" },
        { text: "   • Security Rules: Fully locked down Firestore Security Rules compiled with granular CRUD limits.\n", style: "NORMAL_TEXT" },
        { text: "   • Federated Sign-In: Secures application using Google Auth and multi-role (Citizen, Worker, Authority) controls.\n", style: "NORMAL_TEXT" },
        { text: "   • Firebase Authentication & Firestore Database: Powering real-time synchronization, secure profile management, and a localized Karma Point leaderboard.\n", style: "NORMAL_TEXT" },
        { text: "   • Google Workspace Integrations (Docs & Drive): Automating reporting and project submissions natively, directly creating workspace resources within Google Drive.\n", style: "NORMAL_TEXT" },
        { text: "   • Google Maps Platform: Translates coordinates into human-readable Indian addresses using Geocoding, displays real-time heatmaps for municipal authorities, and maps cluster markers for high-fatigue arterial corridors.\n", style: "NORMAL_TEXT" },
        { text: "   • Google Gemini 2.5 Flash: Serves as an automated visual AI auditor verifying photo uploads (e.g., distinguishing real potholes from spam images) and extracts metadata to auto-schedule repair dispatches.\n", style: "NORMAL_TEXT" },
        { text: "5. GOOGLE TECHNOLOGIES UTILIZED\n", style: "HEADING_2" },
        { text: "\n", style: "NORMAL_TEXT" },
        { text: "   • Client-Side Offline Queue: Built with browser offline storage caching, enabling users to log incidents offline and sync them immediately when connection is restored.\n", style: "NORMAL_TEXT" },
        { text: "   • Gamified Karma & Leaderboard: Encourages citizen participation by rewarding verified reports with 'Karma Points,' fostering community ownership and civic pride.\n", style: "NORMAL_TEXT" },
        { text: "   • Regional Voice Translation: Integrates speech-to-text allowing users to log issues in local dialects (Gujarati, Hindi, Telugu). The AI translates content instantly to English for administrative action.\n", style: "NORMAL_TEXT" },
        { text: "   • City-Scale Digital Twin: A real-time predictive dashboard calculating regional risk coefficients and infrastructure fatigue indexes based on physical reporting patterns.\n", style: "NORMAL_TEXT" },
        { text: "   • Public Authority Console & Worker Dispatch: Intuitive dashboards allowing city administrators to review high-priority clusters, auto-schedule dispatch tickets, and track worker completions.\n", style: "NORMAL_TEXT" },
        { text: "   • AI-Powered Photo Verification: Eliminates fake or duplicate report submissions by utilizing Gemini multimodal scanning to verify physical evidence directly on upload.\n", style: "NORMAL_TEXT" },
        { text: "4. KEY FEATURES\n", style: "HEADING_2" },
        { text: "\n", style: "NORMAL_TEXT" },
        { text: "   • Real-Time NoSQL Sync: Using Google Cloud Firestore, all incident reports, work dispatches, and leaderboard rankings are broadcast in near zero-latency across all roles.\n", style: "NORMAL_TEXT" },
        { text: "   • Multimodal AI Backend: Hosted on a full-stack Express & Node server utilizing the Google Gen AI SDK to communicate securely with Gemini models.\n", style: "NORMAL_TEXT" },
        { text: "   • Responsive Client: Crafted using modern React 18, Vite, Tailwind CSS, Lucide icons, and Framer Motion for premium, touch-safe mobile-friendly interactions.\n", style: "NORMAL_TEXT" },
        { text: "3. TECHNOLOGIES USED\n", style: "HEADING_2" },
        { text: "\n", style: "NORMAL_TEXT" },
        { text: "By offering real-time AI visual auditing, localized multilingual voice input, gamified citizen rewards (Karma Points), and predictive digital twins, Hero.io creates a fully cohesive urban restoration network. It turns passive residents into active civic watchdogs and provides city planners with empirical, predictive data to preempt structural failures.\n", style: "NORMAL_TEXT" },
        { text: "Hero.io solves this paradigm by introducing an intelligent, full-stack civic tech platform that bridges the communication gap. The system provides role-based interfaces for Citizens, Municipal Supervisors, Field Workers, and City Directors:\n", style: "NORMAL_TEXT" },
        { text: "SOLUTION ARCHITECTURE\n", style: "HEADING_3" },
        { text: "\n", style: "NORMAL_TEXT" },
        { text: "   • Operational Silos: Municipal workers are dispatched manually based on stale data, leading to severe resolution delays (SLA failures).\n", style: "NORMAL_TEXT" },
        { text: "   • Spam & Verification Overhead: High volume of fake, incomplete, or duplicate reports congestes public safety response queues.\n", style: "NORMAL_TEXT" },
        { text: "   • Lack of Centralization: Local residents do not have a transparent, real-time channel to log hazards or check their remediation status.\n", style: "NORMAL_TEXT" },
        { text: "Ahmedabad's arterial corridors (e.g., Ashram Road, Vastrapur, Satellite) suffer severe infrastructure fatigue during monsoons, creating dangerous hazards like road potholes, drainage blockage, garbage heaps, and broken streetlights. Current civic management channels fail because of:\n", style: "NORMAL_TEXT" },
        { text: "2. SOLUTION OVERVIEW\n", style: "HEADING_2" },
        { text: "\n", style: "NORMAL_TEXT" },
        { text: "Rapid urbanization has created a major divide between citizens and public utility providers in cities like Ahmedabad, Gujarat. Key municipal challenges like potholes, broken streetlights, water pipeline leaks, garbage overflows, electrical hazards, and blocked drainage networks are frequently left unresolved due to lack of centralized logging, location inaccuracy, and zero feedback loops.\n", style: "NORMAL_TEXT" },
        { text: "THE CIVIC ENGAGEMENT GAP\n", style: "HEADING_3" },
        { text: "1. SELECTED PROBLEM STATEMENT\n", style: "HEADING_2" },
        { text: "\n", style: "NORMAL_TEXT" },
        { text: "An AI-powered, hyper-local civic remediation and digital twin engine designed to close the feedback loop between citizens and local authorities.\n", style: "SUBTITLE" },
        { text: "NEIGHBORHOOD ACTION TRACKER (HERO.IO)\n", style: "TITLE" }
      ];

      const requests: any[] = [];

      // Loop reverse and prepare insertText and updateTextStyle requests
      for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i];
        const len = block.text.length;

        requests.push({
          insertText: {
            text: block.text,
            location: { index: 1 }
          }
        });

        let fontSize = 11;
        let isBold = false;
        let isItalic = false;
        let colorRed = 30 / 255;
        let colorGreen = 41 / 255;
        let colorBlue = 59 / 255; // Slate 800

        if (block.style === "TITLE") {
          fontSize = 24;
          isBold = true;
          colorRed = 29 / 255;
          colorGreen = 78 / 255;
          colorBlue = 216 / 255; // Royal Blue
        } else if (block.style === "HEADING_2") {
          fontSize = 14;
          isBold = true;
          colorRed = 30 / 255;
          colorGreen = 41 / 255;
          colorBlue = 59 / 255; // Slate 800
        } else if (block.style === "HEADING_3") {
          fontSize = 11;
          isBold = true;
          colorRed = 71 / 255;
          colorGreen = 85 / 255;
          colorBlue = 105 / 255; // Slate 600
        } else if (block.style === "SUBTITLE") {
          fontSize = 11;
          isItalic = true;
          colorRed = 71 / 255;
          colorGreen = 85 / 255;
          colorBlue = 105 / 255; // Slate 600
        }

        requests.push({
          updateTextStyle: {
            textStyle: {
              bold: isBold,
              italic: isItalic,
              fontSize: { size: fontSize, unit: "PT" },
              weightedFontFamily: { fontFamily: "Arial" },
              foregroundColor: {
                color: {
                  rgbColor: { red: colorRed, green: colorGreen, blue: colorBlue }
                }
              }
            },
            range: {
              startIndex: 1,
              endIndex: 1 + len
            },
            fields: "bold,italic,fontSize,weightedFontFamily,foregroundColor"
          }
        });
      }

      // 4. Batch update Google Document content and style
      const updateResponse = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ requests })
      });

      if (!updateResponse.ok) {
        throw new Error("Failed to format Google Document.");
      }

      const docUrl = `https://docs.google.com/document/d/${documentId}/edit`;
      setCreatedDocUrl(docUrl);
      setDocCreationState("success");

      setNotifications(prev => [
        {
          id: `doc-${Date.now()}`,
          title: "Proposal Doc Created",
          text: "Created 'Neighborhood Action Tracker Hackathon Submission Proposal' in Google Drive.",
          time: "Just now"
        },
        ...prev
      ]);
    } catch (err: any) {
      console.error(err);
      setDocErrorMsg(err?.message || "An unexpected error occurred during document generation.");
      setDocCreationState("error");
    }
  };

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 0. Check if user is signed in
    if (!firebaseUser) {
      setIsAuthModalOpen(true);
      showAlert("warning", "Authentication Required", "Please sign in or create an account first to report an issue to municipal authorities.");
      return;
    }
    
    // Check if photo evidence is uploaded (mandatory)
    if (!imageFileUrl) {
      setNotifications(prev => [
        {
          id: `err-photo-${Date.now()}`,
          title: "Filing Error",
          text: "Photo Evidence is mandatory! Please upload or snap photo evidence first.",
          time: "Just now"
        },
        ...prev
      ]);
      showAlert("warning", "Evidence Missing", "Photo Evidence is mandatory! Please upload or snap photo evidence before filing your neural complaint.");
      return;
    }

    setSubmittingReport(true);
    setIsCheckingDuplicate(true);

    // Simulate AI Agent running duplicate scan
    setTimeout(async () => {
      try {
        const dupRes = await fetch("/api/check-duplicate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ category: reportCategory, coordinates: selectedGPSLocation })
        });
        const dupData = await dupRes.json();
        
        if (dupData.isDuplicate) {
          setDetectedDuplicateReport(dupData.duplicateReport);
          setShowDuplicateModal(true);
          setIsCheckingDuplicate(false);
          setSubmittingReport(false);
          return;
        }

        // If not a duplicate, proceed with standard complaint filing
        setIsCheckingDuplicate(false);
        
        const payload = {
          title: reportTitle || `${reportCategory} reported near ${selectedGPSLocation.address}`,
          description: reportDesc || reportDescLocal || `Report logged concerning nearby ${reportCategory}. Prompt resolution requested.`,
          category: reportCategory,
          coordinates: selectedGPSLocation,
          imageUrl: imageFileUrl,
          reporterId: currentUser.id,
          reporterName: currentUser.name
        };

        if (isOffline) {
          // Simulate Offline database storage
          const queuedItem = {
            ...payload,
            id: `offline-${Date.now()}`,
            status: "submitted",
            createdAt: new Date().toISOString(),
            votesCount: 0,
            votedUserIds: [],
            commentsCount: 0
          } as any;
          setOfflineQueue([...offlineQueue, queuedItem]);
          setReports([queuedItem, ...reports]);
          const offlineMsg: Record<string, string> = {
            en: "Offline Mode active! Report cached local inside SQLite queue.",
            es: "¡Modo fuera de línea activo! El informe se ha guardado localmente.",
            hi: "ऑफ़लाइन मोड सक्रिय! रिपोर्ट स्थानीय SQLite कतार में सहेजी गई है।",
            te: "ఆఫ్‌లైన్ మోడ్ సక్రియంగా ఉంది! నివేదిక స్థానిక SQLite క్యూలో సేవ్ చేయబడింది.",
            gu: "ઓફલાઇન મોડ સક્રિય! રિપોર્ટ સ્થાનिक SQLite કતારમાં સાચવવામાં આવ્યો છે.",
            mr: "ऑफलाइन मोड सक्रिय! अहवाल स्थानिक SQLite रांगेत जतन केला आहे.",
            kn: "ಆಫ್‌ಲೈನ್ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ! ವರದಿಯನ್ನು ಸ್ಥಳೀಯ SQLite ಸರತಿಯಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ."
          };
          alert(offlineMsg[language] || offlineMsg.en);
          resetReportForm();
          setSubmittingReport(false);
          return;
        }

        const res = await fetch("/api/report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        
        const data = await res.json();
        if (data.success) {
          setAiAnalysisResult(data.aiAnalysis);
          // Add immediate notification alert
          setNotifications(prev => [
            {
              id: `notif-${Date.now()}`,
              title: "AI Analysis Complete",
              text: `Report verified with ${data.aiAnalysis.confidence}% confidence. Routed to ${data.aiAnalysis.recommendedDepartment}.`,
              time: "Just now"
            },
            ...prev
          ]);
          // Re-align states
          await loadDashboardData();
          resetReportForm();
          showAlert("success", "Complaint Registered!", "Your neural municipal complaint has been recorded successfully in the database, analyzed by our vision model, and routed to the corresponding public works agency!");
        }
      } catch (err) {
        console.error("Filing failed:", err);
      } finally {
        setSubmittingReport(false);
        setIsCheckingDuplicate(false);
      }
    }, 2500); // 2.5 seconds scanning simulation process
  };

  const resetReportForm = () => {
    setReportTitle("");
    setReportDesc("");
    setReportDescLocal("");
    setLastModifiedField(null);
    setImageFileUrl("");
    setVoiceFeedbackText("");
  };

  const triggerOnlineSync = () => {
    if (offlineQueue.length === 0) return;
    setIsOffline(false);
    alert(`Syncing ${offlineQueue.length} offline complaints to server database via AI engine...`);
    offlineQueue.forEach(async (item) => {
      await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
    });
    setOfflineQueue([]);
    setTimeout(() => {
      loadDashboardData();
    }, 1500);
  };

  // Upvoting to verify complaints
  const handleVerifyVote = async (reportId: string, type: "verify" | "reject") => {
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId,
          userId: currentUser.id,
          voteType: type
        }),
      });
      const data = await res.json();
      if (data.success) {
        await loadDashboardData();
        // Trigger notification check as well
        setNotifications([
          { id: `notif-${Date.now()}`, title: "Verification Registereded", text: "Your support vote is saved! System updated.", time: "Just now" },
          ...notifications
        ]);
      } else {
        alert(data.error || "Failed to register verification.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Automated verify & upvote callback for the duplicate pop-up match
  const handleVerifyDuplicate = async (reportId: string) => {
    try {
      await handleVerifyVote(reportId, "verify");
      resetReportForm();
      setShowDuplicateModal(false);
      setDetectedDuplicateReport(null);
      
      // Award premium aesthetic notifications
      setNotifications(prev => [
        {
          id: `dup-notif-${Date.now()}`,
          title: "Verify Synergy Awarded",
          text: "Smart incident merge complete! +30 reputation points awarded.",
          time: "Just now"
        },
        ...prev
      ]);
    } catch (e) {
      console.error("Failed to merge & upvote duplicate:", e);
    }
  };

  // Dispatch dispatch assignments manually
  const handleAssignWorker = async (reportId: string, workerId: string) => {
    try {
      const res = await fetch("/api/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId, workerId })
      });
      const data = await res.json();
      if (data.success) {
        await loadDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Field Worker updates completion stages
  const handleWorkerAction = async (reportId: string, action: "route" | "resolve") => {
    try {
      const res = await fetch("/api/worker-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId, action, afterImageUrl: completionImageUrl })
      });
      const data = await res.json();
      if (data.success) {
        setCompletionImageUrl("");
        await loadDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Closure Agent Computer Vision validation
  const handleClosureAgentVerify = async (reportId: string, customAfterUrl?: string) => {
    try {
      setClosureVerifying(reportId);
      const res = await fetch("/api/simulate-after-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          reportId, 
          afterImageUrl: customAfterUrl || completionImageUrl || "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=800" 
        })
      });
      const data = await res.json();
      if (data.success) {
        setCompletionImageUrl("");
        await loadDashboardData();
        setNotifications(prev => [
          {
            id: `notif-${Date.now()}`,
            title: "CV Verification Passed",
            text: `Incident ${reportId} auto-closed. Quality rating: 94.5/100 (HIGH).`,
            time: "Just now"
          },
          ...prev
        ]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setClosureVerifying(null);
    }
  };

  // Automated 90s Hackathon Demo Simulator Loop
  const startDemoPlaySimulator = async () => {
    if (demoRunning) return;
    setDemoRunning(true);
    setDemoStep(1);
    setDemoLog([]);

    const log = (msg: string) => {
      setDemoLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    };

    try {
      log("🚀 Initializing 90-Second Hackathon Demo Loop...");
      setRoleMode("citizen");
      await new Promise(r => setTimeout(r, 2000));

      // 1. Submit report
      log("📝 Step 1: Citizen is filing a new high-severity pothole...");
      setReportTitle("Severe deep asphalt fissure on Indiranagar double crossing");
      setReportDesc("This fissure is exposing concrete support aggregates and causing bike tire ruptures.");
      setReportCategory("Pothole");
      setImageFileUrl("/src/assets/images/indian_road_pothole_1782229953212.jpg");
      await new Promise(r => setTimeout(r, 3000));

      log("⚡ Step 2: Multi-Agent AI system analyzing complaint...");
      setDemoStep(2);
      const resReport = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Severe deep asphalt fissure on Indiranagar double crossing",
          description: "This fissure is exposing concrete support aggregates and causing bike tire ruptures. Checked via free-tier computer vision.",
          category: "Pothole",
          imageUrl: "/src/assets/images/indian_road_pothole_1782229953212.jpg",
          reporterId: "user-1",
          reporterName: "Rohan Sen",
          coordinates: { lat: 12.9716, lng: 77.5946, address: "Double Crossing, Indiranagar, Bengaluru" }
        })
      });
      const reportData = await resReport.json();
      const newReportId = reportData.report?.id || "rep-demo";
      await loadDashboardData();
      log(`🤖 Planner: Set workflow. Vision: Verified Pothole. Verification: Uniqueness APPROVED. Routing: Sent to BBMP-ROAD.`);
      await new Promise(r => setTimeout(r, 3000));

      // 2. Worker assignment
      log("🔧 Step 3: Area Supervisor dispatches worker Suresh Kumar...");
      setDemoStep(3);
      setRoleMode("worker");
      await handleAssignWorker(newReportId, "worker-2");
      await new Promise(r => setTimeout(r, 3000));

      // 3. Worker solves with CV audit
      log("🎥 Step 4: Suresh completes road patch & runs Closure Agent CV validation...");
      setDemoStep(4);
      setCompletionImageUrl("https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=800");
      await new Promise(r => setTimeout(r, 3000));

      log("🔍 Step 5: Closure Agent scanning before/after photos...");
      await handleClosureAgentVerify(newReportId, "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=800");
      await new Promise(r => setTimeout(r, 3000));

      // 4. Update twin
      log("🌐 Step 6: Recalculating Digital Twin health indices & Taxpayer Savings...");
      setDemoStep(5);
      setRoleMode("digital_twin");
      await new Promise(r => setTimeout(r, 3000));

      log("🎉 Step 7: Completed! Impact savings updated! Dashboard reflects premium efficiency.");
      setRoleMode("impact");
      log("📊 Operational compliance remains at 89.2% with ₹2,500 budget saved!");
    } catch (e) {
      log(`⚠️ Demo halted: ${e}`);
    } finally {
      setDemoRunning(false);
      setDemoStep(0);
    }
  };

  // Reset demo playground database state
  const resetDemoEnvironment = async () => {
    if (confirm("Reset current municipal playground states back to default seed?")) {
      const res = await fetch("/api/reset", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        await loadDashboardData();
      }
    }
  };

  const handleImageValidation = async (base64Data: string) => {
    setIsAnalyzingImage(true);
    try {
      const response = await fetch("/api/validate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: base64Data })
      });
      const data = await response.json();
      if (data.success) {
        if (!data.isValid) {
          showAlert(
            "error",
            "Invalid Image Detected",
            data.reason || "The uploaded image does not depict a valid public infrastructure issue. Please take a clear photo of an infrastructure issue listed under the categories.",
            data.quality_feedback
          );
          setImageFileUrl("");
        } else if (data.isBlurry || data.isDark) {
          let warnMsg = "";
          if (data.isBlurry) warnMsg += "The photo is too blurry or out of focus. ";
          if (data.isDark) warnMsg += "The photo is too dark or poorly lit. ";
          warnMsg += "Please snap a clearer, well-lit photo of the issue to ensure fast authority verification!";
          
          showAlert(
            "warning",
            "Poor Image Quality Detected",
            warnMsg,
            data.quality_feedback || "Hold the camera steady in daylight, or turn on your flashlight."
          );
          setImageFileUrl("");
        } else {
          setImageFileUrl(base64Data);
          if (data.detectedCategory) {
            setReportCategory(data.detectedCategory);
            if (!reportTitle) {
              setReportTitle(`Spotted dangerous ${data.detectedCategory}`);
            }
          }
          showAlert(
            "success",
            "Image Validated Successfully",
            `Photo evidence matched successfully!\n\nDetected Category: ${data.detectedCategory || "Municipal Issue"}\nConfidence Level: ${data.confidence}%`
          );
        }
      } else {
        setImageFileUrl(base64Data);
        showAlert("success", "Evidence Uploaded", "Photo evidence uploaded successfully!");
      }
    } catch (err) {
      console.error("Error validating image:", err);
      setImageFileUrl(base64Data); // Fallback to avoid blocking on API timeout
      showAlert("success", "Evidence Uploaded", "Photo evidence uploaded successfully!");
    } finally {
      setIsAnalyzingImage(false);
    }
  };

  // Helper helper to generate responsive Unsplash mocks for potholes, water, lights
  const loadPreSetEvidence = (cat: string) => {
    const images: Record<string, string> = {
      "Pothole": "/src/assets/images/indian_road_pothole_1782229953212.jpg",
      "Garbage": "/src/assets/images/indian_garbage_overflow_1782229992962.jpg",
      "Water Leakage": "/src/assets/images/indian_water_leak_1782229974800.jpg",
      "Broken Streetlight": "/src/assets/images/indian_electrical_hazard_1782230009017.jpg",
      "Drainage Blockage": "/src/assets/images/indian_water_leak_1782229974800.jpg",
      "Public Damage": "/src/assets/images/indian_fallen_tree_1782230027040.jpg"
    };
    setImageFileUrl(images[cat] || images["Pothole"]);
    setReportTitle(`Spotted dangerous ${cat}`);
  };

  // Filtered reports calculation
  const filteredReports = reports.filter((r) => {
    const textMatch = searchFilter === "" || 
      r.title.toLowerCase().includes(searchFilter.toLowerCase()) || 
      r.description.toLowerCase().includes(searchFilter.toLowerCase()) ||
      r.id.toLowerCase().includes(searchFilter.toLowerCase());

    const catMatch = categoryFilter === "All" || r.category === categoryFilter;
    return textMatch && catMatch;
  });

  const activeReport = selectedReportId ? reports.find(r => r.id === selectedReportId) : null;

  // --- SECTIONS TRANSLATIONS OBJECT ---
  const t = {
    en: {
      tagline: "See it. Verify it. Fix it. Prevent it.",
      title: "Community Hero",
      roleSelect: "Role Portal Workspace View",
      totalKarma: "Accumulated Karma",
      activeWarnings: "Active Alerts",
      resolvedComplaints: "Remediated Issues",
      complianceSla: "SLA Progress Rate",
      reportIssueBtn: "File Neural Complaint",
      reportingForm: "Issue Reporter Core",
      duplicateNotice: "Duplicate warning checked relative to database radius.",
      gamifiedPanel: "Karma Leaderboard",
      modQueue: "Moderator Verification Area",
      workerWorkspace: "Field Specialist Dashboard",
      authorizedPanel: "Public Authority Console Overview",
      riskHeadlines: "Neighborhood Risk Forecast Model",
      languageName: "Regional Language Options"
    },
    es: {
      tagline: "Velo. Verifícalo. Arréglalo. Prevélo.",
      title: "Heroe Comunitario",
      roleSelect: "Espacio de Portal de Funciones",
      totalKarma: "Karma Acumulado",
      activeWarnings: "Alertas Activas",
      resolvedComplaints: "Reportes Resueltos",
      complianceSla: "Tasa de Cumplimiento SLA",
      reportIssueBtn: "Presentar Denuncia Neuronal",
      reportingForm: "Registrador de Problemas",
      duplicateNotice: "Advertencia de duplicados evaluada en base al radio del mapa.",
      gamifiedPanel: "Tabla de Clasificación de Karma",
      modQueue: "Cola de Verificación de Moderación",
      workerWorkspace: "Consola de Especialista de Campo",
      authorizedPanel: "Consola de la Autoridad Pública",
      riskHeadlines: "Previsión de Riesgo de Infraestructura",
      languageName: "Idiomas Regionales"
    },
    hi: {
      tagline: "देखें। सत्यापित करें। सुधारें। रोकें।",
      title: "कम्युनिटी हीरो",
      roleSelect: "भूमिका पोर्टल वर्कस्पेस",
      totalKarma: "संचित कर्मा स्कोर",
      activeWarnings: "सक्रिय नागरिक अलर्ट",
      resolvedComplaints: "समाधानित शिकायतें",
      complianceSla: "एसएलए अनुपालन दर",
      reportIssueBtn: "शिकायत दर्ज करें",
      reportingForm: "समस्या रिपोर्टर फ़ॉर्म",
      duplicateNotice: "मानचित्र त्रिज्या के आधार पर डुप्लिकेट की जांच की गई।",
      gamifiedPanel: "कर्मा लीडरबोर्ड",
      modQueue: "मध्यस्थ सत्यापन क्षेत्र",
      workerWorkspace: "फील्ड विशेषज्ञ डैशबोर्ड",
      authorizedPanel: "लोक प्राधिकरण कंसोल",
      riskHeadlines: "पड़ोसी जोखिम पूर्वानुमान मॉडल",
      languageName: "क्षेत्रीय भाषा विकल्प"
    },
    te: {
      tagline: "చూడండి. ధృవీకరించండి. పరిష్కరించండి. నివారించండి.",
      title: "కమ్యూనిటీ హీరో",
      roleSelect: "పాత్ర పోర్టల్ కార్యస్థలం",
      totalKarma: "సంచిత కర్మ స్కోరు",
      activeWarnings: "క్రియాశీల హెచ్చరికలు",
      resolvedComplaints: "పరిష్కరించబడిన సమస్యలు",
      complianceSla: "SLA పురోగతి రేటు",
      reportIssueBtn: "సమస్యను నివేదించండి",
      reportingForm: "సమస్యల నివేదిక ప్యానెల్",
      duplicateNotice: "మ్యాప్ పరిధి ఆధారంగా నకిలీ నివేదిక తనిఖీ చేయబడింది.",
      gamifiedPanel: "కర్మ లీడర్‌బోర్డ్",
      modQueue: "మధ్యవర్తి ధృవీకరణ విభాగం",
      workerWorkspace: "ఫీల్డ్ నిపుణుల డాష్‌బోర్ड",
      authorizedPanel: "ప్రభుత్వ అధికారిక కన్సోల్",
      riskHeadlines: "పరిసరాల ప్రమాద అంచనా నమూనా",
      languageName: "ప్రాంతీయ భాషల ఎంపికలు"
    },
    gu: {
      tagline: "જુઓ. ચકાસો. સુધારો. અટકાવો.",
      title: "કમ્યુનિટી હીરો",
      roleSelect: "ભૂમિકા પોર્ટલ કાર્યસ્થળ",
      totalKarma: "એકત્રિત કર્મ સ્કોર",
      activeWarnings: "સક્રિય નાગરિક ચેતવણીઓ",
      resolvedComplaints: "ઉકેલાયેલી ફરિયાદો",
      complianceSla: "SLA પાલન દર",
      reportIssueBtn: "ફરિયાદ નોંધી લો",
      reportingForm: "સમસ્યા રિપોર્ટર ફોર્મ",
      duplicateNotice: "નકશા ત્રિજ્યાના આધારે નકલની તપાસ કરવામાં આવી.",
      gamifiedPanel: "કર્મ લીડરબોર્ડ",
      modQueue: "મધ્યસ્થ ચકાસણી વિસ્તાર",
      workerWorkspace: "ફીલ્ડ સ્પેશિયાલિસ્ટ ડેશબોર્ડ",
      authorizedPanel: "જાહેર સત્તાધિકારી કન્સોલ",
      riskHeadlines: "પડોશી જોખમ આગાહી મોડેલ",
      languageName: "પ્રાદેશિક ભાષા વિકલ્પો"
    },
    mr: {
      tagline: "पहा. सत्यापित करा. दुरुस्त करा. टाळा.",
      title: "कम्युनिटी हिरो",
      roleSelect: "भूमिका पोर्टल वर्कस्पेस",
      totalKarma: "एकत्रित कर्मा गुण",
      activeWarnings: "सक्रिय नागरिक इशारे",
      resolvedComplaints: "निवारण केलेल्या तक्रारी",
      complianceSla: "SLA पूर्तता दर",
      reportIssueBtn: "तक्रार नोंदवा",
      reportingForm: "समस्या नोंदणी फॉर्म",
      duplicateNotice: "नकाशा त्रिज्येनुसार डुप्लिकेट तक्रार तपासली.",
      gamifiedPanel: "कर्मा लीडरबोर्ड",
      modQueue: "मध्यस्थ पडताळणी विभाग",
      workerWorkspace: "फील्ड तज्ज्ञ डॅशबोर्ड",
      authorizedPanel: "सार्वजनिक प्राधिकरण कन्सोल",
      riskHeadlines: "अंदाजित जोखीम विश्लेषण मॉडेल",
      languageName: "प्रादेशिक भाषा पर्याय"
    },
    kn: {
      tagline: "ನೋಡಿ. ಪರಿಶೀಲಿಸಿ. ಪರಿಹರಿಸಿ. ತಡೆಯಿರಿ.",
      title: "ಕಮ್ಯೂನಿಟಿ ಹೀರೋ",
      roleSelect: "ಪಾತ್ರ ಪೋರ್ಟಲ್ ಕಾರ್ಯಕ್ಷೇತ್ರ",
      totalKarma: "ಸಂಗ್ರಹವಾದ ಕರ್ಮ ಅಂಕಗಳು",
      activeWarnings: "ಸಕ್ರಿಯ ನಾಗರಿಕ ಎಚ್ಚರಿಕೆಗಳು",
      resolvedComplaints: "ಪರಿಹರಿಸಲಾದ ದೂರುಗಳು",
      complianceSla: "SLA ಪ್ರಗತಿ ದರ",
      reportIssueBtn: "ಹೊಸ ದೂರು ದಾಖಲಿಸಿ",
      reportingForm: "ದೂರು ವರದಿಗಾರ ಕೋರ್",
      duplicateNotice: "ನಕ್ಷೆಯ ತ್ರಿಜ್ಯದ ಆಧಾರದ ಮೇಲೆ ನಕಲಿ ದೂರು ಪರಿಶೀಲಿಸಲಾಗಿದೆ.",
      gamifiedPanel: "ಕರ್ಮ ಲೀಡರ್‌ಬೋರ್ಡ್",
      modQueue: "ಮಧ್ಯಸ್ಥಗಾರರ ಪರಿಶೀಲನಾ ವಿಭಾಗ",
      workerWorkspace: "ಕ್ಷೇತ್ರ ತಜ್ಞರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
      authorizedPanel: "ಸಾರ್ವಜನಿಕ ಅಧಿಕಾರ ಕನ್ಸೋಲ್",
      riskHeadlines: "ನೆರೆಹೊರೆಯ ಅಪಾಯ ಮುನ್ಸೂಚನೆ ಮಾದರಿ",
      languageName: "ಪ್ರಾದೇಶಿಕ ಭಾಷಾ ಆಯ್ಕೆಗಳು"
    }
  }[language] || {
    tagline: "See it. Verify it. Fix it. Prevent it.",
    title: "Community Hero",
    roleSelect: "Role Portal Workspace View",
    totalKarma: "Accumulated Karma",
    activeWarnings: "Active Alerts",
    resolvedComplaints: "Remediated Issues",
    complianceSla: "SLA Progress Rate",
    reportIssueBtn: "File Neural Complaint",
    reportingForm: "Issue Reporter Core",
    duplicateNotice: "Duplicate warning checked relative to database radius.",
    gamifiedPanel: "Karma Leaderboard",
    modQueue: "Moderator Verification Area",
    workerWorkspace: "Field Specialist Dashboard",
    authorizedPanel: "Public Authority Console Overview",
    riskHeadlines: "Neighborhood Risk Forecast Model",
    languageName: "Regional Language Options"
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col lg:flex-row font-sans text-slate-800 transition-colors duration-200">
      
      {/* ----------------- SLEEK INTERFACE ASIDE NAVIGATION ----------------- */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-r border-slate-200 flex flex-col shadow-sm shrink-0">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between lg:block">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/10">
              <ShieldAlert className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-md font-bold text-slate-900 tracking-tight leading-none">Hero.io</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold mt-1">Hyperlocal Response</p>
            </div>
          </div>
          <span className="text-xs lg:hidden bg-blue-100 text-blue-700 px-2 py-1 rounded font-medium capitalize">
            {roleMode} View
          </span>
        </div>

        <nav className="p-4 lg:space-y-1 space-y-0 flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-2 lg:gap-1 scrollbar-none items-center lg:items-stretch">
          <div className="text-[10px] font-bold text-slate-400 uppercase px-3 py-1.5 hidden lg:block tracking-wider">Operational View</div>
          
          <button
            onClick={() => { setRoleMode("citizen"); setCitizenActiveTab("dashboard"); setSelectedReportId(null); }}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md font-medium text-xs transition duration-150 shrink-0 lg:text-left text-center w-auto lg:w-full ${
              roleMode === "citizen" && citizenActiveTab === "dashboard"
                ? "bg-blue-50 text-blue-700 font-semibold"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${roleMode === "citizen" && citizenActiveTab === "dashboard" ? "bg-blue-600" : "bg-transparent"}`}></span>
            Command Center
          </button>

          <button
            onClick={() => { setRoleMode("citizen"); setCitizenActiveTab("leaderboard"); setSelectedReportId(null); }}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md font-medium text-xs transition duration-150 shrink-0 lg:text-left text-center w-auto lg:w-full ${
              roleMode === "citizen" && citizenActiveTab === "leaderboard"
                ? "bg-blue-50 text-blue-700 font-semibold"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${roleMode === "citizen" && citizenActiveTab === "leaderboard" ? "bg-blue-600" : "bg-transparent"}`}></span>
            🏆 Karma Leaderboard
          </button>

          {isAdmin(currentUser) && (
            <>
              <button
                onClick={() => { setRoleMode("moderator"); setSelectedReportId(null); }}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md font-medium text-xs transition duration-150 shrink-0 lg:text-left text-center w-auto lg:w-full ${
                  roleMode === "moderator"
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${roleMode === "moderator" ? "bg-blue-600" : "bg-transparent"}`}></span>
                Live Incident Feed
              </button>

              <button
                onClick={() => { setRoleMode("authority"); setSelectedReportId(null); }}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md font-medium text-xs transition duration-150 shrink-0 lg:text-left text-center w-auto lg:w-full ${
                  roleMode === "authority"
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${roleMode === "authority" ? "bg-blue-600" : "bg-transparent"}`}></span>
                Authority Heatmap
              </button>

              <div className="text-[10px] font-bold text-slate-400 uppercase px-3 py-1.5 hidden lg:block tracking-wider mt-3">Predictive Engine</div>

              <button
                onClick={() => { setRoleMode("digital_twin"); setSelectedReportId(null); }}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md font-medium text-xs transition duration-150 shrink-0 lg:text-left text-center w-auto lg:w-full ${
                  roleMode === "digital_twin"
                    ? "bg-emerald-50 text-emerald-700 font-semibold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${roleMode === "digital_twin" ? "bg-emerald-600" : "bg-transparent"}`}></span>
                🌐 Digital Twin Index
              </button>

              <button
                onClick={() => { setRoleMode("impact"); setSelectedReportId(null); }}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md font-medium text-xs transition duration-150 shrink-0 lg:text-left text-center w-auto lg:w-full ${
                  roleMode === "impact"
                    ? "bg-purple-50 text-purple-700 font-semibold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${roleMode === "impact" ? "bg-purple-600" : "bg-transparent"}`}></span>
                📊 Impact & Analytics
              </button>

              <div className="text-[10px] font-bold text-slate-400 uppercase px-3 py-1.5 hidden lg:block tracking-wider mt-3">Intelligence</div>

              <button
                onClick={() => { setRoleMode("worker"); setSelectedReportId(null); }}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md font-medium text-xs transition duration-150 shrink-0 lg:text-left text-center w-auto lg:w-full ${
                  roleMode === "worker"
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${roleMode === "worker" ? "bg-blue-600" : "bg-transparent"}`}></span>
                Worker Dispatch
              </button>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-slate-100 hidden lg:block mt-auto space-y-2">
          {firebaseUser ? (
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-2.5 bg-slate-900 rounded-xl shadow-md border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center font-bold text-white text-xs shrink-0">
                  {currentUser.name ? currentUser.name.split(" ").map(n => n[0]).join("") : "U"}
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
                  <p className="text-[9px] text-slate-400 truncate">{currentUser.email}</p>
                </div>
              </div>
              <button
                onClick={async () => {
                  localStorage.removeItem("local_user");
                  setCurrentUser({
                    id: "user-1",
                    name: "Alex Rivera",
                    email: "alex.rivera@community.org",
                    role: "citizen",
                    points: 340,
                    reputation: 92,
                    badges: ["First Rep", "Pothole Patrol", "Verification Squad"],
                    solvedCount: 12,
                    reportedCount: 15,
                  });
                  setFirebaseUser(null);
                  setRoleMode("citizen");
                  await firebaseSignOut(auth);
                  setNotifications(prev => [
                    {
                      id: `logout-${Date.now()}`,
                      title: "Cloud Session Closed",
                      text: "Successfully signed out of your Firebase cloud account.",
                      time: "Just now"
                    },
                    ...prev
                  ]);
                }}
                className="w-full py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-[10px] font-bold transition uppercase flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-slate-400" />
                Sign Out from Cloud
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-left">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Running Guest Mode</p>
                <p className="text-[10px] text-slate-600 mt-0.5 leading-normal">Authenticate to save your reports & sync with the regional digital twin.</p>
              </div>
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition uppercase flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                <LogIn className="w-4 h-4" />
                Sign In / Sign Up
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ----------------- MAIN DESKTOP CONTENT COLUMN ----------------- */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        
        {/* SLEEK SUB HEADER */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 lg:px-8 flex items-center justify-between shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="text-emerald-600 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              System Live
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500">{reports.filter(r => r.status !== "resolved").length} Open Alerts</span>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <span className="text-emerald-700 font-mono hidden sm:inline">{currentUser.points} Pts Karma</span>
          </div>

          <div className="flex items-center gap-3">
            
            {/* Search Input Filter for Visual Customization (updates searchFilter) */}
            <div className="relative hidden md:block">
              <input 
                type="text" 
                placeholder="Search cases..." 
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="bg-slate-100 text-xs px-4 py-1.5 rounded-full w-48 lg:w-64 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
              />
              <Search className="absolute right-3 top-2.5 w-3.5 h-3.5 text-slate-450" />
            </div>

            {/* Region & Language Selector Dropdown */}
            <div className="relative flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-blue-600 shrink-0" />
              <select
                value={currentRegionId}
                onChange={(e) => {
                  const targetRegionId = e.target.value;
                  setCurrentRegionId(targetRegionId);
                  const selectedReg = REGIONS.find(r => r.id === targetRegionId);
                  if (selectedReg) {
                    setLanguage(selectedReg.languageCode);
                    // Automatically re-align GPS location to match selected region
                    setSelectedGPSLocation(selectedReg.defaultLocation);
                  }
                }}
                className="bg-slate-50 hover:bg-slate-100 border border-slate-200 pl-2 pr-7 py-1.5 rounded-lg text-slate-700 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer appearance-none"
                title={t.languageName}
              >
                {REGIONS.map(reg => (
                  <option key={reg.id} value={reg.id}>
                    {reg.name}
                  </option>
                ))}
              </select>
              <div className="absolute right-2.5 top-3 pointer-events-none w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-t-[5px] border-t-slate-500"></div>
            </div>

            {/* Simulated Offline Mode Toggler */}
            <button 
              onClick={() => {
                if (isOffline) {
                  triggerOnlineSync();
                } else {
                  setIsOffline(true);
                  const switchedMsg: Record<string, string> = {
                    en: "Switched Offline. No real-time network routes compiled.",
                    es: "Desconectado. Los reportes se almacenarán localmente.",
                    hi: "ऑफ़लाइन मोड चालू। कोई वास्तविक समय नेटवर्क कनेक्शन नहीं है।",
                    te: "ఆఫ్‌లైన్‌కు మారారు. ఎటువంటి రియಲ್ టైమ్ నెట్‌వర్క్ కనెక్షన్ లేదు.",
                    gu: "ઓફલાઇન બદલાયેલ છે. કોઈ રીઅલ-ટાઇમ નેટવર્ક જોડાણ નથી.",
                    mr: "ऑफलाइन मोडमध्ये बदलले. रिअल-टाइम नेटवर्क जोडणी नाही.",
                    kn: "ಆಫ್‌ಲೈನ್‌ಗೆ ಬದಲಾಯಿಸಲಾಗಿದೆ. ಯಾವುದೇ ನೈಜ-ಸಮಯದ ನೆಟ್‌ವರ್ಕ್ ಸಂಪರ್ಕವಿಲ್ಲ."
                  };
                  alert(switchedMsg[language] || switchedMsg.en);
                }
              }}
              className={`p-2 rounded-lg flex items-center gap-1.5 text-xs font-mono transition border cursor-pointer ${
                isOffline 
                  ? "bg-amber-100 text-amber-800 border-amber-350" 
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
              }`}
              title="Toggle Offline Reporting"
            >
              <WifiOff className="w-4 h-4" />
              <span className="hidden sm:inline">{isOffline ? "Offline" : "Online"}</span>
              {offlineQueue.length > 0 && (
                <span className="bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded text-[10px] font-bold">
                  {offlineQueue.length}
                </span>
              )}
            </button>

            {/* Notifications panel dropdown icon */}
            <div className="relative font-sans">
              <button 
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                className="bg-slate-50 hover:bg-slate-100 border border-slate-200 p-2 rounded-lg text-slate-600 relative transition cursor-pointer"
              >
                <Clock className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></span>
                )}
              </button>

              <AnimatePresence>
                {showNotifDropdown && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-2xl p-4 text-slate-800 z-50 text-left"
                  >
                    <div className="flex justify-between items-center pb-2 mb-2 border-b border-slate-150">
                      <h4 className="font-bold text-xs tracking-wide uppercase text-slate-500">Live Feed Updates</h4>
                      <button 
                        onClick={() => setNotifications([])} 
                        className="text-xs text-slate-400 hover:text-slate-600"
                      >
                        Clear
                      </button>
                    </div>

                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-4">No new municipal issues resolved.</p>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className="text-xs bg-slate-50 p-2.5 rounded-lg border-l-2 border-blue-500">
                            <p className="font-bold mb-0.5 text-slate-950">{n.title}</p>
                            <p className="text-slate-600 leading-relaxed mb-1">{n.text}</p>
                            <span className="text-[10px] text-slate-400 font-mono">{n.time}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Firebase Cloud Auth Status */}
            {firebaseUser ? (
              <div className="flex items-center gap-2 border border-emerald-200/60 bg-emerald-50/50 pl-2.5 pr-2 py-1.5 rounded-xl">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span className="text-[11px] font-bold text-slate-700 truncate max-w-[96px]">
                  {currentUser.name}
                </span>
                <button
                  onClick={async () => {
                    localStorage.removeItem("local_user");
                    setCurrentUser({
                      id: "user-1",
                      name: "Alex Rivera",
                      email: "alex.rivera@community.org",
                      role: "citizen",
                      points: 340,
                      reputation: 92,
                      badges: ["First Rep", "Pothole Patrol", "Verification Squad"],
                      solvedCount: 12,
                      reportedCount: 15,
                    });
                    setFirebaseUser(null);
                    setRoleMode("citizen");
                    await firebaseSignOut(auth);
                    setNotifications(prev => [
                      {
                        id: `logout-${Date.now()}`,
                        title: "Cloud Session Closed",
                        text: "Successfully signed out of your Firebase cloud account.",
                        time: "Just now"
                      },
                      ...prev
                    ]);
                  }}
                  className="p-1 hover:bg-slate-150 rounded text-slate-400 hover:text-red-500 transition cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-500/10 shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In / Register</span>
              </button>
            )}

            {/* Reset Environment demo parameters */}
            <button 
              onClick={resetDemoEnvironment}
              className="bg-red-50 hover:bg-red-100 border border-red-200 p-2 rounded-lg text-red-600 transition cursor-pointer shrink-0"
              title="Reset Database to Seed State"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

          </div>
        </header>

        {/* WORKSPACE OPERATIONS GRID */}
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto flex flex-col gap-6 bg-[#f8fafc]">
          

          
          {/* Dynamic Universal KPI Stats Section */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 shrink-0 text-left">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-[10px] lg:text-[11px] text-slate-400 uppercase font-bold tracking-wider mb-1">Open Warnings</p>
              <div className="flex items-baseline gap-2">
                <span className="text-xl lg:text-2xl font-bold text-slate-900">{reports.filter(r => r.status !== "resolved").length}</span>
                <span className="text-[10px] lg:text-[11px] text-emerald-600 font-bold block">+12%</span>
              </div>
              <div className="h-1 w-full bg-slate-100 rounded-full mt-3 overflow-hidden">
                <div className="w-3/4 h-full bg-blue-600 rounded-full"></div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-[10px] lg:text-[11px] text-slate-400 uppercase font-bold tracking-wider mb-1">AI Classification Match</p>
              <div className="flex items-baseline gap-2">
                <span className="text-xl lg:text-2xl font-bold text-slate-900">94.2%</span>
                <span className="text-[10px] lg:text-[11px] text-emerald-600 font-bold">High</span>
              </div>
              <div className="h-1 w-full bg-slate-100 rounded-full mt-3 overflow-hidden">
                <div className="w-11/12 h-full bg-emerald-500 rounded-full"></div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-[10px] lg:text-[11px] text-slate-400 uppercase font-bold tracking-wider mb-1">Mean Fix SLA Tracker</p>
              <div className="flex items-baseline gap-2">
                <span className="text-xl lg:text-2xl font-bold text-slate-900">{dashboardStats?.averageResolutionHours || "14.2h"}</span>
                <span className="text-[10px] lg:text-[11px] text-emerald-600 font-bold">-0.8h</span>
              </div>
              <div className="h-1 w-full bg-slate-100 rounded-full mt-3 overflow-hidden">
                <div className="w-2/5 h-full bg-amber-400 rounded-full"></div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-[10px] lg:text-[11px] text-slate-400 uppercase font-bold tracking-wider mb-1">Preventative Maintenance</p>
              <div className="flex items-baseline gap-2">
                <span className="text-xl lg:text-2xl font-bold text-slate-900">Standard</span>
                <span className="text-[10px] lg:text-[11px] text-blue-600 font-bold">Predictive</span>
              </div>
              <div className="h-1 w-full bg-slate-100 rounded-full mt-3 overflow-hidden">
                <div className="w-1/2 h-full bg-slate-400 rounded-full"></div>
              </div>
            </div>
          </section>

        {roleMode === "citizen" && (
          <div>
            {citizenActiveTab === "dashboard" ? (
              <div className="space-y-8">
            
            {/* CITIZEN MODULE: COMMUNITY PATROL (TOP EXPANSIVE CARD) */}
            <div className="w-full flex flex-col">
              <div className="bg-slate-950 text-slate-100 p-6 md:p-8 rounded-3xl border-8 border-slate-800 shadow-2xl relative overflow-hidden flex flex-col max-w-4xl mx-auto w-full">
                
                {/* AI Agent Duplicate Check Process Overlay */}
                {isCheckingDuplicate && (
                  <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-30 flex flex-col items-center justify-center p-6 space-y-6 text-center animate-in fade-in duration-200">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full border-4 border-emerald-500/20 flex items-center justify-center relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/15 to-transparent animate-spin-slow"></div>
                        <Globe className="w-9 h-9 text-emerald-400 animate-pulse" />
                      </div>
                      <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full animate-ping"></div>
                    </div>

                    <div className="space-y-1.5">
                      <h4 className="text-sm font-bold text-emerald-400 font-mono uppercase tracking-wider">AI Agent Security Grid</h4>
                      <p className="text-[10px] text-slate-400 leading-normal">Comparing pixel signatures & coordinates with existing reports...</p>
                    </div>

                    <div className="w-full bg-slate-900 border border-slate-850 rounded-xl p-3 text-left space-y-2 font-mono text-[9px] text-slate-300">
                      <div className="flex items-center gap-1.5 text-emerald-400">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                        <span>🛰️ SENTINEL GPS SATELLITE</span>
                      </div>
                      <div className="text-slate-400 pl-3">Matching coordinate tags to active incidents...</div>
                      <div className="flex items-center gap-1.5 text-emerald-400">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                        <span>📸 VISION SIGNATURE GUARD</span>
                      </div>
                      <div className="text-slate-400 pl-3">Analyzing images for duplicate assets...</div>
                    </div>

                    <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden relative">
                      <div className="h-full bg-emerald-400 rounded-full absolute left-0 top-0 animate-[shimmer_1.5s_infinite_ease-in-out]" style={{ width: '80%' }}></div>
                    </div>
                  </div>
                )}

                <div className="pt-2 space-y-4">
                  
                  {/* Citizen app tagline */}
                  <div className="text-center pt-2">
                    <h3 className="text-lg font-bold font-display tracking-tight text-white flex items-center justify-center gap-1.5">
                      <AlertTriangle className="w-5 h-5 text-emerald-400" />
                      Community Patrol
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      AI Powered Urban Safety Network
                    </p>
                  </div>

                  {/* Offline active warning banner */}
                  {isOffline && (
                    <div className="bg-amber-500/10 border border-amber-500/30 p-2 rounded-xl text-center text-xs text-amber-400 font-mono">
                      📴 Offline storage queue activated
                    </div>
                  )}

                  <form onSubmit={handleCreateReport} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Left Column of Form: Select language, Voice assistance, Photo evidence */}
                      <div className="space-y-4">
                        {/* 1. Select Language Option */}
                        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1.5 text-left">
                          <label className="block text-[11px] text-slate-400 uppercase tracking-wider font-semibold flex items-center justify-between">
                            <span>Select Filing Language:</span>
                            <span className="text-[10px] text-slate-500 capitalize flex items-center gap-0.5 font-mono">
                              <Globe className="w-3.5 h-3.5 text-emerald-400 animate-spin-slow" />
                              Multi-Lang Active
                            </span>
                          </label>
                          <select
                            value={filingLanguage}
                            onChange={(e) => {
                              const newLang = e.target.value;
                              setFilingLanguage(newLang);
                              setLastModifiedField("english"); // reset trigger to update with local translation
                              
                              // Dynamically sync general language and region so map and form labels align perfectly!
                              setLanguage(newLang);
                              const matchedReg = REGIONS.find(r => r.languageCode === newLang);
                              if (matchedReg) {
                                setCurrentRegionId(matchedReg.id);
                                setSelectedGPSLocation(matchedReg.defaultLocation);
                              }
                            }}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 transition"
                          >
                            <option value="en">English (Default National)</option>
                            <option value="kn">ಕನ್ನಡ (Kannada - Karnataka)</option>
                            <option value="te">తెలుగు (Telugu - Telangana)</option>
                            <option value="gu">ગુજરાતી (Gujarati - Gujarat)</option>
                            <option value="mr">मराठी (Marathi - Maharashtra)</option>
                            <option value="hi">हिन्दी (Hindi - Delhi NCR)</option>
                            <option value="es">Español (Spanish - Intl)</option>
                            <option value="ta">ta-IN (Tamil - Tamil Nadu)</option>
                            <option value="bn">bn-IN (Bengali - West Bengal)</option>
                          </select>
                          {filingLanguage !== "en" && (
                            <div className="text-[9px] text-emerald-400 font-mono bg-emerald-950/20 p-1.5 rounded border border-emerald-900/30 mt-1 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping shrink-0"></span>
                              <span>AI active: Translating text automatically in real-time</span>
                            </div>
                          )}
                        </div>

                        {/* 2. Fast Neural Filing Assist Section */}
                        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-3 text-left">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider font-mono">Fast Neural Filing Assist</span>
                            {isTranslating && (
                              <span className="text-[9px] text-amber-400 font-mono animate-pulse">AI Translating...</span>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={handleSimulateVoiceInput}
                              disabled={isVoiceRecording}
                              className={`py-2 px-3 rounded-lg flex flex-col items-center justify-center gap-1 text-center transition ${
                                isVoiceRecording 
                                  ? "bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse" 
                                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                              }`}
                            >
                              <Volume2 className="w-4 h-4" />
                              <span className="text-[9px] font-bold">Voice Report</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setIsCameraModalOpen(true);
                              }}
                              className="bg-slate-800 hover:bg-slate-700 py-2 px-3 rounded-lg text-slate-200 border border-slate-700 flex flex-col items-center justify-center gap-1 text-center transition"
                            >
                              <Camera className="w-4 h-4 text-emerald-400" />
                              <span className="text-[9px] font-bold">Snap Evidence</span>
                            </button>
                          </div>

                          {/* Manual Voice Report Transcription: Selected Language */}
                          <div className="space-y-1">
                            <label className="block text-[9px] text-slate-400 font-mono uppercase tracking-wider">
                              🎤 Manual Voice Report Transcription ({filingLanguage === "en" ? "English" : REGIONS.find(r => r.languageCode === filingLanguage)?.languageName?.split(" (")[0] || filingLanguage}):
                            </label>
                            <textarea
                              rows={2}
                              placeholder={filingLanguage === "en" ? "Type your local description..." : getRegionalPlaceholder(filingLanguage)}
                              value={reportDescLocal}
                              onChange={(e) => {
                                setReportDescLocal(e.target.value);
                                setLastModifiedField("local");
                                if (!reportTitle) {
                                  setReportTitle(`Complaint in ${selectedGPSLocation.address.split(',')[0]}`);
                                }
                              }}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 transition resize-none"
                            />
                          </div>

                          {/* Manual Voice Report Transcription: English */}
                          <div className="space-y-1">
                            <label className="block text-[9px] text-slate-400 font-mono uppercase tracking-wider">
                              🎤 Manual Voice Report Transcription (English):
                            </label>
                            <textarea
                              rows={2}
                              placeholder="Type English description or auto-translate from above..."
                              value={reportDesc}
                              onChange={(e) => {
                                setReportDesc(e.target.value);
                                setLastModifiedField("english");
                                if (!reportTitle) {
                                  setReportTitle(`Manual report near ${selectedGPSLocation.address.split(',')[0]}`);
                                }
                              }}
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 transition resize-none"
                            />
                          </div>

                          {voiceFeedbackText && (
                            <div className="text-[10px] bg-slate-950 p-2 rounded border border-slate-800 text-emerald-400 font-mono max-h-16 overflow-y-auto">
                              {voiceFeedbackText}
                            </div>
                          )}
                        </div>

                        {/* 3. Photo Evidence File Upload: must */}
                        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-850 space-y-2 text-left">
                          <div className="flex items-center justify-between">
                            <label className="block text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                              📸 Photo Evidence File Upload: <span className="text-rose-400 font-mono">*MUST</span>
                            </label>
                            {imageFileUrl && (
                              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950 border border-emerald-800 px-1.5 py-0.5 rounded">
                                Verified
                              </span>
                            )}
                          </div>

                          <div className="border border-dashed border-slate-800 rounded-lg p-2.5 text-center hover:border-emerald-500/50 transition bg-slate-950 relative">
                            {isAnalyzingImage ? (
                              <div className="flex flex-col items-center justify-center py-2 space-y-2">
                                <RefreshCw className="w-5 h-5 text-emerald-400 animate-spin" />
                                <span className="text-[9px] font-semibold text-emerald-400 animate-pulse">Analyzing image with neural vision...</span>
                              </div>
                            ) : (
                              <>
                                <input
                                  type="file"
                                  id="applet-photo-upload"
                                  accept="image/*"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      const base64Url = reader.result as string;
                                      handleImageValidation(base64Url);
                                    };
                                    reader.readAsDataURL(file);
                                  }}
                                  className="hidden"
                                />
                                <label htmlFor="applet-photo-upload" className="cursor-pointer flex flex-col items-center justify-center py-1">
                                  <UploadCloud className="w-5 h-5 text-emerald-400 mb-0.5" />
                                  <span className="text-[9px] font-semibold text-slate-300">Upload Evidence Photo</span>
                                  <span className="text-[8px] text-slate-500">Tap to upload live evidence</span>
                                </label>
                              </>
                            )}
                          </div>

                          {/* Image Preview Window */}
                          {imageFileUrl && (
                            <div className="relative rounded-lg overflow-hidden border border-slate-800 h-28 w-full shadow-lg group mt-1.5 bg-slate-950">
                              <img 
                                src={imageFileUrl} 
                                alt="Evidence Snap" 
                                className="w-full h-full object-cover" 
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent flex items-end p-2">
                                <span className="text-[8px] font-mono text-emerald-400 uppercase bg-slate-900/90 px-1.5 py-0.5 rounded border border-emerald-500/20">
                                  Neural scan verified
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setImageFileUrl("");
                                  setDetectedDuplicateReport(null);
                                }}
                                className="absolute top-1 right-1 bg-rose-950/90 border border-rose-800/40 text-rose-300 text-[8px] px-1.5 py-0.5 rounded cursor-pointer hover:bg-rose-900 transition shadow-md"
                              >
                                Remove
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right Column of Form: Title, Category, Coordinates, Submit button */}
                      <div className="space-y-4 flex flex-col justify-between">
                        <div className="space-y-4">
                          {/* 4. Title / Location Anchor */}
                          <div className="text-left bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                            <label className="block text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                              Title / Location Anchor:
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Major street water pipeline burst"
                              value={reportTitle}
                              onChange={(e) => setReportTitle(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 transition"
                              required
                            />
                          </div>

                          {/* 5. Issue Type Category */}
                          <div className="text-left bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                            <label className="block text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                              Issue Type Category:
                            </label>
                            <select
                              value={reportCategory}
                              onChange={(e) => {
                                setReportCategory(e.target.value);
                              }}
                              className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 transition"
                            >
                              <option value="Pothole">🚧 Pothole (Roads & Highways)</option>
                              <option value="Garbage">🚯 Garbage Overflow (Sanitation)</option>
                              <option value="Water Leakage">💧 Burst pipe flooding (Water Dept)</option>
                              <option value="Broken Streetlight">💡 Broken street beacon (Power dept)</option>
                              <option value="Drainage Blockage">🌧️ Blocked sewers & drains</option>
                              <option value="Public Damage">⚠️ Urban vandals & property damage</option>
                            </select>
                          </div>

                          {/* 6. Geo GPS Coordinate Coordinates Tag */}
                          <div className="text-left bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <label className="block text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                                Geo GPS Coordinate Coordinates Tag:
                              </label>
                              <button
                                type="button"
                                onClick={() => setIsMapModalOpen(true)}
                                className="text-[9px] bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 px-2 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition font-mono uppercase font-bold tracking-tight hover:border-emerald-500/55"
                              >
                                <MapIcon className="w-3.5 h-3.5 text-emerald-400" />
                                Choose on Map
                              </button>
                            </div>
                            <div className="bg-slate-950 p-2 rounded-lg border border-slate-850 text-[9px] font-mono text-slate-300 flex items-center justify-between">
                              <div className="flex items-center gap-1.5 text-slate-400 max-w-[85%]">
                                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                <span className="truncate">
                                  {isResolvingAddress ? "Resolving coordinates..." : selectedGPSLocation.address}
                                </span>
                              </div>
                              <span className="text-[8px] bg-slate-800 text-emerald-400 px-1 rounded shrink-0">Auto GPS</span>
                            </div>
                          </div>
                        </div>

                        {/* Submit Button with Authentication State check */}
                        <div className="pt-4">
                          {!firebaseUser ? (
                            <button
                              type="button"
                              onClick={() => setIsAuthModalOpen(true)}
                              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold p-3.5 rounded-xl transition text-xs shadow-lg flex items-center justify-center gap-1.5 animate-pulse cursor-pointer"
                            >
                              <LogIn className="w-4 h-4" />
                              Please Sign In to File Report
                            </button>
                          ) : (
                            <button
                              type="submit"
                              disabled={submittingReport || isCheckingDuplicate}
                              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold p-3.5 rounded-xl transition text-xs shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              {submittingReport ? (
                                <>
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                  Checking security protocols...
                                </>
                              ) : (
                                <>
                                  <Send className="w-4 h-4" />
                                  File Neural Complaint (+50 XP)
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                    </div>
                  </form>

                </div>

                {/* Cybernetic details footer decoration */}
                <div className="mt-4 pt-3 border-t border-slate-900 flex justify-between items-center text-[9px] font-mono text-slate-500">
                  <span>SYSTEM: SECURE COMPLAINT PROTOCOL ACTIVE</span>
                  <span>LATENCY: 14ms</span>
                </div>

              </div>
            </div>

            {/* CITIZEN MODULE: BOTTOM EXPANSION (NEIGHBORHOOD ACTION TRACKER) */}
            <div className="w-full flex flex-col gap-6">

              {/* AI analysis result feedback window */}
              {aiAnalysisResult && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-slate-100 shadow-2xl relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>
                  
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-emerald-500/20 text-emerald-400 p-2.5 rounded-xl border border-emerald-500/30">
                      <Zap className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold font-display text-lg">Gemini Neural Routing Analysis complete</h3>
                      <p className="text-xs text-slate-400 font-mono">Precision: 92.4% • routed to competent civic crew</p>
                    </div>
                    <button 
                      onClick={() => setAiAnalysisResult(null)}
                      className="ml-auto text-[10px] text-slate-400 hover:text-slate-100 bg-slate-950 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-xl cursor-pointer relative z-10 transition-all font-mono font-bold uppercase tracking-wider"
                    >
                      Dismiss
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                    
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <p className="text-[10px] uppercase text-slate-500 tracking-wider">Class predicted:</p>
                      <p className="font-bold text-emerald-400 text-sm mt-0.5">{aiAnalysisResult.predictedCategory}</p>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <p className="text-[10px] uppercase text-slate-500 tracking-wider">Confidence indices:</p>
                      <p className="font-bold text-white text-sm mt-0.5">{aiAnalysisResult.confidence}% match</p>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <p className="text-[10px] uppercase text-slate-500 tracking-wider">Calculated Severity:</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="w-2 h-2 rounded-full bg-red-500"></span>
                        <p className="font-bold text-white text-sm uppercase">{aiAnalysisResult.predictedSeverity}</p>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <p className="text-[10px] uppercase text-slate-500 tracking-wider">Responding Group:</p>
                      <p className="font-bold text-slate-300 text-[11px] truncate mt-0.5">{aiAnalysisResult.recommendedDepartment}</p>
                    </div>

                  </div>

                  <p className="mt-4 text-[11px] font-mono leading-relaxed bg-slate-950/50 p-3 rounded-lg border border-slate-800/40 text-slate-300">
                    💡 <strong>AI Analysis Notes:</strong> {aiAnalysisResult.notes || "Auto-routed to regional service crews based on coordinates perimeter overlay. Threat resolved targets within 24 hours."}
                  </p>

                </motion.div>
              )}

              {/* Citizen reports exploration deck */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-5 border-b border-slate-100">
                  <div>
                    <h3 className="text-xl font-bold font-display text-slate-900">
                      Neighborhood Action Tracker
                    </h3>
                    <p className="text-xs text-slate-500">
                      Explore ongoing community repairs and verify threat items to collect points.
                    </p>
                  </div>

                  {/* Category filters */}
                  <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl">
                    {["All", "Pothole", "Garbage", "Water Leakage", "Broken Streetlight"].map((c) => (
                      <button
                        key={c}
                        onClick={() => setCategoryFilter(c)}
                        className={`px-3 py-1 text-xs rounded-lg font-medium transition ${
                          categoryFilter === c 
                            ? "bg-white text-slate-900 shadow-sm" 
                            : "text-slate-500 hover:text-slate-900"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`grid grid-cols-1 ${activeReport ? "lg:grid-cols-12" : ""} gap-6 mt-6`}>
                  {/* Left Column: List of filtered reports */}
                  <div className={`${activeReport ? "lg:col-span-6 xl:col-span-7" : "col-span-full"}`}>
                    <div className={`grid gap-4 ${activeReport ? "grid-cols-1 xl:grid-cols-2" : "grid-cols-1 md:grid-cols-2"}`}>
                      {filteredReports.length === 0 ? (
                        <div className="col-span-full text-center py-12 text-slate-400">
                          <FileText className="w-12 h-12 mx-auto mb-3" />
                          <p className="text-sm">No municipal reports active in selected criteria.</p>
                        </div>
                      ) : (
                        filteredReports.map((report) => {
                          const categoryIcons: Record<string, React.ReactNode> = {
                            "Pothole": <Hammer className="w-4 h-4 text-amber-500" />,
                            "Garbage": <Trash2 className="w-4 h-4 text-emerald-500" />,
                            "Water Leakage": <Droplet className="w-4 h-4 text-blue-500" />,
                            "Broken Streetlight": <Lightbulb className="w-4 h-4 text-yellow-500" />
                          };

                          return (
                            <div 
                              key={report.id} 
                              className={`bg-slate-50 rounded-2xl border transition hover:shadow-md cursor-pointer ${
                                selectedReportId === report.id 
                                  ? "border-emerald-500 ring-4 ring-emerald-500/10" 
                                  : "border-slate-100 hover:border-slate-300"
                              }`}
                              onClick={() => {
                                setSelectedReportId(report.id);
                              }}
                            >
                              <div className="relative h-44 rounded-t-2xl overflow-hidden bg-slate-900">
                                <img 
                                  src={report.imageUrl} 
                                  alt={report.title} 
                                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                                  referrerPolicy="no-referrer"
                                />
                                
                                {/* Category Badge overlay Overlay */}
                                <span className="absolute top-3 left-3 bg-slate-950/80 text-white font-mono text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1 backdrop-blur-sm">
                                  {categoryIcons[report.category] || <AlertTriangle className="w-3 h-3 text-emerald-400" />}
                                  {report.category}
                                </span>

                                {/* Verification status display */}
                                <span className={`absolute top-3 right-3 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-md backdrop-blur-sm ${
                                  report.status === "resolved" ? "bg-emerald-500 text-slate-950" :
                                  report.status === "worker_en_route" ? "bg-cyan-500 text-slate-950 animate-pulse" :
                                  report.status === "assigned" ? "bg-blue-500 text-white" :
                                  report.status === "verified" ? "bg-emerald-500/30 text-emerald-400 border border-emerald-500/40" :
                                  "bg-amber-500 text-slate-950"
                                }`}>
                                  {report.status.replace("_", " ")}
                                </span>

                                {/* Duplicate Notice Overlay */}
                                {report.isDuplicate && (
                                  <span className="absolute bottom-3 left-3 bg-rose-500 text-slate-950 text-[9px] uppercase font-bold py-0.5 px-2 rounded tracking-wide shadow-md">
                                    Duplicate Detected
                                  </span>
                                )}
                              </div>

                              <div className="p-4 space-y-2">
                                <div className="flex justify-between items-start gap-2">
                                  <h4 className="font-bold text-slate-800 leading-tight font-display tracking-tight text-sm">
                                    {report.title}
                                  </h4>
                                  <span className="text-[10px] text-slate-400 whitespace-nowrap font-mono">{report.id}</span>
                                </div>

                                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                  {report.description}
                                </p>

                                <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono pt-1">
                                  <MapPin className="w-3 h-3 text-rose-500" />
                                  <span className="truncate">{report.coordinates.address}</span>
                                </div>

                                <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                                  
                                  {/* Verification votes logged */}
                                  <div className="flex items-center gap-1 text-xs">
                                    <ThumbsUp className="w-3.5 h-3.5 text-slate-400" />
                                    <span className="font-bold font-mono text-slate-600">{report.votesCount} verifiers</span>
                                  </div>

                                  <div className="flex gap-1">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setShowQRModalId(report.id);
                                      }}
                                      className="p-1 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded transition"
                                      title="Lookup QR Tracker"
                                    >
                                      <QrCode className="w-4 h-4" />
                                    </button>

                                    {/* Support button - Citizen Moderation */}
                                    {report.status === "submitted" && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleVerifyVote(report.id, "verify");
                                        }}
                                        disabled={report.votedUserIds.includes(currentUser.id)}
                                        className={`text-[9px] font-bold px-2 py-1 rounded transition border ${
                                          report.votedUserIds.includes(currentUser.id)
                                            ? "bg-slate-100 text-slate-400 border-transparent"
                                            : "bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-500"
                                        }`}
                                      >
                                        {report.votedUserIds.includes(currentUser.id) ? "Voted" : "Verify (+20XP)"}
                                      </button>
                                    )}
                                  </div>

                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Right Column: Detailed Issue View and Live Status History Audit Timeline */}
                  {activeReport && (
                    <div className="lg:col-span-6 xl:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-md h-fit space-y-6">
                      
                      {/* Detail View Header */}
                      <div className="flex justify-between items-start pb-4 border-b border-slate-100">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                              {activeReport.id}
                            </span>
                            <span className={`text-[10px] uppercase font-mono font-bold px-2.5 py-0.5 rounded-full ${
                              activeReport.severity === "critical" ? "bg-red-100 text-red-700" :
                              activeReport.severity === "high" ? "bg-amber-100 text-amber-700" :
                              activeReport.severity === "medium" ? "bg-blue-100 text-blue-700" :
                              "bg-slate-100 text-slate-600"
                            }`}>
                              {activeReport.severity} Severity
                            </span>
                          </div>
                          <h4 className="text-md sm:text-lg font-bold font-display text-slate-900 leading-tight">
                            {activeReport.title}
                          </h4>
                        </div>
                        <button 
                          onClick={() => setSelectedReportId(null)}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 p-2 rounded-xl transition-all"
                          title="Close Details Pane"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>

                      {/* Before / After visual comparison */}
                      <div className="space-y-2">
                        <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">Visual Evidence Journal</h5>
                        <div className={`grid ${activeReport.status === "resolved" ? "grid-cols-2" : "grid-cols-1"} gap-3`}>
                          <div className="relative rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 h-36">
                            <img src={activeReport.imageUrl} alt="Before Fix" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            <span className="absolute bottom-2 left-2 bg-slate-950/80 backdrop-blur-sm text-[9px] font-bold text-slate-200 px-2 py-0.5 rounded font-mono uppercase">
                              Before Audit
                            </span>
                          </div>
                          
                          {activeReport.status === "resolved" && (
                            <div className="relative rounded-2xl overflow-hidden bg-slate-100 border border-slate-100 h-36">
                              <img 
                                src={activeReport.afterImageUrl || "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=800"} 
                                alt="After Fix" 
                                className="w-full h-full object-cover animate-fade-in" 
                                referrerPolicy="no-referrer"
                              />
                              <span className="absolute bottom-2 left-2 bg-emerald-500/95 backdrop-blur-sm text-[9px] font-bold text-slate-950 px-2 py-0.5 rounded font-mono uppercase">
                                Remediated Node
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Detailed inspection attributes */}
                      <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-3 text-xs leading-relaxed text-slate-600">
                        <div>
                          <h6 className="font-bold text-slate-700 font-display">Detailed Inspector Log</h6>
                          <p>{activeReport.description}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200/60 font-mono text-[10px]">
                          <div>
                            <span className="text-slate-400 block uppercase font-bold text-[9px]">Territory Vector</span>
                            <span className="font-bold text-slate-700">{activeReport.coordinates.address}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block uppercase font-bold text-[9px]">SLA Entity Support</span>
                            <span className="font-bold text-slate-700">{activeReport.department}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200/60 font-mono text-[10px]">
                          <div>
                            <span className="text-slate-400 block uppercase font-bold text-[9px]">Reporter Account</span>
                            <span className="font-bold text-slate-700">{activeReport.reporterName}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block uppercase font-bold text-[9px]">Audit Integrity Index</span>
                            <span className="font-bold text-slate-700">{activeReport.confidence}% Probability</span>
                          </div>
                        </div>
                      </div>

                      {/* NEW: Agentic AI Orchestrator Console & SLA Escalation Dashboard */}
                      <div className="bg-slate-900 text-slate-100 p-4 rounded-2xl border border-slate-800 space-y-4 text-left">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                          <h6 className="font-bold font-display text-[10px] text-white flex items-center gap-1.5 uppercase tracking-wider">
                            <Zap className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                            Multi-Agent AI Orchestrator
                          </h6>
                          <span className="text-[8px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-bold uppercase">
                            State: Live Loop
                          </span>
                        </div>

                        {/* Agents Pipeline Map */}
                        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                          <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                            <p className="font-bold text-slate-200">📋 Planner Agent</p>
                            <p className="text-[8px] text-slate-500 mt-0.5">Workflow: Scheduled assigned routing checks.</p>
                          </div>
                          <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                            <p className="font-bold text-slate-200">👁️ Vision Agent</p>
                            <p className="text-[8px] text-slate-500 mt-0.5">Found: {activeReport.category} (Prob {activeReport.confidence}%)</p>
                          </div>
                          <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                            <p className="font-bold text-slate-200">🛡️ Verification Agent</p>
                            <p className="text-[8px] text-slate-500 mt-0.5">{activeReport.isDuplicate ? "⚠️ Found Duplicates (Linked)" : "✅ Unique Incident Filer"}</p>
                          </div>
                          <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                            <p className="font-bold text-slate-200">🗺️ Routing Agent</p>
                            <p className="text-[8px] text-slate-500 mt-0.5">Assigned to: {activeReport.department.split(" (")[0]}</p>
                          </div>
                          <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 col-span-2">
                            <p className="font-bold text-slate-200">🕒 SLA & Follow-Up Agent</p>
                            <p className="text-[8px] text-slate-500 mt-0.5">SLA Deadline: {activeReport.severity === "critical" ? "24 Hours" : "48 Hours"}</p>
                          </div>
                        </div>

                        {/* SLA & Escalation Engine Status */}
                        <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
                          <div className="min-w-0">
                            <p className="text-[9px] text-slate-400 uppercase tracking-wide font-bold">SLA Escalated Status</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              {activeReport.isEscalated ? (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-bold bg-red-500/10 text-red-400 border border-red-500/25 animate-pulse">
                                  🚨 {activeReport.escalatedToName || "Escalated"}
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                                  ✅ SLA Compliance Healthy
                                </span>
                              )}
                            </div>
                          </div>
                          
                          {/* Escalation Trigger Button */}
                          {activeReport.status !== "resolved" && (
                            <button
                              onClick={async () => {
                                try {
                                  const res = await fetch("/api/escalate", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ reportId: activeReport.id })
                                  });
                                  const updated = await res.json();
                                  if (updated.success) {
                                    setReports(prev => prev.map(r => r.id === activeReport.id ? { ...r, ...updated.report } : r));
                                    setNotifications(prev => [
                                      {
                                        id: Date.now().toString(),
                                        title: "SLA Escalation Triggered",
                                        text: `Incident ${activeReport.id} escalated to ${updated.report.escalatedToName} (${updated.report.escalatedAdmin})`,
                                        time: "Just now"
                                      },
                                      ...prev
                                    ]);
                                  }
                                } catch (e) {
                                  console.error("Failed to escalate report:", e);
                                }
                              }}
                              className="px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-[9px] rounded-lg transition uppercase tracking-wide cursor-pointer shrink-0"
                            >
                              Escalate SLA
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Timeline Audit History component */}
                      <div className="space-y-4 pt-4 border-t border-slate-100">
                        <div className="flex justify-between items-center">
                          <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-1.5">
                            <Activity className="w-3.5 h-3.5 text-slate-500" />
                            <span>Audit & Status History Ledger</span>
                          </h5>
                          {activeReport.status === "resolved" ? (
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-200/70 py-0.5 px-2 rounded-full font-bold font-mono">
                              SLAs Mastered
                            </span>
                          ) : (
                            <span className="text-[10px] bg-blue-50 text-blue-800 border border-blue-200/70 py-0.5 px-2 rounded-full font-bold font-mono animate-pulse">
                              Active Resolve Path
                            </span>
                          )}
                        </div>

                        {/* Audit status vertical line timeline elements */}
                        <div className="relative pl-6 space-y-6">
                          
                          {/* Vertical background tracking line */}
                          <div className="absolute left-3.5 top-2.5 bottom-2.5 w-0.5 bg-slate-100"></div>

                          {/* Dynamic visual green highlight line overlay */}
                          {(() => {
                            const statusIndex = (() => {
                              switch(activeReport.status) {
                                case 'submitted': return 0;
                                case 'verified': return 1;
                                case 'assigned': return 2;
                                case 'worker_en_route': return 3;
                                case 'resolved': return 4;
                                default: return 0;
                              }
                            })();
                            
                            const heightPercentages = ["0%", "25%", "50%", "75%", "100%"];
                            return (
                              <div 
                                className="absolute left-3.5 top-2.5 w-0.5 bg-emerald-500 transition-all duration-700 ease-out" 
                                style={{ height: heightPercentages[statusIndex] }}
                              />
                            );
                          })()}

                          {(() => {
                            const statusIndex = (() => {
                              switch(activeReport.status) {
                                case 'submitted': return 0;
                                case 'verified': return 1;
                                case 'assigned': return 2;
                                case 'worker_en_route': return 3;
                                case 'resolved': return 4;
                                default: return 0;
                              }
                            })();

                            const auditTimelineSteps = [
                              {
                                key: 'submitted',
                                label: "Issue Filed & Logged",
                                desc: "Initial metadata payload deposited. AI vector match and visual image categorization completed.",
                                icon: FileText,
                                timeOffset: 0,
                                actor: activeReport.reporterName || "District Citizen Filer"
                              },
                              {
                                key: 'verified',
                                label: "Consensus Authenticated",
                                desc: `Trust indices checked. Verified true status across community consensus with ${activeReport.votesCount} validation points.`,
                                icon: ThumbsUp,
                                timeOffset: 25 * 60 * 1000,
                                actor: "Autonomous Trust Cluster"
                              },
                              {
                                key: 'assigned',
                                label: "Work Dispatch Approved",
                                desc: `Ticket dispatched to ${activeReport.department || "Municipal Repairs"}. High priority queue status registered.`,
                                icon: UserCheck,
                                timeOffset: 110 * 60 * 1000,
                                actor: "Authority Logistics Engine"
                              },
                              {
                                key: 'worker_en_route',
                                label: "Specialist Deployed En-Route",
                                desc: `${activeReport.workerName || "Assigned Crew Bravo"} has claimed work order and is navigating coordinates.`,
                                icon: RefreshCw,
                                timeOffset: 165 * 60 * 1000,
                                actor: activeReport.workerName || "Assigned Specialist"
                              },
                              {
                                key: 'resolved',
                                label: "Defect Remediated & Closed",
                                desc: "Infrastructure fully patched. Field validator approved post-work photography.",
                                icon: CheckCircle,
                                timeOffset: 290 * 60 * 1000,
                                actor: activeReport.workerName || "System Quality Auditor"
                              }
                            ];

                            return auditTimelineSteps.map((step, idx) => {
                              const isCompleted = idx <= statusIndex;
                              const isCurrent = idx === statusIndex;
                              const IconComponent = step.icon;
                              
                              const createdDateObj = new Date(activeReport.createdAt);
                              const stepDateObj = new Date(createdDateObj.getTime() + step.timeOffset);
                              const displayTime = (idx === 4 && activeReport.updatedAt) 
                                ? new Date(activeReport.updatedAt) 
                                : stepDateObj;

                              return (
                                <div key={step.key} className="relative flex gap-4 text-xs group">
                                  
                                  {/* Point indicator circle */}
                                  <div className="absolute -left-6 flex items-center justify-center">
                                    <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${
                                      isCompleted 
                                        ? isCurrent 
                                          ? "bg-emerald-500 text-white shadow-lg ring-4 ring-emerald-100 scale-105 animate-pulse"
                                          : "bg-emerald-600 text-white shadow"
                                        : "bg-slate-100 text-slate-400 border border-slate-200"
                                    }`}>
                                      <IconComponent className={`w-3.5 h-3.5 ${isCurrent && isCompleted && step.key === "worker_en_route" ? "animate-spin" : ""}`} />
                                    </div>
                                  </div>

                                  {/* Step data description card */}
                                  <div className="flex-1 min-w-0 pl-1 space-y-0.5">
                                    <div className="flex justify-between items-baseline gap-2">
                                      <h6 className={`font-bold transition-colors ${
                                        isCompleted ? "text-slate-800" : "text-slate-400"
                                      } ${isCurrent ? "text-emerald-600 font-extrabold" : ""}`}>
                                        {step.label}
                                      </h6>
                                      {isCompleted && (
                                        <span className="text-[9px] text-slate-400 font-mono shrink-0 whitespace-nowrap">
                                          {displayTime.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                      )}
                                    </div>
                                    <p className={`text-[11px] leading-relaxed transition-colors ${
                                      isCompleted ? "text-slate-600 font-medium" : "text-slate-400 font-light italic"
                                    }`}>
                                      {step.desc}
                                    </p>
                                    
                                    {isCompleted && (
                                      <div className="flex items-center gap-1 text-[9px] text-slate-400 font-mono py-0.5">
                                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                        <span>Stakeholder: <strong className="text-slate-500">{step.actor}</strong></span>
                                      </div>
                                    )}
                                  </div>

                                </div>
                              );
                            });
                          })()}

                        </div>
                      </div>

                    </div>
                  )}

                </div>

              </div>

            </div>

          </div>
            ) : (
              <Leaderboard currentUser={currentUser} allUsers={allUsers} />
            )}
          </div>
        )}

        {/* ----------------- INTUITIVE PUBLIC AUTHORITY CONSOLE ----------------- */}
        {roleMode === "authority" && (
          <div className="space-y-6">

            {/* KPI metrics cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold font-mono leading-none">Unresolved alerts</p>
                  <strong className="text-3xl text-slate-800 font-mono block mt-1">
                    {reports.filter(r => r.status !== "resolved").length}
                  </strong>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="bg-emerald-100 text-emerald-600 p-3 rounded-xl">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold font-mono leading-none">Resolved patches</p>
                  <strong className="text-3xl text-slate-800 font-mono block mt-1">
                    {reports.filter(r => r.status === "resolved").length}
                  </strong>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="bg-amber-100 text-amber-600 p-3 rounded-xl">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold font-mono leading-none">Mean Resolve Duration</p>
                  <strong className="text-3xl text-slate-800 font-mono block mt-1">
                    {dashboardStats?.averageResolutionHours || "14.2 hr"}
                  </strong>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold font-mono leading-none">Current SLA level</p>
                  <strong className="text-3xl text-slate-800 font-mono block mt-1">
                    {dashboardStats?.resolutionRate || "91.5"}%
                  </strong>
                </div>
              </div>

            </div>

            {/* Total Impact by Neighborhood Recharts & Stats Widget */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-4 border-b border-slate-100 gap-4">
                <div>
                  <h3 className="text-lg font-bold font-display text-slate-900">Neighborhood Impact & Integrity Ledger</h3>
                  <p className="text-xs text-slate-500">Live auditing of municipal reports and total resolved defects cataloged by key sectors</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {/* State Selector Dropdown */}
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-full">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Ledger State:</span>
                    <select
                      value={selectedLedgerState}
                      onChange={(e) => setSelectedLedgerState(e.target.value)}
                      className="bg-transparent text-slate-800 font-bold text-xs focus:outline-none cursor-pointer pr-1"
                    >
                      <option value="All">All States</option>
                      <option value="Karnataka">Karnataka</option>
                      <option value="Telangana">Telangana</option>
                      <option value="Gujarat">Gujarat</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Delhi">Delhi</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-3 text-xs bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-full font-mono">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-slate-600 font-bold">Active Proximity Audit Core</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 pt-6">
                
                {/* Visual Analytics Block using Recharts */}
                <div className="xl:col-span-7 h-[320px]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 font-mono">
                    {selectedLedgerState === "All" ? "Resolved vs. Reported by State" : `Resolved vs. Reported in ${selectedLedgerState}`}
                  </h4>
                  <ResponsiveContainer width="100%" height="90%">
                    <BarChart
                      data={(() => {
                        if (selectedLedgerState === "All") {
                          const stateMap: Record<string, { groupName: string; reported: number; resolved: number }> = {};
                          const availableStates = ["Karnataka", "Telangana", "Gujarat", "Maharashtra", "Delhi"];
                          availableStates.forEach(st => {
                            stateMap[st] = { groupName: st, reported: 0, resolved: 0 };
                          });

                          reports.forEach((r) => {
                            const rState = getReportState(r);
                            if (stateMap[rState]) {
                              stateMap[rState].reported += 1;
                              if (r.status === "resolved") {
                                stateMap[rState].resolved += 1;
                              }
                            }
                          });
                          return Object.values(stateMap);
                        } else {
                          const neighborhoodMap: Record<string, { groupName: string; reported: number; resolved: number }> = {};
                          reports.forEach((r) => {
                            const rState = getReportState(r);
                            if (rState === selectedLedgerState) {
                              const nbhd = getReportNeighborhood(r, selectedLedgerState);
                              if (!neighborhoodMap[nbhd]) {
                                neighborhoodMap[nbhd] = { groupName: nbhd, reported: 0, resolved: 0 };
                              }
                              neighborhoodMap[nbhd].reported += 1;
                              if (r.status === "resolved") {
                                neighborhoodMap[nbhd].resolved += 1;
                              }
                            }
                          });
                          return Object.values(neighborhoodMap);
                        }
                      })()}
                      margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="groupName" 
                        stroke="#94a3b8" 
                        fontSize={10} 
                        tickLine={false}
                        axisLine={false}
                        dy={8}
                      />
                      <YAxis 
                        stroke="#94a3b8" 
                        fontSize={10} 
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "#f8fafc", 
                          borderColor: "#e2e8f0", 
                          borderRadius: "12px",
                          boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                          fontSize: "11px",
                          fontFamily: "monospace"
                        }} 
                      />
                      <Legend 
                        verticalAlign="top" 
                        height={36} 
                        iconType="circle"
                        iconSize={8}
                        wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }}
                      />
                      <Bar name="Total Reported" dataKey="reported" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={25} />
                      <Bar name="Successfully Resolved" dataKey="resolved" fill="#10b981" radius={[4, 4, 0, 0]} barSize={25} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend and Data Matrix Block */}
                <div className="xl:col-span-5 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 font-mono">
                      {selectedLedgerState === "All" ? "Statewide Impact Matrix" : `${selectedLedgerState} Regional Matrix`}
                    </h4>
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {(() => {
                        const items = (() => {
                          if (selectedLedgerState === "All") {
                            const stateMap: Record<string, { groupName: string; reported: number; resolved: number }> = {};
                            const availableStates = ["Karnataka", "Telangana", "Gujarat", "Maharashtra", "Delhi"];
                            availableStates.forEach(st => {
                              stateMap[st] = { groupName: st, reported: 0, resolved: 0 };
                            });

                            reports.forEach((r) => {
                              const rState = getReportState(r);
                              if (stateMap[rState]) {
                                stateMap[rState].reported += 1;
                                if (r.status === "resolved") {
                                  stateMap[rState].resolved += 1;
                                }
                              }
                            });
                            return Object.values(stateMap);
                          } else {
                            const neighborhoodMap: Record<string, { groupName: string; reported: number; resolved: number }> = {};
                            reports.forEach((r) => {
                              const rState = getReportState(r);
                              if (rState === selectedLedgerState) {
                                const nbhd = getReportNeighborhood(r, selectedLedgerState);
                                if (!neighborhoodMap[nbhd]) {
                                  neighborhoodMap[nbhd] = { groupName: nbhd, reported: 0, resolved: 0 };
                                }
                                neighborhoodMap[nbhd].reported += 1;
                                if (r.status === "resolved") {
                                  neighborhoodMap[nbhd].resolved += 1;
                                }
                              }
                            });
                            return Object.values(neighborhoodMap);
                          }
                        })();

                        if (items.length === 0) {
                          return (
                            <p className="text-xs text-slate-400 italic py-4 text-center">No reports active in this sector.</p>
                          );
                        }
                        
                        return items.map((data, idx) => {
                          const rate = data.reported > 0 ? Math.round((data.resolved / data.reported) * 100) : 0;
                          return (
                            <div key={idx} className="flex justify-between items-center text-xs p-2.5 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-colors">
                              <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                                <span className="font-bold text-slate-700">{data.groupName}</span>
                              </div>
                              <div className="flex items-center gap-4 font-mono font-bold">
                                <span className="text-slate-400">
                                  {data.resolved}/{data.reported}
                                </span>
                                <span className={`px-2 py-0.5 rounded ${
                                  rate >= 80 ? "bg-emerald-50 text-emerald-600 border border-emerald-100" :
                                  rate >= 50 ? "bg-amber-50 text-amber-600 border border-amber-100" :
                                  "bg-rose-50 text-rose-600 border border-rose-100"
                                } text-[10px]`}>
                                  {rate}%
                                </span>
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs mt-4">
                    <p className="text-slate-500 font-medium leading-relaxed">
                      {selectedLedgerState === "All" ? (
                        <span>
                          💡 <strong>Statewide Insight:</strong> Karnataka and Maharashtra lead our resolution rates. Promote proactive worker allocation in Delhi and Gujarat to optimize national SLA parameters.
                        </span>
                      ) : selectedLedgerState === "Karnataka" ? (
                        <span>
                          💡 <strong>Karnataka Insight:</strong> Indiranagar and Koramangala lead local efficiency. Check secondary precincts in Whitefield to maintain high SLA compliance.
                        </span>
                      ) : selectedLedgerState === "Telangana" ? (
                        <span>
                          💡 <strong>Telangana Insight:</strong> Banjara Hills leads municipal response. Accelerate worker dispatch times in secondary districts of Gachibowli.
                        </span>
                      ) : selectedLedgerState === "Gujarat" ? (
                        <span>
                          💡 <strong>Gujarat Insight:</strong> Ashram Road and Sabarmati Riverfront report consistent feedback. Optimize sanitation teams around Satellite & Vastrapur.
                        </span>
                      ) : selectedLedgerState === "Maharashtra" ? (
                        <span>
                          💡 <strong>Maharashtra Insight:</strong> Marine Drive boasts 100% resolution rates. Direct secondary crews to Andheri and Bandra to clear pothole pipelines.
                        </span>
                      ) : (
                        <span>
                          💡 <strong>Delhi Insight:</strong> Connaught Place shows steady patch progress. Increase active audits around Karol Bagh to stabilize general public utility.
                        </span>
                      )}
                    </p>
                  </div>
                </div>

              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

              {/* GIS heatmaps and active issue queue routing */}
              <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col min-h-[500px]">
                <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-lg font-bold font-display text-slate-900">Geospatial Risk Vector Heatmap</h3>
                    <p className="text-xs text-slate-500">Overlay of live reports and predicted maintenance zones</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">● High Risk</span>
                    <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-bold">● Report Pins</span>
                  </div>
                </div>

                <div className="flex-1 mt-4 relative min-h-[450px]">
                  <GoogleIssueMap
                    reports={reports}
                    predictions={predictions}
                    selectedReportId={selectedReportId}
                    onSelectReport={setSelectedReportId}
                    roleMode={roleMode}
                    language={language}
                    selectedState={selectedLedgerState}
                  />
                </div>

              </div>

              {/* ROUTING CORNER AND WORKERS SCHEDULES ASSIGNER */}
              <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col">
                <h3 className="text-lg font-bold font-display text-slate-900 pb-3 border-b border-slate-100">Smart Dispatcher Controls</h3>
                
                <div className="flex-1 overflow-y-auto space-y-4 pt-4">
                  {reports.filter(r => r.status === "submitted" || r.status === "verified").length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-12">No reports waiting dispatch orders.</p>
                  ) : (
                    reports.filter(r => r.status === "submitted" || r.status === "verified").map((r) => (
                      <div key={r.id} className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-2.5 text-xs">
                        <div className="flex justify-between items-start gap-1">
                          <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded uppercase">
                            {r.category}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono font-bold">{r.id}</span>
                        </div>
                        <p className="font-bold text-slate-800">{r.title}</p>
                        
                        <div className="bg-white p-2.5 rounded border border-slate-100 text-[11px] text-slate-500 font-mono leading-relaxed">
                          📌 <strong>AI Router Dept:</strong> {r.department}
                        </div>

                        {/* Dispatch assignments buttons widget */}
                        <div className="space-y-1.5 pt-1">
                          <p className="text-[10px] uppercase font-bold text-slate-400">Dispatch Field Specialist:</p>
                          <div className="grid grid-cols-2 gap-1.5">
                            {(dashboardStats?.workers || []).filter((w: any) => w.status === "idle").slice(0, 2).map((w: any) => (
                              <button
                                key={w.id}
                                onClick={() => handleAssignWorker(r.id, w.id)}
                                className="bg-slate-900 hover:bg-slate-800 text-white font-mono text-[10px] font-bold p-1.5 rounded transition truncate"
                              >
                                Send {w.name.split(" ")[0]} ➔
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

              </div>

            </div>

            {/* Predictive maintainance risks block */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-xl font-bold font-display text-slate-900 mb-1 flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-emerald-500" />
                Neighborhood Risk Forecast Model
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                Forecasting asphalt fractures, streetlight wiring faults and sewage blockages via history and weather correlations.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {predictions.map((p) => (
                  <div key={p.id} className="bg-slate-900 text-slate-100 p-4 rounded-2xl border border-slate-800/80 hover:border-slate-700 transition">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] uppercase text-emerald-400 font-mono font-bold tracking-wider">{p.category}</span>
                      <span className="bg-red-500/20 text-red-400 text-xs font-bold px-2 py-0.5 rounded-full">
                        {p.riskScore}% risk
                      </span>
                    </div>

                    <div className="bg-black/50 p-2.5 rounded text-[11px] text-slate-300 font-mono line-clamp-3 leading-relaxed mb-3">
                      <strong>Location:</strong> {p.coordinates.address}
                    </div>

                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-500 uppercase tracking-wide font-bold">Critical Predictors:</p>
                      {p.factors.slice(0, 2).map((f, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-[10px] text-slate-400 leading-tight">
                          <span className="w-1 h-3 rounded-full bg-red-400 shrink-0"></span>
                          <span className="truncate">{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ----------------- DIGITAL TWIN HEALTH INDEX SYSTEM ----------------- */}
        {roleMode === "digital_twin" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm text-slate-800 text-left space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
              <div>
                <h3 className="text-xl font-bold font-display text-slate-900 flex items-center gap-2">
                  {currentRegionId === "national_en" ? (
                    <span>🌐 All-India Digital Twin Infrastructure Hub</span>
                  ) : (
                    <span>🌐 {(REGIONS.find(r => r.id === currentRegionId)?.name.split(" (")[0]) || "Regional"} Digital Twin Simulator</span>
                  )}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {currentRegionId === "national_en" ? (
                    "Predictive cross-metropolitan simulation engine measuring nation-wide infrastructure safety, pipe pressure, and hygiene blockages."
                  ) : (
                    `Predictive localized simulation map measuring metropolitan utility safety and asphalt health coefficients for ${REGIONS.find(r => r.id === currentRegionId)?.name.split(" (")[0]}.`
                  )}
                </p>
              </div>

              {/* Horizon Time selection */}
              <div className="flex gap-1 bg-slate-100 p-1.5 rounded-xl border border-slate-200 shrink-0">
                <button
                  onClick={() => triggerTwinSimulation(undefined, () => setDigitalTwinForecast("current"))}
                  className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition uppercase ${
                    digitalTwinForecast === "current" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Live View
                </button>
                <button
                  onClick={() => triggerTwinSimulation(undefined, () => setDigitalTwinForecast("7days"))}
                  className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition uppercase ${
                    digitalTwinForecast === "7days" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  7-Day Forecast
                </button>
                <button
                  onClick={() => triggerTwinSimulation(undefined, () => setDigitalTwinForecast("30days"))}
                  className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition uppercase ${
                    digitalTwinForecast === "30days" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  30-Day Model
                </button>
              </div>
            </div>

            {/* Core Health stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  {currentRegionId === "national_en" ? "National Avg Twin Score" : "Overall Twin Score"}
                </p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {digitalTwinForecast === "current" ? currentTwinScores.overall_digital_twin_score :
                   digitalTwinForecast === "7days" ? Math.round((currentTwinScores.forecast_7_days.road_health_index + currentTwinScores.forecast_7_days.water_system_safety + currentTwinScores.forecast_7_days.sanitation_purity_index) / 3) :
                   Math.round((currentTwinScores.forecast_30_days.road_health_index + currentTwinScores.forecast_30_days.water_system_safety + currentTwinScores.forecast_30_days.sanitation_purity_index) / 3)}%
                </p>
                <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full mt-2 inline-block ${
                  currentTwinScores.overall_digital_twin_score >= 80 ? "bg-emerald-100 text-emerald-800 border border-emerald-200" : "bg-amber-100 text-amber-800 border border-amber-200"
                }`}>
                  {currentTwinScores.overall_digital_twin_score >= 80 ? "Twin Nominal" : "Twin Warning State"}
                </span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Road Health Index</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {digitalTwinForecast === "current" ? currentTwinScores.road_health_index :
                   digitalTwinForecast === "7days" ? currentTwinScores.forecast_7_days.road_health_index :
                   currentTwinScores.forecast_30_days.road_health_index}%
                </p>
                <div className="w-full bg-slate-200 h-1 rounded-full mt-2.5 overflow-hidden">
                  <div className="bg-blue-600 h-full" style={{ width: `${digitalTwinForecast === "current" ? currentTwinScores.road_health_index : digitalTwinForecast === "7days" ? currentTwinScores.forecast_7_days.road_health_index : currentTwinScores.forecast_30_days.road_health_index}%` }}></div>
                </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Water Pipe Safety</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {digitalTwinForecast === "current" ? currentTwinScores.water_system_safety :
                   digitalTwinForecast === "7days" ? currentTwinScores.forecast_7_days.water_system_safety :
                   currentTwinScores.forecast_30_days.water_system_safety}%
                </p>
                <div className="w-full bg-slate-200 h-1 rounded-full mt-2.5 overflow-hidden">
                  <div className="bg-teal-500 h-full" style={{ width: `${digitalTwinForecast === "current" ? currentTwinScores.water_system_safety : digitalTwinForecast === "7days" ? currentTwinScores.forecast_7_days.water_system_safety : currentTwinScores.forecast_30_days.water_system_safety}%` }}></div>
                </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Sanitation Purity</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {digitalTwinForecast === "current" ? currentTwinScores.sanitation_purity_index :
                   digitalTwinForecast === "7days" ? currentTwinScores.forecast_7_days.sanitation_purity_index :
                   currentTwinScores.forecast_30_days.sanitation_purity_index}%
                </p>
                <div className="w-full bg-slate-200 h-1 rounded-full mt-2.5 overflow-hidden">
                  <div className="bg-amber-500 h-full" style={{ width: `${digitalTwinForecast === "current" ? currentTwinScores.sanitation_purity_index : digitalTwinForecast === "7days" ? currentTwinScores.forecast_7_days.sanitation_purity_index : currentTwinScores.forecast_30_days.sanitation_purity_index}%` }}></div>
                </div>
              </div>
            </div>

            {/* Core Split Screen Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              {currentRegionId === "national_en" ? (
                <>
                  {/* National Portal View: 4-col Sidebar with Combined Advisories */}
                  <div className="lg:col-span-4 space-y-4">
                    <div className="bg-slate-950 text-slate-100 p-5 rounded-2xl border border-slate-800 space-y-3">
                      <h4 className="font-bold text-xs tracking-wide uppercase text-slate-400 font-mono">Simulated Twin Layers</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        National Mode is active. Select a specific metropolitan region below to simulate spot patches, pressure relieve valves, and silt flushing tools.
                      </p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 space-y-3">
                      <h4 className="font-bold text-xs text-slate-700 font-display">Combined National Warnings</h4>
                      <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                        {["bengaluru", "hyderabad", "ahmedabad", "mumbai", "delhi"].flatMap(cid => {
                          const data = REGIONAL_TWIN_SECTORS[cid];
                          return data.advisories.map((adv, idx) => (
                            <div key={`${cid}-${idx}`} className="flex gap-2 text-xs leading-relaxed text-slate-600 pb-2.5 border-b border-slate-100 last:border-0 last:pb-0">
                              <span className={`${adv.bg} font-bold px-1.5 py-0.5 rounded text-[9px] uppercase h-fit tracking-wide border`}>
                                {data.cityName}
                              </span>
                              <p className="m-0 text-[10px]">
                                <strong>{adv.text}:</strong> {adv.message}
                              </p>
                            </div>
                          ));
                        })}
                      </div>
                    </div>
                  </div>

                  {/* National Portal View: 8-col Main Panel comparing cities */}
                  <div className="lg:col-span-8 bg-slate-50 p-5 rounded-3xl border border-slate-200 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 font-display">All-India Metropolitan Digital Twin Ledger</h4>
                          <p className="text-xs text-slate-500">Comparing telemetry parameters across the five master municipalities</p>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">Total Cities: 5</span>
                      </div>

                      <div className="space-y-3">
                        {["bengaluru", "hyderabad", "ahmedabad", "mumbai", "delhi"].map(cid => {
                          const scores = getCityTwinScores(cid);
                          const meta = REGIONAL_TWIN_SECTORS[cid];
                          return (
                            <div key={cid} className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition hover:shadow-sm">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-sm text-slate-900">{meta.cityName}</span>
                                  <span className="text-[10px] text-slate-400">({meta.roads[0].title.split(" ")[0]})</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 font-mono">
                                  <span>🛣️ Roads: {scores.road_health_index}%</span>
                                  <span>💧 Water: {scores.water_system_safety}%</span>
                                  <span>🧹 Sanitation: {scores.sanitation_purity_index}%</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
                                <div className="text-right">
                                  <p className="text-[10px] text-slate-400 font-bold uppercase">Overall Twin</p>
                                  <span className={`text-xs font-bold ${
                                    scores.overall_digital_twin_score >= 85 ? "text-emerald-600" :
                                    scores.overall_digital_twin_score >= 80 ? "text-blue-600" :
                                    "text-amber-600"
                                  }`}>
                                    {scores.overall_digital_twin_score}% Nominal
                                  </span>
                                </div>

                                <button
                                  onClick={() => selectRegion(cid)}
                                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] rounded-lg transition shadow-sm whitespace-nowrap"
                                >
                                  🔬 Enter local simulation
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400 font-mono">
                      <span>Interactive Ledger Interface</span>
                      <span>Updates in real-time as reports are logged/resolved</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Local City Portal View: 4-col Left Sidebar selectors */}
                  <div className="lg:col-span-4 space-y-4">
                    <div className="bg-slate-950 text-slate-100 p-5 rounded-2xl border border-slate-800 space-y-3">
                      <h4 className="font-bold text-xs tracking-wide uppercase text-slate-400 font-mono">Simulated Twin Layers</h4>
                      <div className="space-y-2">
                        <button
                          onClick={() => triggerTwinSimulation(() => setDigitalTwinLayer("roads"))}
                          className={`w-full text-left p-3 rounded-xl border transition text-xs flex items-center justify-between ${
                            digitalTwinLayer === "roads" ? "bg-blue-600/15 border-blue-500 text-white font-bold" : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                          }`}
                        >
                          <span>🛣️ Asphalt Degradation Layer</span>
                          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                        </button>
                        <button
                          onClick={() => triggerTwinSimulation(() => setDigitalTwinLayer("water"))}
                          className={`w-full text-left p-3 rounded-xl border transition text-xs flex items-center justify-between ${
                            digitalTwinLayer === "water" ? "bg-teal-600/15 border-teal-500 text-white font-bold" : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                          }`}
                        >
                          <span>💧 Pipe Static Pressure Layer</span>
                          <span className="w-2 h-2 rounded-full bg-teal-400"></span>
                        </button>
                        <button
                          onClick={() => triggerTwinSimulation(() => setDigitalTwinLayer("garbage"))}
                          className={`w-full text-left p-3 rounded-xl border transition text-xs flex items-center justify-between ${
                            digitalTwinLayer === "garbage" ? "bg-amber-600/15 border-amber-500 text-white font-bold" : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
                          }`}
                        >
                          <span>🧹 Hygiene Purge Coeff</span>
                          <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 space-y-3">
                      <h4 className="font-bold text-xs text-slate-700 font-display">Regional Risk Advisories</h4>
                      <div className="space-y-2.5">
                        {(REGIONAL_TWIN_SECTORS[currentRegionId] || REGIONAL_TWIN_SECTORS.bengaluru).advisories.map((adv, idx) => (
                          <div key={idx} className="flex gap-2 text-xs leading-relaxed text-slate-600">
                            <span className={`${adv.bg} font-bold px-1.5 py-0.5 rounded text-[9px] uppercase h-fit tracking-wide border`}>
                              {adv.text}
                            </span>
                            <p className="m-0 text-[11px]">{adv.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Local City Portal View: 8-col Right main dashboard and simulation controllers */}
                  <div className="lg:col-span-8 bg-slate-950 p-5 rounded-2xl border border-slate-800 relative min-h-[340px] flex flex-col justify-between overflow-hidden">
                    <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
                    
                    <div className="flex justify-between items-center pb-2 border-b border-slate-900 relative z-10">
                      <span className="text-[10px] text-slate-400 font-mono">
                        Coordinates: {(REGIONS.find(r => r.id === currentRegionId)?.name.split(" (")[0]) || "Local"} Municipal Center ({(REGIONS.find(r => r.id === currentRegionId)?.mapCenter.lat.toFixed(4)) || "12.9716"}, {(REGIONS.find(r => r.id === currentRegionId)?.mapCenter.lng.toFixed(4)) || "77.5946"})
                      </span>
                      <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded uppercase font-mono">Uptime 99.98%</span>
                    </div>

                    {/* Simulated Content Area */}
                    {isTwinSimulating ? (
                      <div className="flex-1 flex flex-col justify-center items-center py-6 text-center text-slate-400 relative z-10 space-y-4">
                        <div className="relative">
                          <div className="w-24 h-24 rounded-full border-2 border-dashed border-blue-500 flex items-center justify-center animate-spin" style={{ animationDuration: "10s" }}></div>
                          <div className="absolute inset-2 bg-blue-500/5 rounded-full flex items-center justify-center border border-blue-500/20">
                            <span className="text-xl font-bold font-mono text-blue-400">{twinProgress}%</span>
                          </div>
                        </div>
                        
                        <div className="max-w-md space-y-2">
                          <p className="text-xs font-bold text-white uppercase tracking-wider animate-pulse">
                            Calculating Predictor Coefficients...
                          </p>
                          <p className="text-[10px] text-slate-500 font-mono">
                            {twinProgress < 25 ? `⚡ Initializing GPS coordinate node grids on ${(REGIONS.find(r => r.id === currentRegionId)?.name.split(" (")[0]) || "Local"} map...` :
                             twinProgress < 50 ? "🔍 Loading municipal pothole records and water pressure telemetry..." :
                             twinProgress < 80 ? "🌧️ Interpolating monsoon soil saturation thresholds..." :
                             "📊 Finalizing predictive probability tensors..."}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col justify-between pt-4 relative z-10 space-y-4">
                        {/* Layer Content */}
                        {digitalTwinLayer === "roads" && (
                          <div className="space-y-4">
                            <div className="flex justify-between items-center">
                              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
                                🛣️ Asphalt Degradation & Aggregates Wear
                              </h4>
                              <button
                                onClick={() => setRoadPatchStatus(!roadPatchStatus)}
                                className={`px-3 py-1 rounded text-[10px] font-bold font-mono border transition ${
                                  roadPatchStatus 
                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                                    : "bg-blue-600 border-blue-500 text-white hover:bg-blue-700"
                                }`}
                              >
                                {roadPatchStatus ? "✓ Patched (Restored)" : "⚡ Simulate Spot Patch"}
                              </button>
                            </div>

                            <div className="space-y-2 text-xs font-mono">
                              {((REGIONAL_TWIN_SECTORS[currentRegionId] || REGIONAL_TWIN_SECTORS.bengaluru).roads).map((road, idx) => (
                                <div key={idx} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80 flex flex-col sm:flex-row justify-between gap-2">
                                  <div>
                                    <p className="font-bold text-slate-200">{road.sector}</p>
                                    <p className="text-[10px] text-slate-500">{road.description}</p>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <span className={`font-bold ${idx === 0 ? (roadPatchStatus ? "text-emerald-400" : "text-red-400") : "text-amber-400"}`}>
                                      {idx === 0 
                                        ? (roadPatchStatus ? `${road.nominalVal}% nominal` : `${road.criticalVal}% critical`)
                                        : `${road.warningVal}% warning`
                                      }
                                    </span>
                                    <div className="w-24 bg-slate-800 h-1.5 rounded-full mt-1 overflow-hidden">
                                      <div className={`h-full ${idx === 0 ? (roadPatchStatus ? "bg-emerald-500" : "bg-red-500") : "bg-amber-500"}`} style={{ width: idx === 0 ? (roadPatchStatus ? `${road.nominalVal}%` : `${road.criticalVal}%`) : `${road.warningVal}%` }}></div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {digitalTwinLayer === "water" && (
                          <div className="space-y-4">
                            <div className="flex justify-between items-center">
                              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
                                💧 Main Hydrant Crack Forecast Model
                              </h4>
                              <button
                                onClick={() => setWaterReliefStatus(!waterReliefStatus)}
                                className={`px-3 py-1 rounded text-[10px] font-bold font-mono border transition ${
                                  waterReliefStatus 
                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                                    : "bg-teal-600 border-teal-500 text-white hover:bg-teal-700"
                                }`}
                              >
                                {waterReliefStatus ? "✓ Valves Relieved" : "⚡ Relieve Pressure"}
                              </button>
                            </div>

                            <div className="space-y-2 text-xs font-mono">
                              {((REGIONAL_TWIN_SECTORS[currentRegionId] || REGIONAL_TWIN_SECTORS.bengaluru).water).map((pipe, idx) => (
                                <div key={idx} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80 flex flex-col sm:flex-row justify-between gap-2">
                                  <div>
                                    <p className="font-bold text-slate-200">{pipe.sector}</p>
                                    <p className="text-[10px] text-slate-500">{pipe.description}</p>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <span className={`font-bold ${idx === 0 ? (waterReliefStatus ? "text-emerald-400" : "text-red-400") : "text-emerald-400"}`}>
                                      {idx === 0 
                                        ? (waterReliefStatus ? `${pipe.nominalVal} Bar [STABLE]` : `${pipe.criticalVal} Bar [CRITICAL PRESSURE]`)
                                        : `${pipe.stableVal} Bar [STABLE]`
                                      }
                                    </span>
                                    <div className="w-24 bg-slate-800 h-1.5 rounded-full mt-1 overflow-hidden">
                                      <div className={`h-full ${idx === 0 ? (waterReliefStatus ? "bg-emerald-500" : "bg-red-500") : "bg-emerald-500"}`} style={{ width: idx === 0 ? (waterReliefStatus ? "95%" : "45%") : "94%" }}></div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {digitalTwinLayer === "garbage" && (
                          <div className="space-y-4">
                            <div className="flex justify-between items-center">
                              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
                                🧹 Silt & Hygiene Blockage Vectors
                              </h4>
                              <button
                                onClick={() => setSanitationFlushStatus(!sanitationFlushStatus)}
                                className={`px-3 py-1 rounded text-[10px] font-bold font-mono border transition ${
                                  sanitationFlushStatus 
                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                                    : "bg-amber-600 border-amber-500 text-white hover:bg-amber-700"
                                }`}
                              >
                                {sanitationFlushStatus ? "✓ Flush Dispatched" : "⚡ Simulate Silt Flush"}
                              </button>
                            </div>

                            <div className="space-y-2 text-xs font-mono">
                              {((REGIONAL_TWIN_SECTORS[currentRegionId] || REGIONAL_TWIN_SECTORS.bengaluru).garbage).map((gb, idx) => (
                                <div key={idx} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80 flex flex-col sm:flex-row justify-between gap-2">
                                  <div>
                                    <p className="font-bold text-slate-200">{gb.sector}</p>
                                    <p className="text-[10px] text-slate-500">{gb.description}</p>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <span className={`font-bold ${idx === 0 ? (sanitationFlushStatus ? "text-emerald-400" : "text-red-400") : "text-amber-400"}`}>
                                      {idx === 0 
                                        ? (sanitationFlushStatus ? `${gb.nominalVal}% nominal` : `${gb.blockedVal}% BLOCKED`)
                                        : `${gb.clearVal}% moderate`
                                      }
                                    </span>
                                    <div className="w-24 bg-slate-800 h-1.5 rounded-full mt-1 overflow-hidden">
                                      <div className={`h-full ${idx === 0 ? (sanitationFlushStatus ? "bg-emerald-500" : "bg-red-500") : "bg-amber-500"}`} style={{ width: idx === 0 ? (sanitationFlushStatus ? `${gb.nominalVal}%` : `${gb.blockedVal}%`) : `${gb.clearVal}%` }}></div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-2 border-t border-slate-900 text-[10px] text-slate-500 font-mono relative z-10">
                      <span>Forecast status: {digitalTwinForecast === "current" ? "Pristine Heuristics Model" : "Extended AI Predictor"}</span>
                      <span>Confidence: 94.2%</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ----------------- IMPACT ENGINE & ANALYTICS ----------------- */}
        {roleMode === "impact" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm text-slate-800 text-left space-y-6">
            <div className="border-b border-slate-100 pb-5">
              <h3 className="text-xl font-bold font-display text-slate-900 flex items-center gap-2">
                📊 Municipal Impact & Financial Savings Engine
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Real-time financial savings counters and workforce SLA completion rate ledger trackers.
              </p>
            </div>

            {/* Aggregated KPI Metrics cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-purple-50/50 p-4 rounded-2xl border border-purple-100 text-left">
                <p className="text-[10px] text-purple-600 font-bold uppercase tracking-wider">Taxpayer Savings</p>
                <p className="text-xl font-bold text-purple-950 mt-1">
                  ₹{impactMetrics?.financial_savings_inr?.toLocaleString("en-IN") || "1,22,000"}
                </p>
                <p className="text-[9px] text-purple-500 mt-1 leading-relaxed">₹2,500 saved per resolved complaint</p>
              </div>
              <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100 text-left">
                <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Dups Prevented</p>
                <p className="text-xl font-bold text-emerald-950 mt-1">
                  {impactMetrics?.duplicate_reports_prevented || 4}
                </p>
                <p className="text-[9px] text-emerald-500 mt-1 leading-relaxed">₹600 saved per duplicate consolidation</p>
              </div>
              <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 text-left">
                <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Citizen Accounts</p>
                <p className="text-xl font-bold text-blue-950 mt-1">
                  {impactMetrics?.unique_active_citizen_reporters || 12}
                </p>
                <p className="text-[9px] text-blue-500 mt-1 leading-relaxed">Unique active citizen accounts verified</p>
              </div>
              <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-100 text-left">
                <p className="text-[10px] text-amber-600 font-bold uppercase tracking-wider">SLA Compliance</p>
                <p className="text-xl font-bold text-amber-950 mt-1">
                  {impactMetrics?.departmental_compliance_rate || 89.2}%
                </p>
                <p className="text-[9px] text-amber-500 mt-1 leading-relaxed">Department standard response rating</p>
              </div>
              <div className="col-span-2 lg:col-span-1 bg-slate-50 p-4 rounded-2xl border border-slate-150 text-left">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Mean Resolution</p>
                <p className="text-xl font-bold text-slate-900 mt-1">
                  {impactMetrics?.average_resolution_time_hrs || 14.5} hrs
                </p>
                <p className="text-[9px] text-slate-500 mt-1 leading-relaxed">Average ticket closure duration</p>
              </div>
            </div>

            {/* Department Comparison Recharts Bar Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              
              {/* Efficiency chart */}
              <div className="lg:col-span-7 bg-slate-50 p-5 rounded-2xl border border-slate-150 text-left space-y-4">
                <h4 className="font-bold text-sm text-slate-800 font-display">Operational Response Times by Utility Sector</h4>
                <div className="h-64 text-xs font-mono">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { name: "BBMP Road", Target: 24, Actual: 18.2 },
                        { name: "BWSSB Water", Target: 12, Actual: 9.4 },
                        { name: "BESCOM Elect", Target: 8, Actual: 7.1 },
                        { name: "Sanitation", Target: 48, Actual: 38.5 }
                      ]}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis label={{ value: "Hours", angle: -90, position: "insideLeft" }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="Target" fill="#94a3b8" name="SLA Target (Hrs)" />
                      <Bar dataKey="Actual" fill="#4f46e5" name="Mean Solve (Hrs)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Departmental efficiency table list */}
              <div className="lg:col-span-5 bg-slate-950 text-slate-100 p-5 rounded-2xl border border-slate-800 space-y-4 flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-xs tracking-wide uppercase text-slate-400 font-mono">Taxpayer Operational Ledger</h4>
                  <div className="space-y-3 mt-4 text-[11px] font-mono leading-relaxed">
                    <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                      <span className="text-slate-400">Road Patches Budget Code</span>
                      <span className="text-white font-bold">₹1,14,500 Saved</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                      <span className="text-slate-400">Water Wastage Abatement</span>
                      <span className="text-white font-bold">₹6,000 Saved</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                      <span className="text-slate-400">Sanitation Crew Efficiencies</span>
                      <span className="text-white font-bold">₹1,500 Saved</span>
                    </div>
                    <div className="flex justify-between items-center pb-1">
                      <span className="text-slate-400">Aggregate Hackathon Yield</span>
                      <span className="text-emerald-400 font-bold">₹1,22,000 Saved</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 text-[10px] leading-relaxed text-slate-400">
                  🛡️ <strong>Prevention Protocol Enabled:</strong> Each prompt asphalt patching avoids severe secondary road base failure, saving the municipal corporation substantial commercial contractor repair payouts.
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ----------------- CITIZEN MODERATOR VERIFICATION STREAM ----------------- */}
        {roleMode === "moderator" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-xl font-bold font-display text-slate-900 mb-1">Moderator Verification Area</h3>
            <p className="text-xs text-slate-500 mb-6">
              Vette recent reports filed by the community. Flag double complaints or junk filings to maintain data sanity.
            </p>

            <div className="grid grid-cols-1 gap-4">
              {reports.filter(r => r.status === "submitted").length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <UserCheck className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  <p className="text-sm">Moderation registry is clear. Thank you for keeping Community Hero healthy!</p>
                </div>
              ) : (
                reports.filter(r => r.status === "submitted").map((r) => (
                  <div key={r.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
                    
                    <div className="flex items-start gap-4">
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-900 border border-slate-100 shrink-0">
                        <img src={r.imageUrl} alt="Complaint Evidence" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div className="space-y-1 max-w-xl">
                        <div className="flex items-center gap-2">
                          <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded">
                            {r.category}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono leading-none">{r.id}</span>
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm font-display tracking-tight">{r.title}</h4>
                        <p className="text-slate-500 leading-relaxed text-xs line-clamp-2">{r.description}</p>
                        <p className="text-[10px] text-slate-400 font-mono">Filer: {r.reporterName} • {r.coordinates.address}</p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 self-stretch md:self-auto shrink-0">
                      
                      <button
                        onClick={() => handleVerifyVote(r.id, "verify")}
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 text-xs shadow"
                      >
                        <Check className="w-4 h-4" />
                        Verify Complaints (+20 pts)
                      </button>

                      <button
                        onClick={() => alert("Marked spam. Dispatching penalty karma metrics.")}
                        className="bg-white border border-slate-200 hover:bg-slate-100 text-rose-600 font-bold px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 text-xs"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        Flag Spam
                      </button>

                    </div>

                  </div>
                ))
              )}
            </div>

          </div>
        )}

        {/* ----------------- FIELD SPECIALIST WORKSPACE ----------------- */}
        {roleMode === "worker" && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-xl font-bold font-display text-slate-900 mb-1">Field Specialist Dashboard</h3>
            <p className="text-xs text-slate-500 mb-6">
              Assigned repairs and field patch logging tools. Submit Completed fixes to unlock client rewards.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Left Column: Assigned repair tasks */}
              <div className="space-y-4">
                <h4 className="font-bold text-slate-800 underline pb-2">Active Field Dispatch Jobs</h4>
                {reports.filter(r => r.status === "assigned" || r.status === "worker_en_route").length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-12">No active fix assignments logged.</p>
                ) : (
                  reports.filter(r => r.status === "assigned" || r.status === "worker_en_route").map((r) => (
                    <div key={r.id} className="bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 space-y-3.5">
                      
                      <div className="flex justify-between items-center text-xs">
                        <span className="bg-blue-500 text-slate-950 text-[10px] font-bold px-2.5 py-0.5 rounded uppercase tracking-wider">
                          {r.category}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono font-bold">{r.id}</span>
                      </div>

                      <div className="space-y-1">
                        <h4 className="font-bold font-display text-white text-md tracking-tight">{r.title}</h4>
                        <p className="text-slate-300 leading-relaxed text-xs">{r.description}</p>
                      </div>

                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-400 space-y-1">
                        <p>📍 <strong>Target Location:</strong> {r.coordinates.address}</p>
                        <p>👤 <strong>Filer Anchor:</strong> {r.reporterName}</p>
                      </div>

                      {/* Before / Image Comparison Preview */}
                      <div className="grid grid-cols-2 gap-3 mt-4">
                        <div className="relative rounded-lg overflow-hidden bg-slate-950 border border-slate-800 h-28">
                          <img src={r.imageUrl} alt="Before Fix" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <span className="absolute bottom-1 right-1 bg-black/80 text-[8px] text-slate-300 px-1.5 rounded uppercase tracking-wide">Before</span>
                        </div>
                        <div className="relative rounded-lg overflow-hidden bg-slate-950 border border-slate-800 h-28 flex items-center justify-center p-2 text-center text-xs text-slate-500">
                          {completionImageUrl ? (
                            <img src={completionImageUrl} alt="After Fix Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <span>Simulate camera snap of finished work order...</span>
                          )}
                          <span className="absolute bottom-1 right-1 bg-black/80 text-[8px] text-slate-300 px-1.5 rounded uppercase tracking-wide">After</span>
                        </div>
                      </div>

                      {/* Before After simulated image selector buttons */}
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/80">
                        {r.status === "assigned" && (
                          <button
                            onClick={() => handleWorkerAction(r.id, "route")}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-950 font-bold px-3 py-2 rounded-xl transition text-xs flex items-center gap-1.5"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Mark "En Route"
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setCompletionImageUrl("https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=800"); // standard finished clean asphalt road patch Unsplash
                            alert("Proof Photo loaded inside specialist completed fix queue!");
                          }}
                          className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 font-bold px-3 py-2 rounded-xl transition text-xs flex items-center gap-1.5"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          Load Proof Photo
                        </button>

                        <button
                          onClick={() => handleWorkerAction(r.id, "resolve")}
                          className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3 py-2 rounded-xl transition text-xs shadow flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Standard Submit
                        </button>

                        <button
                          onClick={() => handleClosureAgentVerify(r.id)}
                          disabled={closureVerifying === r.id}
                          className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-4 py-2 rounded-xl transition text-xs ml-auto shadow flex items-center gap-1.5 cursor-pointer"
                        >
                          <Zap className={`w-3.5 h-3.5 ${closureVerifying === r.id ? 'animate-spin' : ''}`} />
                          {closureVerifying === r.id ? 'AI Verifying...' : 'Run Closure Agent CV Audit'}
                        </button>
                      </div>

                    </div>
                  ))
                )}
              </div>

              {/* Right Column: Active Field Specialists Status list */}
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <h4 className="font-bold text-slate-800 mb-4 font-display">Specialist Directory & Status</h4>
                <div className="space-y-3">
                  {(dashboardStats?.workers || []).map((w: any) => (
                    <div key={w.id} className="bg-white p-3.5 rounded-xl border border-slate-100 flex justify-between items-center text-xs shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="bg-slate-100 p-2 rounded-xl text-slate-500">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{w.name}</p>
                          <p className="text-[10px] uppercase text-slate-400 font-mono font-bold">Group: {w.departmentCode}</p>
                        </div>
                      </div>
                      
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide leading-none ${
                        w.status === "idle" ? "bg-emerald-500/10 text-emerald-600" : "bg-indigo-100 text-indigo-700"
                      }`}>
                        {w.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        </div>

        {/* SLEEK TERMINAL FOOTER */}
        <footer className="bg-slate-900 h-10 px-8 flex items-center justify-between text-[10px] text-slate-400 font-mono shrink-0 select-none">
          <div className="flex gap-6">
            <span className="text-emerald-400 flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>System Live</span>
            <span className="text-slate-400 uppercase tracking-widest hidden sm:inline">Predictive Model V4.2.1-Final</span>
          </div>
          <div className="text-slate-500 hidden md:block tracking-tighter">SYSTEM_STATUS_NOMINAL // LATENCY 14MS // USER_ROOT</div>
        </footer>

      </main>

      {/* ----------------- SEAMLESS DETAILED TRACKER QR MODAL POPUP ----------------- */}
      <AnimatePresence>
        {showQRModalId && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex justify-center items-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full text-center text-slate-100 relative shadow-2xl"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl"></div>
              
              <h3 className="font-bold text-lg font-display text-white mb-2">QR Issue Tracker Address</h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto mb-6">
                Print this visual badge to plaster next to physical potholes, streetlights or overflow boxes for immediate transit lookups.
              </p>

              {/* simulated QR Box layout */}
              <div className="bg-white p-4 rounded-2xl inline-block shadow-lg border border-slate-800/20 mb-6">
                <div className="w-44 h-44 bg-slate-100 border border-slate-200 rounded flex flex-col justify-center items-center text-slate-950 text-xs font-mono">
                  <QrCode className="w-24 h-24 mb-1 text-slate-900" />
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest">{showQRModalId}</span>
                </div>
              </div>

              <div className="space-y-2">
                <button 
                  onClick={() => setShowQRModalId(null)}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold p-3 rounded-xl w-full text-xs transition shadow"
                >
                  Unveil Active Trace status
                </button>
                <button 
                  onClick={() => setShowQRModalId(null)}
                  className="bg-transparent hover:bg-slate-800 text-slate-400 p-2 text-xs rounded w-full transition"
                >
                  Close
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Auth Modal Overlay */}
      {/* Auth Modal Overlay */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={(profile) => {
          localStorage.setItem("local_user", JSON.stringify(profile));
          setCurrentUser(profile);
          setFirebaseUser({ uid: profile.id, email: profile.email, displayName: profile.name });
          setRoleMode("citizen"); // Always default to Command Center (citizen)
          setNotifications(prev => [
            {
              id: `auth-${Date.now()}`,
              title: "Cloud Account Synchronized",
              text: `Welcome back, ${profile.name}! Your citizen score of ${profile.points} points is loaded.`,
              time: "Just now"
            },
            ...prev
          ]);
        }}
      />

      {/* Snap Evidence Camera Modal */}
      <CameraModal
        isOpen={isCameraModalOpen}
        onClose={() => setIsCameraModalOpen(false)}
        onCapture={(base64Data) => {
          handleImageValidation(base64Data);
        }}
        language={language}
      />

      {/* Custom Universal Alert Popup / Dialog */}
      <AnimatePresence>
        {customAlert.isOpen && (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center z-[99999] p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 10 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl flex flex-col relative text-slate-100"
            >
              <div className={`p-6 border-b border-slate-800/60 flex flex-col items-center text-center gap-3 ${
                customAlert.type === "success" ? "bg-emerald-500/10" :
                customAlert.type === "warning" ? "bg-amber-500/10" :
                customAlert.type === "error" ? "bg-rose-500/10" :
                "bg-blue-500/10"
              }`}>
                {customAlert.type === "success" && (
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center border border-emerald-500/30 shadow-emerald-500/10 shadow-lg">
                    <CheckCircle className="w-6 h-6 text-emerald-400" />
                  </div>
                )}
                {customAlert.type === "warning" && (
                  <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center border border-amber-500/30 shadow-amber-500/10 shadow-lg">
                    <AlertTriangle className="w-6 h-6 text-amber-400" />
                  </div>
                )}
                {customAlert.type === "error" && (
                  <div className="w-12 h-12 bg-rose-500/20 rounded-full flex items-center justify-center border border-rose-500/30 shadow-rose-500/10 shadow-lg">
                    <ShieldAlert className="w-6 h-6 text-rose-400" />
                  </div>
                )}
                {customAlert.type === "info" && (
                  <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center border border-blue-500/30 shadow-blue-500/10 shadow-lg">
                    <Activity className="w-6 h-6 text-blue-400" />
                  </div>
                )}
                
                <h3 className="text-base font-extrabold tracking-tight text-slate-100 font-sans mt-1">
                  {customAlert.title}
                </h3>
              </div>

              <div className="p-6 text-center space-y-4">
                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-medium">
                  {customAlert.message}
                </p>

                {customAlert.qualityFeedback && (
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-left space-y-1">
                    <span className="text-[9px] font-bold text-emerald-400 font-mono block uppercase tracking-wider">💡 Pro-Tip for Best Verification:</span>
                    <p className="text-[10px] text-slate-400 leading-normal">{customAlert.qualityFeedback}</p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setCustomAlert(prev => ({ ...prev, isOpen: false }))}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs transition shadow-md cursor-pointer ${
                    customAlert.type === "success" ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950" :
                    customAlert.type === "warning" ? "bg-amber-500 hover:bg-amber-400 text-slate-950" :
                    customAlert.type === "error" ? "bg-rose-500 hover:bg-rose-400 text-white" :
                    "bg-blue-500 hover:bg-blue-400 text-white"
                  }`}
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Duplicate Warning Modal Overlay */}
      <AnimatePresence>
        {showDuplicateModal && detectedDuplicateReport && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col relative text-slate-100"
            >
              
              {/* Header */}
              <div className="bg-amber-500/10 border-b border-slate-800 p-6 relative">
                <button 
                  onClick={() => {
                    setShowDuplicateModal(false);
                    setDetectedDuplicateReport(null);
                  }}
                  className="absolute top-4 right-4 text-slate-400 hover:text-white transition cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-500/25 rounded-xl flex items-center justify-center shadow-lg border border-amber-500/40">
                    <AlertTriangle className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base font-display tracking-tight text-amber-400">Duplicate Incident Detected</h3>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">AI Proximity Guard Match</p>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Our AI safety grid scanned local coordinates and identified that a matching incident has already been filed nearby by another citizen:
                </p>

                {/* Matched Report details card */}
                <div className="bg-slate-950 rounded-2xl border border-slate-800/80 p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-slate-800 bg-slate-900 flex items-center justify-center text-slate-400 font-mono">
                      {detectedDuplicateReport.imageUrl ? (
                        <img 
                          src={detectedDuplicateReport.imageUrl} 
                          alt="Duplicate match" 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-slate-500" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <span className="bg-amber-500/15 text-amber-400 border border-amber-500/25 text-[9px] uppercase px-1.5 py-0.5 rounded font-mono font-bold">
                        {detectedDuplicateReport.category}
                      </span>
                      <h4 className="text-xs font-bold text-slate-200 line-clamp-1">
                        {detectedDuplicateReport.title}
                      </h4>
                      <p className="text-[10px] text-slate-400 line-clamp-2 leading-normal">
                        {detectedDuplicateReport.description}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-slate-800/50 pt-2 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      <span className="truncate max-w-[180px]">{detectedDuplicateReport.coordinates?.address?.split(',')[0]}</span>
                    </div>
                    <span className="text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded capitalize">
                      Status: {detectedDuplicateReport.status}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 bg-slate-950/50 p-2.5 rounded-lg border border-slate-800/60 leading-normal">
                  💡 <strong>System Integrity rule:</strong> Merging redundant tickets boosts priority ranking on the authority board and speeds up dispatch!
                </p>

                {/* Actions */}
                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleVerifyDuplicate(detectedDuplicateReport.id)}
                    className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition uppercase flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-emerald-500/15"
                  >
                    <Check className="w-4 h-4" />
                    Verify & Upvote Existing (+30 XP)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDuplicateModal(false);
                      setDetectedDuplicateReport(null);
                    }}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs transition uppercase flex items-center justify-center gap-1 cursor-pointer border border-slate-700/60"
                  >
                    File Separate Unique Complaint
                  </button>
                </div>
              </div>

              <div className="bg-slate-950/50 p-4 border-t border-slate-800 text-[9px] text-slate-500 text-center">
                🔒 Protected by Community Patrol cryptographic integrity grid.
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Interactive Map Selection Modal Overlay */}
      <AnimatePresence>
        {isMapModalOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl h-[85vh] overflow-hidden shadow-2xl flex flex-col relative text-slate-100"
            >
              
              {/* Header */}
              <div className="bg-slate-950 border-b border-slate-800 p-5 relative flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center shadow-lg border border-emerald-500/30">
                    <MapPin className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base font-display tracking-tight text-white">Geo GPS Location Picker</h3>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                      Interactive Map Coordinates Anchoring
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      setIsMapModalOpen(false);
                    }}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white p-2 rounded-xl transition cursor-pointer border border-slate-700/80"
                    aria-label="Close"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Map body */}
              <div className="flex-1 relative min-h-0 bg-slate-950">
                <GoogleIssueMap
                  reports={reports}
                  predictions={predictions}
                  selectedReportId={null}
                  onSelectReport={() => {}}
                  roleMode="citizen"
                  language={language}
                  isPickingLocation={true}
                  pickedLocation={{ lat: selectedGPSLocation.lat, lng: selectedGPSLocation.lng }}
                  onPickLocation={(lat, lng) => {
                    resolveAddress(lat, lng);
                  }}
                />
              </div>

              {/* Footer */}
              <div className="p-5 bg-slate-950 border-t border-slate-800 shrink-0 space-y-4">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 bg-slate-900 p-3.5 rounded-2xl border border-slate-800/80">
                  <div className="space-y-1 text-left">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-mono">Selected Address Location</span>
                    <p className="text-xs font-semibold text-slate-200">
                      {isResolvingAddress ? "🛰️ AI Resolving coordinates address..." : selectedGPSLocation.address}
                    </p>
                    <p className="text-[10px] font-mono text-emerald-400 mt-0.5">
                      Coordinates: {selectedGPSLocation.lat.toFixed(6)}, {selectedGPSLocation.lng.toFixed(6)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isResolvingAddress}
                    onClick={() => setIsMapModalOpen(false)}
                    className="w-full md:w-auto px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold rounded-xl text-xs transition uppercase flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-emerald-500/15"
                  >
                    <Check className="w-4 h-4" />
                    Confirm & Anchor Location
                  </button>
                </div>

                <div className="text-[9px] text-slate-500 text-center font-mono uppercase">
                  ⚡ Move map center and click on streets to lock perfect report GPS anchors automatically.
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
