

## Replace Leaflet with Google Maps

Migrate all three map components from Leaflet to the Google Maps JavaScript API using the provided API key (`AIzaSyCfyD1RygplfP2I9Jpykra-qeO1O27ateA`).

### Changes

**1. `index.html`** — Add Google Maps script
- Add `<script src="https://maps.googleapis.com/maps/api/js?key=AIzaSyCfyD1RygplfP2I9Jpykra-qeO1O27ateA&libraries=places&v=weekly" async defer></script>` to `<head>`

**2. `src/components/map/ElectricianMap.tsx`** — Full rewrite
- Replace Leaflet map with `new google.maps.Map()`
- User marker: custom overlay with pulsing blue dot CSS
- Electrician markers: `google.maps.marker.AdvancedMarkerElement` (or standard `Marker`) with ⚡ HTML icons (green/gray/gold)
- Route line: `google.maps.Polyline` with dashed stroke
- Search: Replace Nominatim with Google Places Autocomplete (`google.maps.places.AutocompleteService`)
- Locate button: same geolocation API, use `map.panTo()`

**3. `src/components/LocationPicker.tsx`** — Full rewrite
- Replace Leaflet map with Google Maps
- Draggable marker for pin placement + click-to-place
- Replace Nominatim search with Google Places Autocomplete
- Replace reverse geocoding with `google.maps.Geocoder`
- Keep same UI structure (search bar, locate button, address display)

**4. `src/components/AdminJobMap.tsx`** — Full rewrite
- Replace Leaflet map/markers with Google Maps equivalents
- Replace Leaflet popups with `google.maps.InfoWindow`
- Keep same popup HTML content and styling

**5. `src/index.css`** — Update animations
- Keep `.user-pulse-dot` animation (works as Google Maps overlay)
- Remove any Leaflet-specific CSS if present

**6. `package.json`** — Remove `leaflet` and `@types/leaflet` dependencies

**7. Type declarations** — Add `src/types/google-maps.d.ts` to declare `google.maps` globally so TypeScript doesn't complain

### Technical notes
- The API key is a publishable client-side key, safe to include in `index.html`
- Google Maps handles tile loading automatically (no tile layer config needed)
- Places library loaded via `&libraries=places` for autocomplete
- All three components follow the same pattern: `useRef` for container, `useEffect` to init map

