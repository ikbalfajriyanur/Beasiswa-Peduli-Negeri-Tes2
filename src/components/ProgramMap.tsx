import { useEffect, useRef } from 'react';
import { MapPin } from 'lucide-react';

export interface MapLocation {
  name: string;
  coords: [number, number];
  quota: number;
}

export const BEASISWA_PELAJAR_LOCATIONS: MapLocation[] = [
  { name: 'Malang', coords: [-7.985101716229114, 112.64848310674607], quota: 10 },
  { name: 'Bekasi', coords: [-6.262238408323236, 107.0232412067461], quota: 6 },
  { name: 'Solo', coords: [-7.581048317098919, 110.81666439768948], quota: 10 },
  { name: 'Sukabumi', coords: [-6.919525767760984, 106.9533836067461], quota: 5 },
  { name: 'Yogyakarta', coords: [-7.860968042023606, 110.37366563558203], quota: 0 },
  { name: 'Kepri', coords: [1.210432296529682, 104.0452142298304], quota: 0 },
  { name: 'Bandung', coords: [-6.8636210452459965, 107.5903476540559], quota: 0 }
];

export const BEASISWA_MAHASISWA_LOCATIONS: MapLocation[] = [
  { name: 'Malang', coords: [-7.985218589138427, 112.64859039510539], quota: 10 },
  { name: 'Cianjur', coords: [-6.826406534753537, 107.13512966626946], quota: 6 },
  { name: 'Kuningan', coords: [-6.951834025305715, 108.48850483373052], quota: 5 },
  { name: 'Jakarta', coords: [-6.239404218697933, 106.81376286441797], quota: 20 },
  { name: 'Bogor', coords: [-6.559658143320242, 106.77946512208982], quota: 6 },
  { name: 'Lubuk Linggau', coords: [-3.289156536267366, 102.89182526572858], quota: 2 },
  { name: 'Bekasi', coords: [-6.262078436035513, 107.02332703743355], quota: 5 },
  { name: 'Kalsel', coords: [-3.3004249665614664, 114.60871494722274], quota: 8 },
  { name: 'Solo', coords: [-7.580974537061794, 110.81653673373052], quota: 10 },
  { name: 'Sukabumi', coords: [-6.919547069141892, 106.95346943743354], quota: 2 },
  { name: 'Jateng', coords: [-7.002826892422488, 110.44565342023833], quota: 0 },
  { name: 'Tasikmalaya', coords: [-7.305366335586762, 108.20419775092574], quota: 5 },
  { name: 'Cirebon', coords: [-6.741510326133331, 108.52348796441797], quota: 0 },
  { name: 'Metro', coords: [-5.0450349889999275, 105.30302543245763], quota: 0 },
  { name: 'Jambi', coords: [-1.611378044220898, 103.6248098220898], quota: 0 },
  { name: 'Sulsel', coords: [-5.180139212278106, 119.42304648160867], quota: 0 },
  { name: 'Yogyakarta', coords: [-7.860861761854614, 110.37380511044911], quota: 6 },
  { name: 'Jatim', coords: [-7.323133548777561, 112.72680572394133], quota: 0 }
];

export const BEASISWA_ADZKIA_LOCATIONS: MapLocation[] = [
  { name: 'Tangerang Selatan', coords: [-6.316845491562443, 106.72616836676299], quota: 0 }
];

interface ProgramMapProps {
  locations?: MapLocation[];
  height?: string;
  isMini?: boolean;
  activeLocationIndex?: number | null;
  onActiveLocationChange?: (index: number | null) => void;
  programId?: string;
}

