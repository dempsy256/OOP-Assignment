import { useEffect, useRef, useCallback, useState } from "react";
import { darkMapStyles } from "@/lib/mapStyles";
import { useTheme } from "next-themes";
import { Electrician } from "@/lib/electricianData";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Navigation, Loader2 } from "lucide-react";

const KAMPALA: [number, number] = [0.3136, 32.5811];

function makeCircleIcon(status: "available" | "busy" | "selected"): google.maps.Symbol {
  const colors = {
    available: { fill: "#22c55e", stroke: "#15803d", scale: 10 },
    busy: { fill: "#808080", stroke: "#666666", scale: 7 },
    selected: { fill: "#c9952a", stroke: "#a67c20", scale: 12 },
  };
  const c = colors[status];
  return {
    path: google.maps.SymbolPath.CIRCLE,
    fillColor: c.fill,
    fillOpacity: 1,
    strokeColor: c.stroke,
    strokeWeight: 2,
    scale: c.scale,
    labelOrigin: new google.maps.Point(0, 0),
  };
}

// Custom overlay for the pulsing user dot
class UserDotOverlay extends google.maps.OverlayView {
  private pos: google.maps.LatLng;
  private div: HTMLDivElement | null = null;

  constructor(pos: google.maps.LatLng, map: google.maps.Map) {
    super();
    this.pos = pos;
    (this as any).setMap(map);
  }

  onAdd() {
    this.div = document.createElement("div");
    this.div.className = "user-pulse-dot";
    this.div.style.position = "absolute";
    (this as any).getPanes()?.overlayMouseTarget.appendChild(this.div);
  }

  draw() {
    if (!this.div) return;
    const proj = (this as any).getProjection();
    const point = proj.fromLatLngToDivPixel(this.pos);
    if (point) {
      this.div.style.left = `${point.x - 10}px`;
      this.div.style.top = `${point.y - 10}px`;
    }
  }

  onRemove() {
    this.div?.parentNode?.removeChild(this.div);
    this.div = null;
  }

  setPosition(pos: google.maps.LatLng) {
    this.pos = pos;
    this.draw();
  }
}

interface Props {
  electricians: Electrician[];
  selectedId: string | null;
  userPos: [number, number];
  setUserPos: (p: [number, number]) => void;
  onSelectElectrician: (id: string) => void;
  routeLine?: [number, number][];
}

