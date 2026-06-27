import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { IssueReport, PredictiveRiskPoint, IssueCategory, IssueStatus } from '../types';
import { Filter, AlertTriangle, Layers, MapPin, Sparkles, Navigation, Globe, Key, Clock, ThumbsUp, Search, RefreshCw, X } from 'lucide-react';

interface GoogleIssueMapProps {
  reports: IssueReport[];
  predictions: PredictiveRiskPoint[];
  selectedReportId: string | null;
  onSelectReport: (id: string | null) => void;
  roleMode: "citizen" | "authority" | "worker" | "moderator";
  language: string;
  isPickingLocation?: boolean;
  pickedLocation?: { lat: number; lng: number } | null;
  onPickLocation?: (lat: number, lng: number) => void;
  selectedState?: string;
}

const getReportState = (r: { coordinates?: { lat: number; lng: number; address?: string } }): string => {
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
  const lat = r.coordinates?.lat || 0;
  const lng = r.coordinates?.lng || 0;
  if (lat > 12.0 && lat < 13.5 && lng > 77.0 && lng < 78.0) return "Karnataka";
  if (lat > 17.0 && lat < 18.0 && lng > 78.0 && lng < 79.0) return "Telangana";
  if (lat > 22.5 && lat < 23.5 && lng > 72.0 && lng < 73.0) return "Gujarat";
  if (lat > 18.5 && lat < 19.5 && lng > 72.5 && lng < 73.5) return "Maharashtra";
  if (lat > 28.0 && lat < 29.0 && lng > 77.0 && lng < 78.0) return "Delhi";
  
  return "Karnataka"; // Default fallback
};