export default function ProgramMap({
  locations,
  height = '400px',
  isMini = false,
  activeLocationIndex = null,
  onActiveLocationChange,
  programId = 'beasiswa-pelajar'
}: ProgramMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const boundsRef = useRef<any[]>([]);

  const defaultLocations = 
    programId === 'beasiswa-mahasiswa' 
      ? BEASISWA_MAHASISWA_LOCATIONS 
      : (programId === 'beasiswa-adzkia-islamic-school' || programId === 'beasiswa-adzkia')
        ? BEASISWA_ADZKIA_LOCATIONS
        : BEASISWA_PELAJAR_LOCATIONS;
  const actualLocations = locations || defaultLocations;

  useEffect(() => {
    const L = (window as any).L;
    if (!L || !containerRef.current) return;

    // Clean up any existing map instance on this ref
    if (mapInstanceRef.current) {
      try {
        mapInstanceRef.current.remove();
      } catch (err) {
        console.error('Error removing map instance:', err);
      }
      mapInstanceRef.current = null;
    }

    // Initialize the map on our DOM element
    const map = L.map(containerRef.current, {
      zoomControl: !isMini,
      attributionControl: !isMini,
      dragging: !isMini || !L.Browser.mobile,
      touchZoom: !isMini,
      scrollWheelZoom: false
    });
    mapInstanceRef.current = map;

    // Use high-quality CartoDB Voyager tile layers (modern, clean, colorful, similar to Google Maps)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(map);

    // Google Maps teardrop marker pin design in brand navy (#10377E) and gold (#FDB72B)
    const customIcon = L.divIcon({
      html: `
        <div class="relative flex flex-col items-center justify-end" style="width: 30px; height: 42px;">
          <!-- Dynamic pulse effect underneath -->
          <div class="absolute bottom-1 w-3 h-3 bg-[#10377E]/20 rounded-full animate-ping"></div>
          <!-- Drop shadow underneath the pin -->
          <div class="absolute bottom-0 w-4 h-1 bg-black/25 rounded-full blur-[1px]"></div>
          <!-- Teardrop pin SVG -->
          <svg class="relative drop-shadow-md transition-all duration-200 hover:-translate-y-0.5" width="30" height="38" viewBox="0 0 24 30" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 0C5.37 0 0 5.37 0 12C0 21 12 30 12 30C12 30 24 21 24 12C24 5.37 18.63 0 12 0Z" fill="#10377E"/>
            <path d="M12 0C5.37 0 0 5.37 0 12C0 21 12 30 12 30C12 30 24 21 24 12C24 5.37 18.63 0 12 0Z" stroke="#FDB72B" stroke-width="1.5" stroke-linejoin="round"/>
            <!-- Inner accent/dot -->
            <circle cx="12" cy="11" r="4.5" fill="#FDB72B"/>
            <circle cx="12" cy="11" r="2" fill="#10377E"/>
          </svg>
        </div>
      `,
      className: 'custom-map-pin',
      iconSize: [30, 42],
      iconAnchor: [15, 42],
      popupAnchor: [0, -42]
    });

    // Configure Leaflet.markercluster with high quality custom styling
    let markersGroup: any = null;
    if (typeof L.markerClusterGroup === 'function') {
      markersGroup = L.markerClusterGroup({
        maxClusterRadius: isMini ? 40 : 35,
        showCoverageOnHover: false,
        spiderfyOnMaxZoom: true,
        iconCreateFunction: (cluster: any) => {
          const childCount = cluster.getChildCount();
          return L.divIcon({
            html: `
              <div class="relative flex items-center justify-center w-9 h-9">
                <div class="absolute inset-0 bg-[#10377E]/25 rounded-full animate-pulse"></div>
                <div class="absolute inset-1 bg-gradient-to-br from-[#10377E] to-blue-900 border-2 border-[#FDB72B] rounded-full flex items-center justify-center text-white text-xs font-black shadow-md">
                  ${childCount}
                </div>
              </div>
            `,
            className: 'custom-cluster-icon',
            iconSize: [36, 36],
            iconAnchor: [18, 18]
          });
        }
      });
      map.addLayer(markersGroup);
    }

    // Add markers and build fit bounds array
    const bounds: any[] = [];
    const markers: any[] = [];

    actualLocations.forEach((loc, index) => {
      if (loc.coords && loc.coords.length === 2) {
        bounds.push(loc.coords);
        const marker = L.marker(loc.coords, { icon: customIcon });

        // Custom high-contrast brand matching popup content
        const popupContent = `
          <div class="p-2.5 font-sans" style="min-width: 170px;">
            <div class="flex items-center space-x-2 mb-1.5 border-b border-slate-100 pb-1.5">
              <span class="inline-block w-2.5 h-2.5 rounded-full bg-[#10377E] animate-pulse"></span>
              <span class="font-extrabold text-sm text-[#10377E]">${index + 1}. ${loc.name}</span>
            </div>
            <div class="text-[11px] text-gray-600 font-semibold space-y-1">
              <p class="flex justify-between">
                <span>Kuota:</span> 
                <span class="text-[#10377E] font-black bg-[#FDB72B]/10 px-1.5 py-0.5 rounded">
                  ${(programId === 'beasiswa-mahasiswa' || programId === 'beasiswa-adzkia-islamic-school' || programId === 'beasiswa-adzkia') && loc.quota === 0 ? 'Menunggu Data' : (loc.quota > 0 ? `${loc.quota} Peserta` : 'Penuh')}
                </span>
              </p>
              <p class="text-[10px] text-slate-400 font-medium">Jalur: ${
                programId === 'beasiswa-mahasiswa' 
                  ? 'Beasiswa Mahasiswa' 
                  : (programId === 'beasiswa-adzkia-islamic-school' || programId === 'beasiswa-adzkia')
                    ? 'Beasiswa Adzkia'
                    : 'Beasiswa Pelajar'
              }</p>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent, {
          closeButton: false,
          offset: L.point(0, -10)
        });

        // Hover triggers popup on desktop to match user behavior
        if (!isMini) {
          marker.on('mouseover', function () {
            marker.openPopup();
          });
        }

        // Add interaction to sync clicked pin back to parent state
        marker.on('click', () => {
          if (onActiveLocationChange) {
            onActiveLocationChange(index);
          }
        });

        // Add to cluster group or directly to the map fallback
        if (markersGroup) {
          markersGroup.addLayer(marker);
        } else {
          marker.addTo(map);
        }

        markers.push(marker);
      }
    });

    markersRef.current = markers;
    boundsRef.current = bounds;

    // Auto fit map bounds with padding so that all markers are visible
    if (bounds.length > 0) {
      map.fitBounds(bounds, {
        padding: isMini ? [15, 15] : [40, 40],
        maxZoom: isMini ? 6 : 10
      });
    }

    // Force size re-calculation to prevent gray tile box issues
    setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [actualLocations, isMini, programId]);

  // Listen to activeLocationIndex and perform smooth flight & popup opening
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (activeLocationIndex !== null && activeLocationIndex !== undefined && activeLocationIndex >= 0) {
      const marker = markersRef.current[activeLocationIndex];
      const loc = actualLocations[activeLocationIndex];
      if (marker && loc && loc.coords) {
        map.flyTo(loc.coords, 14, {
          animate: true,
          duration: 1.2
        });

        // Small delay to let the flyTo begin before opening the popup
        setTimeout(() => {
          marker.openPopup();
        }, 350);
      }
    } else {
      if (boundsRef.current.length > 0) {
        map.fitBounds(boundsRef.current, {
          padding: isMini ? [15, 15] : [40, 40],
          maxZoom: isMini ? 6 : 10
        });
      }
    }
  }, [activeLocationIndex, actualLocations, isMini]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-slate-200 shadow-xs" style={{ height }}>
      {/* Self-contained styling for the Zoom control, popup and map interface */}
      <style>{`
        .leaflet-bar {
          border: none !important;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04) !important;
          border-radius: 12px !important;
          overflow: hidden !important;
        }
        .leaflet-bar a {
          background-color: #ffffff !important;
          color: #10377E !important;
          border-bottom: 1px solid #f1f5f9 !important;
          width: 32px !important;
          height: 32px !important;
          line-height: 32px !important;
          font-size: 15px !important;
          font-weight: 800 !important;
          transition: all 0.2s ease !important;
        }
        .leaflet-bar a:hover {
          background-color: #f8fafc !important;
          color: #10377E !important;
          transform: scale(1.05);
        }
        .leaflet-bar a:first-child {
          border-top-left-radius: 12px !important;
          border-top-right-radius: 12px !important;
        }
        .leaflet-bar a:last-child {
          border-bottom-left-radius: 12px !important;
          border-bottom-right-radius: 12px !important;
          border-bottom: none !important;
          border-bottom-left-radius: 12px !important;
          border-bottom-right-radius: 12px !important;
        }
        .leaflet-popup-content-wrapper {
          border-radius: 12px !important;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05) !important;
          border: 1px solid #e2e8f0 !important;
          padding: 0px !important;
        }
        .leaflet-popup-content {
          margin: 0px !important;
        }
      `}</style>

      {/* Floating reset view button */}
      {activeLocationIndex !== null && !isMini && (
        <button
          onClick={() => onActiveLocationChange && onActiveLocationChange(null)}
          className="absolute top-4 right-4 bg-white/95 backdrop-blur-md text-[#10377E] px-3.5 py-2 rounded-xl text-xs font-black shadow-md border border-slate-100 hover:bg-slate-50 active:scale-95 transition-all z-[1000] flex items-center space-x-1.5 cursor-pointer"
        >
          <MapPin className="h-3.5 w-3.5 text-[#FDB72B]" />
          <span>Lihat Semua Lokasi</span>
        </button>
      )}

      <div ref={containerRef} className="w-full h-full" style={{ background: '#f8fafc' }} />
      {isMini && (
        <div className="absolute bottom-2 right-2 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded text-[9px] font-bold text-[#10377E] border border-slate-100 shadow-sm pointer-events-none uppercase tracking-wider z-[1000]">
          Peta Lokasi Beasiswa
        </div>
      )}
    </div>
  );
}
