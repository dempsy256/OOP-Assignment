import { useEffect, useRef, useState, useCallback } from "react";
import { darkMapStyles } from "@/lib/mapStyles";
import { useTheme } from "next-themes";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Navigation, Loader2 } from "lucide-react";

interface LocationPickerProps {
  position: [number, number];
  setPosition: (p: [number, number]) => void;
}

const LocationPicker = ({ position, setPosition }: LocationPickerProps) => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const geocoderRef = useRef<google.maps.Geocoder | null>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ lat: number; lng: number; display: string }[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [address, setAddress] = useState("");
  const { resolvedTheme } = useTheme();

  // Handle theme changes dynamically
  useEffect(() => {
    if (googleMapRef.current) {
      googleMapRef.current.setOptions({ styles: resolvedTheme === "dark" ? darkMapStyles : [] });
    }
  }, [resolvedTheme]);

  const reverseGeocode = useCallback(async (lat: number, lng: number) => {
    if (!geocoderRef.current) geocoderRef.current = new google.maps.Geocoder();
    try {
      const res = await geocoderRef.current.geocode({ location: { lat, lng } });
      if (res.results?.[0]) {
        setAddress(res.results[0].formatted_address);
      }
    } catch {
      setAddress("");
    }
  }, []);

  const flyTo = useCallback(
    (lat: number, lng: number) => {
      const map = googleMapRef.current;
      const marker = markerRef.current;
      if (!map || !marker) return;
      map.panTo({ lat, lng });
      map.setZoom(16);
      marker.setPosition({ lat, lng });
      setPosition([lat, lng]);
      reverseGeocode(lat, lng);
    },
    [setPosition, reverseGeocode]
  );

  // Init map
  useEffect(() => {
    if (!mapRef.current || googleMapRef.current) return;

    const map = new google.maps.Map(mapRef.current, {
      center: { lat: position[0], lng: position[1] },
      zoom: 13,
      disableDefaultUI: true,
      zoomControl: true,
      zoomControlOptions: { position: google.maps.ControlPosition.RIGHT_BOTTOM },
      styles: resolvedTheme === "dark" ? darkMapStyles : [],
    });

    const marker = new google.maps.Marker({
      map,
      position: { lat: position[0], lng: position[1] },
      draggable: true,
      animation: google.maps.Animation.DROP,
    });

    marker.addListener("dragend", () => {
      const pos = marker.getPosition();
      if (pos) {
        setPosition([pos.lat(), pos.lng()]);
        reverseGeocode(pos.lat(), pos.lng());
      }
    });

    map.addListener("click", (e: google.maps.MapMouseEvent) => {
      if (e.latLng) {
        const lat = e.latLng.lat();
        const lng = e.latLng.lng();
        marker.setPosition({ lat, lng });
        marker.setAnimation(google.maps.Animation.DROP);
        setPosition([lat, lng]);
        reverseGeocode(lat, lng);
      }
    });

    googleMapRef.current = map;
    markerRef.current = marker;
    geocoderRef.current = new google.maps.Geocoder();

    reverseGeocode(position[0], position[1]);

    return () => {
      googleMapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Autocomplete search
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
                      if (gStatus === "OK" && res?.[0]) {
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

  const handleSearch = () => {
    if (results.length > 0) {
      flyTo(results[0].lat, results[0].lng);
      setResults([]);
      setQuery("");
    }
  };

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
    <div className="space-y-2">
      {/* Search bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Input
            placeholder="Search a place or landmark..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="bg-secondary border-border pr-9 text-sm"
          />
          {searching ? (
            <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
          ) : (
            <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          )}
        </div>
        <Button
          type="button"
          size="icon"
          variant="outline"
          onClick={handleLocate}
          disabled={locating}
          title="Use my current location"
          className="shrink-0"
        >
          {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Navigation className="h-4 w-4" />}
        </Button>
      </div>

      {/* Search results */}
      {results.length > 0 && (
        <div className="bg-secondary border border-border rounded-lg max-h-32 overflow-y-auto divide-y divide-border">
          {results.map((r, i) => (
            <button
              key={i}
              type="button"
              className="w-full text-left px-3 py-2 text-xs text-foreground hover:bg-muted transition-colors"
              onClick={() => { flyTo(r.lat, r.lng); setResults([]); setQuery(""); }}
            >
              {r.display}
            </button>
          ))}
        </div>
      )}

      {/* Map */}
      <div className="h-64 rounded-lg overflow-hidden border border-border">
        <div ref={mapRef} className="h-full w-full" />
      </div>

      {/* Address + coords */}
      {address && (
        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
          📍 {address}
        </p>
      )}
      <p className="text-[0.6875rem] text-muted-foreground/70">
        {position[0].toFixed(5)}, {position[1].toFixed(5)}
      </p>
    </div>
  );
};

export default LocationPicker;