const ElectricianMap = ({ electricians, selectedId, userPos, setUserPos, onSelectElectrician, routeLine }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const userOverlayRef = useRef<UserDotOverlay | null>(null);
  const elecMarkersRef = useRef<Map<string, google.maps.Marker>>(new Map());
  const polylineRef = useRef<google.maps.Polyline | null>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ lat: number; lng: number; display: string }[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const { resolvedTheme } = useTheme();

  // Handle theme changes dynamically
  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.setOptions({ styles: resolvedTheme === "dark" ? darkMapStyles : [] });
    }
  }, [resolvedTheme]);

  // Init map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new google.maps.Map(containerRef.current, {
      center: { lat: userPos[0], lng: userPos[1] },
      zoom: 14,
      disableDefaultUI: true,
      zoomControl: true,
      zoomControlOptions: { position: google.maps.ControlPosition.RIGHT_BOTTOM },
      styles: resolvedTheme === "dark" ? darkMapStyles : [],
    });

    const overlay = new UserDotOverlay(
      new google.maps.LatLng(userPos[0], userPos[1]),
      map
    );

    mapRef.current = map;
    userOverlayRef.current = overlay;

    return () => {
      (overlay as any).setMap(null);
      mapRef.current = null;
      userOverlayRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update user marker position
  useEffect(() => {
    userOverlayRef.current?.setPosition(new google.maps.LatLng(userPos[0], userPos[1]));
  }, [userPos]);

  // Update electrician markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const existing = elecMarkersRef.current;

    electricians.forEach((e) => {
      const iconStatus = e.id === selectedId ? "selected" : e.status;
      if (existing.has(e.id)) {
        const m = existing.get(e.id)!;
        m.setPosition({ lat: e.lat, lng: e.lng });
        m.setIcon(makeCircleIcon(iconStatus));
        m.setLabel({ text: "⚡", fontSize: `${iconStatus === "selected" ? 16 : iconStatus === "available" ? 14 : 10}px` });
      } else {
        const m = new google.maps.Marker({
          map,
          position: { lat: e.lat, lng: e.lng },
          icon: makeCircleIcon(iconStatus),
          label: { text: "⚡", fontSize: `${iconStatus === "selected" ? 16 : iconStatus === "available" ? 14 : 10}px` },
          title: e.name,
        });
        m.addListener("click", () => onSelectElectrician(e.id));
        existing.set(e.id, m);
      }
    });

    // Remove old
    existing.forEach((m, id) => {
      if (!electricians.find((el) => el.id === id)) {
        m.setMap(null);
        existing.delete(id);
      }
    });
  }, [electricians, selectedId, onSelectElectrician]);

  // Route polyline
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }

    if (routeLine && routeLine.length >= 2) {
      polylineRef.current = new google.maps.Polyline({
        path: routeLine.map(([lat, lng]) => ({ lat, lng })),
        strokeColor: "#c9952a",
        strokeWeight: 3,
        strokeOpacity: 0.8,
        geodesic: true,
        map,
      });
    }
  }, [routeLine]);

  // Search with Google Places
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);

  useEffect(() => {
    if (!autocompleteService.current) {
      autocompleteService.current = new google.maps.places.AutocompleteService();
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.trim().length < 3) { setResults([]); return; }
    setSearching(true);
    debounceRef.current = setTimeout(() => {
      autocompleteService.current!.getPlacePredictions(
        { input: query.trim(), componentRestrictions: { country: "ug" } },
        (predictions, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
            const geocoder = new google.maps.Geocoder();
            Promise.all(
              predictions.slice(0, 5).map(
                (p) =>
                  new Promise<{ lat: number; lng: number; display: string }>((resolve) => {
                    geocoder.geocode({ placeId: p.place_id }, (res, gStatus) => {
                      if (gStatus === "OK" && res && res[0]) {
                        resolve({
                          lat: res[0].geometry.location.lat(),
                          lng: res[0].geometry.location.lng(),
                          display: p.description,
                        });
                      } else {
                        resolve({ lat: 0, lng: 0, display: p.description });
                      }
                    });
                  })
              )
            ).then((r) => {
              setResults(r.filter((x) => x.lat !== 0));
              setSearching(false);
            });
          } else {
            setResults([]);
            setSearching(false);
          }
        }
      );
    }, 350);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query]);

  const flyTo = useCallback((lat: number, lng: number) => {
    mapRef.current?.panTo({ lat, lng });
    mapRef.current?.setZoom(15);
    setUserPos([lat, lng]);
    userOverlayRef.current?.setPosition(new google.maps.LatLng(lat, lng));
  }, [setUserPos]);

  const handleLocate = () => {
    if (!("geolocation" in navigator)) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { flyTo(pos.coords.latitude, pos.coords.longitude); setLocating(false); },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />

      {/* Search bar */}
      <div className="absolute top-4 left-4 right-4 z-[1000] max-w-md">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input
              placeholder="Search location…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && results.length > 0) {
                  flyTo(results[0].lat, results[0].lng);
                  setResults([]); setQuery("");
                }
              }}
              className="bg-card/90 backdrop-blur-md border-border pr-9 text-sm shadow-lg"
            />
            {searching ? (
              <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
            ) : (
              <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            )}
          </div>
          <Button
            size="icon"
            variant="outline"
            onClick={handleLocate}
            disabled={locating}
            className="bg-card/90 backdrop-blur-md shadow-lg shrink-0"
          >
            {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Navigation className="h-4 w-4" />}
          </Button>
        </div>
        {results.length > 0 && (
          <div className="mt-1 bg-card/95 backdrop-blur-md border border-border rounded-lg max-h-40 overflow-y-auto divide-y divide-border shadow-lg">
            {results.map((r, i) => (
              <button
                key={i}
                className="w-full text-left px-3 py-2 text-xs text-foreground hover:bg-secondary transition-colors"
                onClick={() => { flyTo(r.lat, r.lng); setResults([]); setQuery(""); }}
              >
                {r.display}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ElectricianMap;