export default function GoogleIssueMap({ 
  reports, 
  predictions, 
  selectedReportId, 
  onSelectReport,
  roleMode,
  language,
  isPickingLocation = false,
  pickedLocation = null,
  onPickLocation,
  selectedState
}: GoogleIssueMapProps) {
  // Always use English for public authority, moderator, and digital twin views
  const mapLanguage = (roleMode === "authority" || roleMode === "moderator" || (roleMode as string) === "digital_twin") ? "en" : language;

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [showPredictions, setShowPredictions] = useState<boolean>(true);
  
  // Geocoding and typing state
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Map references
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const pickedMarkerRef = useRef<L.Marker | null>(null);

  // Coordinates for each language/region
  const languageCenters: Record<string, { lat: number, lng: number, zoom: number }> = {
    kn: { lat: 12.9716, lng: 77.5946, zoom: 12 }, // Bengaluru, Karnataka
    te: { lat: 17.3850, lng: 78.4867, zoom: 12 }, // Hyderabad, Telangana
    gu: { lat: 23.0225, lng: 72.5714, zoom: 11 }, // Ahmedabad, Gujarat
    mr: { lat: 19.0760, lng: 72.8777, zoom: 11 }, // Mumbai, Maharashtra
    hi: { lat: 28.6139, lng: 77.2090, zoom: 11 }, // Delhi / Hindi Region
    en: { lat: 20.5937, lng: 78.9629, zoom: 5 },  // National India Map View
  };

  const initialCenter = languageCenters[mapLanguage] || { lat: 12.9716, lng: 77.5946, zoom: 13 };

  // Default Map center on appropriate regional coordinates based on selected language
  const [mapCenter, setMapCenter] = useState({ lat: initialCenter.lat, lng: initialCenter.lng });
  const [mapZoom, setMapZoom] = useState(initialCenter.zoom);

  // Synchronize center when selectedReportId changes
  useEffect(() => {
    if (selectedReportId) {
      const selected = reports.find(r => r.id === selectedReportId);
      if (selected && mapRef.current) {
        mapRef.current.setView([selected.coordinates.lat, selected.coordinates.lng], 15);
      }
    }
  }, [selectedReportId, reports]);

  // Dynamically pan/fly map to regional coordinates when selected language or selectedState changes
  useEffect(() => {
    if (!mapRef.current) return;
    
    if (selectedState) {
      const stateCenters: Record<string, { lat: number, lng: number, zoom: number }> = {
        "Karnataka": { lat: 12.9716, lng: 77.5946, zoom: 12 },
        "Telangana": { lat: 17.3850, lng: 78.4867, zoom: 12 },
        "Gujarat": { lat: 23.0225, lng: 72.5714, zoom: 11 },
        "Maharashtra": { lat: 19.0760, lng: 72.8777, zoom: 11 },
        "Delhi": { lat: 28.6139, lng: 77.2090, zoom: 11 },
        "All": { lat: 20.5937, lng: 78.9629, zoom: 5 },
      };
      const targetCenter = stateCenters[selectedState];
      if (targetCenter) {
        if (!selectedReportId && !pickedLocation) {
          mapRef.current.flyTo([targetCenter.lat, targetCenter.lng], targetCenter.zoom, {
            animate: true,
            duration: 1.5
          });
          setMapCenter({ lat: targetCenter.lat, lng: targetCenter.lng });
          setMapZoom(targetCenter.zoom);
        }
      }
    } else {
      const targetCenter = languageCenters[mapLanguage];
      if (targetCenter) {
        // Avoid overriding if the user has a selected report or a picked location actively focused
        if (!selectedReportId && !pickedLocation) {
          mapRef.current.flyTo([targetCenter.lat, targetCenter.lng], targetCenter.zoom, {
            animate: true,
            duration: 1.5
          });
          setMapCenter({ lat: targetCenter.lat, lng: targetCenter.lng });
          setMapZoom(targetCenter.zoom);
        }
      }
    }
  }, [mapLanguage, selectedState, selectedReportId, pickedLocation]);

  // Handle Search Location Geocoding (Nominatim Search API)
  const handleSearchLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setSearchError('');
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=3`, {
        headers: {
          'Accept-Language': mapLanguage || 'en',
          'User-Agent': 'MunicipalGuardAI-Geocoding-Agent'
        }
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          const result = data[0];
          const lat = parseFloat(result.lat);
          const lng = parseFloat(result.lon);
          
          setMapCenter({ lat, lng });
          
          if (mapRef.current) {
            mapRef.current.setView([lat, lng], 15);
          }
          
          // Trigger the location pick immediately if we're in pick mode
          if (isPickingLocation && onPickLocation) {
            onPickLocation(lat, lng);
          }
          
          setSearchQuery(result.display_name);
        } else {
          setSearchError(mapLanguage === 'kn' ? 'ಸ್ಥಳ ಕಂಡುಬಂದಿಲ್ಲ. ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.' : 'Location not found. Try adding city name.');
        }
      } else {
        setSearchError('Error contacting mapping search service.');
      }
    } catch (err) {
      console.error('Geocoding error:', err);
      setSearchError('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  // Keep callback and pick mode state fresh in Leaflet event listeners
  const isPickingRef = useRef(isPickingLocation);
  const onPickRef = useRef(onPickLocation);
  useEffect(() => {
    isPickingRef.current = isPickingLocation;
    onPickRef.current = onPickLocation;
  }, [isPickingLocation, onPickLocation]);

  // Initial map mounting
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Determine initial center
    const initialLat = pickedLocation?.lat || mapCenter.lat;
    const initialLng = pickedLocation?.lng || mapCenter.lng;
    const initialZoom = pickedLocation ? 15 : mapZoom;

    // Create the Leaflet Map
    const map = L.map(mapContainerRef.current, { 
      zoomControl: false,
      attributionControl: false
    }).setView([initialLat, initialLng], initialZoom);

    // Beautiful premium high-contrast CartoDB Voyager tiles (No API key needed)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 20,
      subdomains: 'abcd'
    }).addTo(map);

    // Zoom controls at bottom right
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Add attribution in clean format
    L.control.attribution({ position: 'bottomleft', prefix: false })
      .addAttribution('&copy; OpenStreetMap &copy; CARTO')
      .addTo(map);

    // Create markers layer group
    const markersGroup = L.layerGroup().addTo(map);
    markersGroupRef.current = markersGroup;

    // Track map moves
    map.on('moveend', () => {
      const center = map.getCenter();
      setMapCenter({ lat: center.lat, lng: center.lng });
    });

    map.on('zoomend', () => {
      setMapZoom(map.getZoom());
    });

    // Map Click Handler for Pick Location
    map.on('click', (e: L.LeafletMouseEvent) => {
      if (isPickingRef.current && onPickRef.current) {
        onPickRef.current(e.latlng.lat, e.latlng.lng);
      }
    });

    mapRef.current = map;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Filtered reports
  const filteredReports = reports.filter(r => {
    const matchesCategory = categoryFilter === 'All' || r.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const matchesState = !selectedState || selectedState === 'All' || getReportState(r) === selectedState;
    return matchesCategory && matchesStatus && matchesState;
  });

  // Filtered predictions
  const filteredPredictions = predictions.filter(pred => {
    return !selectedState || selectedState === 'All' || getReportState(pred) === selectedState;
  });

  const categoriesSet = Array.from(new Set(reports.map(r => r.category)));
  const statusesSet = Array.from(new Set(reports.map(r => r.status)));

  // Sync and render pins whenever reports, filters, predictions, selected ids or picked locations change
  useEffect(() => {
    const map = mapRef.current;
    const markersGroup = markersGroupRef.current;
    if (!map || !markersGroup) return;

    // Clear all existing report and prediction layers
    markersGroup.clearLayers();

    // 1. Plot Report Markers
    filteredReports.forEach(report => {
      const isSelected = selectedReportId === report.id;

      // Color maps based on status
      const getStatusColor = (status: IssueStatus) => {
        switch (status) {
          case 'submitted': return { bg: '#3b82f6', border: '#1d4ed8' };
          case 'verified': return { bg: '#f59e0b', border: '#b45309' };
          case 'assigned': return { bg: '#6366f1', border: '#4338ca' };
          case 'worker_en_route': return { bg: '#f97316', border: '#c2410c' };
          case 'resolved': return { bg: '#10b981', border: '#047857' };
          default: return { bg: '#64748b', border: '#334155' };
        }
      };

      const { bg, border } = getStatusColor(report.status);

      // Create beautiful custom SVG divIcon
      const reportIcon = L.divIcon({
        className: 'custom-leaflet-pin',
        html: `
          <div class="relative flex items-center justify-center">
            ${isSelected ? `
              <div class="absolute w-12 h-12 rounded-full animate-ping opacity-45" style="background-color: ${bg};"></div>
              <div class="absolute w-8 h-8 rounded-full border border-dashed animate-spin opacity-60" style="border-color: ${bg};"></div>
            ` : ''}
            <div class="w-8 h-8 rounded-full flex items-center justify-center border-2 border-white shadow-lg transition-transform duration-300 ${isSelected ? 'scale-125 z-50' : 'hover:scale-110'}" style="background-color: ${bg}; border-color: ${border};">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-white">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32]
      });

      // Construct interactive DOM popup node
      const popupContainer = document.createElement('div');
      popupContainer.className = 'p-1 max-w-[280px] text-slate-800 font-sans text-left';

      const getSeverityClass = (sev: string) => {
        switch (sev) {
          case 'critical': return 'bg-red-50 text-red-700 border-red-200 animate-pulse';
          case 'high': return 'bg-amber-50 text-amber-700 border-amber-150';
          case 'medium': return 'bg-blue-50 text-blue-700 border-blue-150';
          default: return 'bg-slate-50 text-slate-700';
        }
      };

      const getStatusConfig = (status: IssueStatus) => {
        const dict: Record<string, Record<string, string>> = {
          submitted: { en: "Submitted", kn: "ಸಲ್ಲಿಸಲಾಗಿದೆ" },
          verified: { en: "Verified", kn: "ಪರಿಶೀಲಿಸಲಾಗಿದೆ" },
          assigned: { en: "Assigned", kn: "ನಿಯೋಜಿಸಲಾಗಿದೆ" },
          worker_en_route: { en: "In Progress", kn: "ಪ್ರಗತಿಯಲ್ಲಿದೆ" },
          resolved: { en: "Resolved", kn: "ಪರಿಹರಿಸಲಾಗಿದೆ" }
        };
        const label = dict[status]?.[mapLanguage] || dict[status]?.en || status;
        return { label };
      };

      const { label } = getStatusConfig(report.status);

      popupContainer.innerHTML = `
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <span class="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono font-semibold uppercase">
            ${report.category}
          </span>
          <span class="text-[9px] px-1.5 py-0.5 rounded-full font-bold border ${getSeverityClass(report.severity)}">
            ${report.severity.toUpperCase()}
          </span>
        </div>

        ${report.imageUrl ? `
          <img 
            src="${report.imageUrl}" 
            alt="${report.title}" 
            class="w-full h-24 object-cover rounded-lg mb-2 border border-slate-100 shadow-inner"
            referrerpolicy="no-referrer"
          />
        ` : ''}

        <h4 class="font-bold text-xs text-slate-900 leading-tight mb-1">${report.title}</h4>
        <p class="text-[10px] text-slate-500 line-clamp-2 leading-relaxed mb-1.5">
          ${report.description}
        </p>

        <div class="mt-1 pb-1 flex flex-col gap-1 text-[9px] text-slate-400 border-b border-slate-100">
          <div class="flex items-center gap-1 text-slate-500">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-400 shrink-0"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            <span class="truncate block max-w-[220px]">${report.coordinates.address || "Street Location"}</span>
          </div>
          <div class="flex justify-between items-center text-slate-400 mt-1">
            <span>By: <strong>${report.reporterName}</strong></span>
            <span class="font-mono">Votes: ${report.votesCount}</span>
          </div>
        </div>

        <div class="mt-2.5 flex items-center justify-between gap-2">
          <div class="flex items-center gap-1">
            <span class="w-2 h-2 rounded-full" style="background-color: ${bg}"></span>
            <span class="text-[10px] font-bold" style="color: ${bg}">${label}</span>
          </div>
          <button
            id="leaflet-popup-btn-${report.id}"
            class="text-[10px] bg-blue-600 hover:bg-blue-700 text-white font-semibold py-1 px-2.5 rounded transition cursor-pointer"
          >
            ${mapLanguage === 'kn' ? 'ವಿವರಗಳನ್ನು ನೋಡಿ' : 'View Details'}
          </button>
        </div>
      `;

      // Assign interactive details selector
      const reportMarker = L.marker([report.coordinates.lat, report.coordinates.lng], { icon: reportIcon })
        .bindPopup(popupContainer, { minWidth: 260, maxWidth: 280 })
        .addTo(markersGroup);

      // Scroll card lists when popup button clicked
      reportMarker.on('popupopen', () => {
        const btn = document.getElementById(`leaflet-popup-btn-${report.id}`);
        if (btn) {
          btn.onclick = (ev) => {
            ev.stopPropagation();
            onSelectReport(report.id);
            const cardEl = document.getElementById(`report-card-${report.id}`);
            if (cardEl) {
              cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          };
        }
      });

      // Handle external focus auto-popup
      if (isSelected) {
        setTimeout(() => {
          reportMarker.openPopup();
        }, 100);
      }
    });

    // 2. Plot AI Predictive Risk Points
    if (showPredictions) {
      filteredPredictions.forEach(pred => {
        const aiIcon = L.divIcon({
          className: 'custom-leaflet-ai-pin',
          html: `
            <div class="relative flex items-center justify-center">
              <div class="absolute w-8 h-8 bg-red-500/25 rounded-full animate-ping"></div>
              <div class="w-6 h-6 bg-red-650 rounded-full border-2 border-white shadow flex items-center justify-center">
                <div class="w-1.5 h-1.5 bg-white rounded-full"></div>
              </div>
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
          popupAnchor: [0, -12]
        });

        const aiPopup = document.createElement('div');
        aiPopup.className = 'p-1 max-w-[240px] text-slate-800 font-sans text-left';
        aiPopup.innerHTML = `
          <div class="flex items-center gap-1 mb-1 text-red-600 font-bold text-[10px] uppercase tracking-wide">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-red-500"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
            <span>AI Risks Projection</span>
          </div>
          <h4 class="font-bold text-xs text-slate-900 mb-0.5">${pred.category} Wear Risk</h4>
          <p class="text-[10px] text-slate-500 mb-1.5">
            Predicted maintenance zone based on municipal stress models.
          </p>

          <div class="p-2 bg-red-50 rounded-lg border border-red-100 mb-2">
            <div class="flex justify-between items-center mb-1">
              <span class="text-[9px] text-red-700 font-semibold">Risk Vector Score:</span>
              <span class="text-xs font-bold text-red-700 font-mono">${pred.riskScore}%</span>
            </div>
            <div class="w-full bg-red-100 h-1.5 rounded-full overflow-hidden">
              <div class="bg-red-600 h-full rounded-full" style="width: ${pred.riskScore}%"></div>
            </div>
          </div>

          <div class="text-[9px] text-slate-500 space-y-1">
            <p class="font-bold text-[8px] uppercase tracking-wider text-slate-400">Primary Stress Factors:</p>
            <ul class="list-disc list-inside space-y-0.5 text-slate-600">
              ${pred.factors.slice(0, 3).map(f => `<li class="truncate block max-w-[210px]">${f}</li>`).join('')}
            </ul>
            ${pred.coordinates.address ? `
              <p class="text-slate-400 font-mono mt-1 text-[8px] truncate">📍 ${pred.coordinates.address}</p>
            ` : ''}
          </div>
        `;

        L.marker([pred.coordinates.lat, pred.coordinates.lng], { icon: aiIcon })
          .bindPopup(aiPopup, { minWidth: 220 })
          .addTo(markersGroup);
      });
    }

    // 3. Plot active selection in pick mode
    if (isPickingLocation && pickedLocation) {
      if (pickedMarkerRef.current) {
        pickedMarkerRef.current.remove();
      }

      const greenIcon = L.divIcon({
        className: 'custom-leaflet-picked-pin',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="absolute w-12 h-12 bg-emerald-500/25 rounded-full animate-ping"></div>
            <div class="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-white shadow-xl">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="text-white"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const pickedMarker = L.marker([pickedLocation.lat, pickedLocation.lng], { icon: greenIcon })
        .addTo(map);

      pickedMarkerRef.current = pickedMarker;
    } else {
      if (pickedMarkerRef.current) {
        pickedMarkerRef.current.remove();
        pickedMarkerRef.current = null;
      }
    }

  }, [filteredReports, filteredPredictions, showPredictions, selectedReportId, isPickingLocation, pickedLocation, selectedState]);

  const t = {
    en: {
      mapTitle: "Geospatial Risk Vector Map",
      mapSubtitle: "Real-time Google Maps alternative of municipal reports and predictions",
      filterTitle: "Map Filters",
      allCat: "All Categories",
      allStatus: "All Statuses",
      showAI: "Predictive Risk Zones",
      pothole: "Pothole",
      garbage: "Garbage",
      waterLeakage: "Water Leakage",
      brokenStreetlight: "Broken Streetlight",
      drainageBlockage: "Drainage Blockage",
      publicDamage: "Public Damage",
      visibleCases: "visible cases",
      sub: "Submitted",
      ver: "Verified",
      asg: "Assigned",
      inp: "In Progress",
      res: "Resolved"
    },
    kn: {
      mapTitle: "ಭೌಗೋಳಿಕ ಅಪಾಯದ ನಕ್ಷೆ",
      mapSubtitle: "ನಗರ ವರದಿಗಳು ಮತ್ತು ಮುನ್ಸೂಚನೆಗಳ ರಿಯಲ್-ಟೈಮ್ ನಕ್ಷೆ ಸಂಯೋಜನೆ",
      filterTitle: "ನಕ್ಷೆಯ ಫಿಲ್ಟರ್‌ಗಳು",
      allCat: "ಎಲ್ಲಾ ವರ್ಗಗಳು",
      allStatus: "ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು",
      showAI: "ಅಪಾಯದ ಮುನ್ಸೂಚನೆ ವಲಯಗಳು",
      pothole: "ರಸ್ತೆ ಗುಂಡಿ",
      garbage: "ಕಸದ ರಾಶಿ",
      waterLeakage: "ನೀರಿನ ಸೋರಿಕೆ",
      brokenStreetlight: "ಕೆಟ್ಟುಹೋದ ಬೀದಿ ದೀಪ",
      drainageBlockage: "ಚರಂಡಿ ಬ್ಲಾಕ್",
      publicDamage: "ಸಾರ್ವಜನಿಕ ಆಸ್ತಿ ಹಾನಿ",
      visibleCases: "ಗೋಚರ ಪ್ರಕರಣಗಳು",
      sub: "ಸಲ್ಲಿಸಲಾಗಿದೆ",
      ver: "ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
      asg: "ನಿಯೋಜಿಸಲಾಗಿದೆ",
      inp: "ಪ್ರಗತಿಯಲ್ಲಿದೆ",
      res: "ಪರಿಹರಿಸಲಾಗಿದೆ"
    },
    gu: {
      mapTitle: "ભૌગોલિક જોખમ નકશો",
      mapSubtitle: "મ્યુનિસિપલ અહેવાલો અને આગાહીઓનું રીઅલ-ટાઇમ નકશો સંયોજન",
      filterTitle: "નકશા ફિલ્ટર્સ",
      allCat: "બધી શ્રેણીઓ",
      allStatus: "બધી સ્થિતિઓ",
      showAI: "આગાહી જોખમ વિસ્તારો",
      pothole: "ખાડો",
      garbage: "કચરો",
      waterLeakage: "પાણીની ગળતી",
      brokenStreetlight: "તૂટેલી સ્ટ્રીટલાઇટ",
      drainageBlockage: "ડ્રેનેજ બ્લોકેજ",
      publicDamage: "જાહેર નુકસાન",
      visibleCases: "દેખાતા કેસો",
      sub: "સબમિટ કરેલ",
      ver: "વેરિફાઇડ",
      asg: "સોંપાયેલ",
      inp: "પ્રગતિમાં છે",
      res: "ઉકેલાયેલ"
    },
    te: {
      mapTitle: "భౌగోళిక ముప్పు మ్యాప్",
      mapSubtitle: "మున్సిపల్ నివేదికలు మరియు అంచనాల రియల్-టైమ్ మ్యాప్ ఇంటిగ్రేషన్",
      filterTitle: "మ్యాప్ ఫిల్టర్లు",
      allCat: "అన్ని విభాగాలు",
      allStatus: "అన్ని స్థితులు",
      showAI: "రిస్క్ అంచనా మండలాలు",
      pothole: "గుంత",
      garbage: "చెత్త",
      waterLeakage: "నీటి లీకేజీ",
      brokenStreetlight: "వీధి దీపం పాడైంది",
      drainageBlockage: "డ్రైనేజీ బ్లాక్",
      publicDamage: "ప్రజా ఆస్తి నష్టం",
      visibleCases: "కనిపించే కేసులు",
      sub: "సమర్పించబడింది",
      ver: "ధృవీకరించబడింది",
      asg: "కేటాయించబడింది",
      inp: "పురోగతిలో ఉంది",
      res: "పరిష్కరించబడింది"
    },
    mr: {
      mapTitle: "भौगोलिक जोखीम नकाशा",
      mapSubtitle: "महानगरपालिका अहवाल आणि अंदाजांचे रिअल-टाइम नकाशा एकत्रीकरण",
      filterTitle: "नकाशा फिल्टर्स",
      allCat: "सर्व श्रेणी",
      allStatus: "सर्व स्थिती",
      showAI: "अंदाजित जोखीम क्षेत्र",
      pothole: "खड्डा",
      garbage: "कचरा",
      waterLeakage: "पाणी गळती",
      brokenStreetlight: "बंद पथदिवा",
      drainageBlockage: "गटार तुंबणे",
      publicDamage: "सार्वजनिक नुकसान",
      visibleCases: "दिसणारे खटले",
      sub: "सादर केले",
      ver: "सत्यापित",
      asg: "नियुक्त",
      inp: "प्रगतीपथावर",
      res: "निकाली काढले"
    },
    hi: {
      mapTitle: "भौगोलिक जोखिम मानचित्र",
      mapSubtitle: "नगरपालिका रिपोर्ट और भविष्यवाणियों का रीयल-टाइम मानचित्र एकीकरण",
      filterTitle: "मानचित्र फ़िल्टर",
      allCat: "सभी श्रेणियां",
      allStatus: "सभी स्थितियां",
      showAI: "पूर्वानुमानित जोखिम क्षेत्र",
      pothole: "गड्ढा",
      garbage: "कचरा",
      waterLeakage: "पानी का रिसाव",
      brokenStreetlight: "टूटी हुई स्ट्रीटलाइट",
      drainageBlockage: "नाली अवरोध",
      publicDamage: "सार्वजनिक क्षति",
      visibleCases: "दिखाई देने वाले मामले",
      sub: "जमा किया गया",
      ver: "सत्यापित",
      asg: "सौंपा गया",
      inp: "प्रगति पर है",
      res: "समाधान हो गया"
    },
    es: {
      mapTitle: "Mapa de Vectores de Riesgo Geoespacial",
      mapSubtitle: "Integración de mapas en tiempo real para informes y predicciones",
      filterTitle: "Filtros de Mapa",
      allCat: "Todas las categorías",
      allStatus: "Todos los estados",
      showAI: "Zonas de riesgo predictivo",
      pothole: "Bache",
      garbage: "Basura",
      waterLeakage: "Fuga de agua",
      brokenStreetlight: "Farola rota",
      drainageBlockage: "Bloqueo de drenaje",
      publicDamage: "Daño público",
      visibleCases: "casos visibles",
      sub: "Enviado",
      ver: "Verificado",
      asg: "Asignado",
      inp: "En progreso",
      res: "Resuelto"
    },
    ta: {
      mapTitle: "புவியியல் இடர் வரைபடம்",
      mapSubtitle: "நகராட்சி அறிக்கைகள் மற்றும் கணிப்புகளின் நிகழ்நேர வரைபடம்",
      filterTitle: "வரைபட வடிகட்டிகள்",
      allCat: "அனைத்து பிரிவுகள்",
      allStatus: "அனைத்து நிலைகள்",
      showAI: "கணிப்பு இடர் மண்டலங்கள்",
      pothole: "பள்ளம்",
      garbage: "குப்பை",
      waterLeakage: "நீர் கசிவு",
      brokenStreetlight: "பழுதடைந்த தெருவிளக்கு",
      drainageBlockage: "வடிகால் அடைப்பு",
      publicDamage: "பொது சேதம்",
      visibleCases: "காணக்கூடிய வழக்குகள்",
      sub: "சமர்ப்பிக்கப்பட்டது",
      ver: "சரிபார்க்கப்பட்டது",
      asg: "ஒதுக்கப்பட்டது",
      inp: "செயல்பாட்டில் உள்ளது",
      res: "தீர்க்கப்பட்டது"
    },
    bn: {
      mapTitle: "ভৌগোলিক ঝুঁকি মানচিত্র",
      mapSubtitle: "পৌরসভা রিপোর্ট এবং পূর্বাভাসের রিয়েল-টাইম মানচিত্র সংহতকরণ",
      filterTitle: "মানচিত্র ফিল্টার",
      allCat: "সব বিভাগ",
      allStatus: "সব স্থিতি",
      showAI: "পূর্বাভাস ঝুঁকি অঞ্চল",
      pothole: "গর্ত",
      garbage: "আবর্জনা",
      waterLeakage: "জল ফুটো",
      brokenStreetlight: "ভাঙা ল্যাম্পপোস্ট",
      drainageBlockage: "ড্রেনেজ ব্লক",
      publicDamage: "পাবলিক ক্ষতি",
      visibleCases: "দৃশ্যমান মামলা",
      sub: "জমা দেওয়া হয়েছে",
      ver: "যাচাই করা হয়েছে",
      asg: "বরাদ্দ করা হয়েছে",
      inp: "চলমান",
      res: "সমাধান হয়েছে"
    }
  }[mapLanguage] || {
    mapTitle: "Geospatial Risk Vector Map",
    mapSubtitle: "Real-time maps integration of municipal reports and predictions",
    filterTitle: "Map Filters",
    allCat: "All Categories",
    allStatus: "All Statuses",
    showAI: "Predictive Risk Zones",
    visibleCases: "visible cases",
    sub: "Submitted",
    ver: "Verified",
    asg: "Assigned",
    inp: "In Progress",
    res: "Resolved"
  };

  return (
    <div className="w-full h-full flex flex-col relative" id="open-maps-integration-card">
      
      {/* MAP FLOATING CONTROLS CONSOLE */}
      <div className="z-10 bg-white border border-slate-200 p-4 rounded-2xl shadow-sm mb-4 flex flex-col gap-3">
        
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Left indicators */}
          <div className="flex items-center gap-2.5">
            <div className="w-3.5 h-3.5 bg-blue-600 rounded-full animate-ping shrink-0 hidden sm:block"></div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 tracking-tight leading-none">Map View Feed (Free OSM)</h4>
              <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold tracking-wider">
                {filteredReports.length} {t.visibleCases}
              </p>
            </div>
          </div>

          {/* Right filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Category Dropdown */}
            <div className="relative">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="appearance-none bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-700 rounded-lg px-2.5 py-1.5 pr-6 hover:bg-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
              >
                <option value="All">{t.allCat}</option>
                {categoriesSet.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <Filter className="absolute right-2 top-2.5 w-3 h-3 text-slate-400 pointer-events-none" />
            </div>

            {/* Status Dropdown */}
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-700 rounded-lg px-2.5 py-1.5 pr-6 hover:bg-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
              >
                <option value="All">{t.allStatus}</option>
                <option value="submitted">{t.sub}</option>
                <option value="verified">{t.ver}</option>
                <option value="assigned">{t.asg}</option>
                <option value="worker_en_route">{t.inp}</option>
                <option value="resolved">{t.res}</option>
              </select>
              <Filter className="absolute right-2 top-2.5 w-3 h-3 text-slate-400 pointer-events-none" />
            </div>

            {/* AI Wear zones toggle */}
            <button
              onClick={() => setShowPredictions(!showPredictions)}
              className={`text-[11px] px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                showPredictions 
                  ? "bg-red-50 text-red-700 border-red-200" 
                  : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 ${showPredictions ? "text-red-500" : "text-slate-400"}`} />
              <span className="hidden md:inline">{t.showAI}</span>
            </button>
          </div>
        </div>

        {/* Manual Address Typing Search Bar */}
        <form onSubmit={handleSearchLocation} className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder={mapLanguage === 'kn' ? 'ಸ್ಥಳವನ್ನು ಹುಡುಕಿ (ಉದಾಹರಣೆಗೆ: ಮೆಜೆಸ್ಟಿಕ್, ಬೆಂಗಳೂರು)...' : 'Type manually to search location (e.g. Koramangala, Bengaluru)...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 hover:bg-slate-100 focus:bg-white text-slate-800 text-xs px-3.5 py-2 pl-9 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 font-medium transition"
            />
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-sm cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            {isSearching ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <span>{mapLanguage === 'kn' ? 'ಹುಡುಕು' : 'Search'}</span>
            )}
          </button>
        </form>

        {searchError && (
          <p className="text-[10px] font-semibold text-red-500 px-1">{searchError}</p>
        )}
      </div>

      {/* MAP VIEWER CANVAS AREA */}
      <div className="flex-1 min-h-[420px] rounded-2xl border border-slate-200 overflow-hidden relative shadow-inner bg-slate-50">
        <div ref={mapContainerRef} className="w-full h-full" style={{ zIndex: 1 }} />

        {/* Picking Location Floating HUD Banner */}
        {isPickingLocation && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-emerald-950/90 text-emerald-300 border border-emerald-500/30 px-4 py-2 rounded-full text-[10px] font-bold shadow-lg backdrop-blur-md flex items-center gap-2 animate-bounce pointer-events-none">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>{mapLanguage === 'kn' ? 'ನಕ್ಷೆಯಲ್ಲಿ ಎಲ್ಲಿಯಾದರೂ ಕ್ಲಿಕ್ ಮಾಡುವ ಮೂಲಕ ಸ್ಥಳವನ್ನು ಆರಿಸಿ' : 'CLICK ANYWHERE ON MAP TO CHOOSE COORDINATES'}</span>
          </div>
        )}

        {/* Float HUD details */}
        <div className="absolute bottom-4 left-4 z-10 bg-white/95 border border-slate-200/80 p-3 rounded-xl max-w-sm backdrop-blur-md shadow-md hidden sm:block pointer-events-none">
          <p className="text-[10px] font-mono text-slate-600 leading-relaxed">
            🛰️ <strong className="text-slate-900 font-bold">Dynamic OpenStreetMap Guard:</strong> Fully free, high-performance local spatial mapping engine.
          </p>
        </div>
      </div>
    </div>
  );
}
