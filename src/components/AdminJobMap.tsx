import { useEffect, useRef } from "react";
import { Order, getServiceLabel } from "@/lib/orders";
import { darkMapStyles } from "@/lib/mapStyles";
import { useTheme } from "next-themes";

interface AdminJobMapProps {
  activeOrders: Order[];
}

const AdminJobMap = ({ activeOrders }: AdminJobMapProps) => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const { resolvedTheme } = useTheme();

  // Handle theme changes dynamically
  useEffect(() => {
    if (googleMapRef.current) {
      googleMapRef.current.setOptions({ styles: resolvedTheme === "dark" ? darkMapStyles : [] });
    }
  }, [resolvedTheme]);

  // Init map
  useEffect(() => {
    if (!mapRef.current || googleMapRef.current) return;

    const center = activeOrders.length > 0
      ? { lat: activeOrders[0].lat, lng: activeOrders[0].lng }
      : { lat: 0.3476, lng: 32.5825 };

    const map = new google.maps.Map(mapRef.current, {
      center,
      zoom: activeOrders.length > 0 ? 12 : 11,
      styles: resolvedTheme === "dark" ? darkMapStyles : [],
    });

    googleMapRef.current = map;
    infoWindowRef.current = new google.maps.InfoWindow();

    return () => {
      googleMapRef.current = null;
      infoWindowRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update markers
  useEffect(() => {
    const map = googleMapRef.current;
    if (!map) return;

    // Clear old markers
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    if (activeOrders.length === 0) {
      map.setCenter({ lat: 0.3476, lng: 32.5825 });
      map.setZoom(11);
      return;
    }

    const bounds = new google.maps.LatLngBounds();

    activeOrders.forEach((order) => {
      const pos = { lat: order.lat, lng: order.lng };
      bounds.extend(pos);

      const marker = new google.maps.Marker({
        map,
        position: pos,
        title: order.name,
      });

      marker.addListener("click", () => {
        const detailsHtml = order.details
          ? `<p style="color:#999;font-size:0.75rem;margin:4px 0 0;">${order.details}</p>`
          : "";

        const statusColor = order.status === "Pending" ? "#f3f4f6" : "hsl(43,80%,45%)";
        const statusTextColor = order.status === "Pending" ? "#333" : "#fff";

        infoWindowRef.current?.setContent(`
          <div style="display:grid;gap:0.375rem;min-width:13rem;padding:0.5rem;">
            <p style="font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:0.9375rem;margin:0;">
              ${order.name}
            </p>
            <hr style="border:none;height:2px;background:linear-gradient(90deg,hsl(43,80%,45%),hsl(43,90%,55%));opacity:0.6;margin:0;">
            <p style="color:#999;font-size:0.8125rem;margin:0;">${order.phone}</p>
            <p style="color:#999;font-size:0.8125rem;margin:0;">${getServiceLabel(order.service)}</p>
            ${detailsHtml}
            <span style="display:inline-block;width:max-content;padding:2px 10px;border-radius:9999px;font-size:0.6875rem;font-weight:600;background:${statusColor};color:${statusTextColor};">
              ${order.status}
            </span>
          </div>
        `);
        infoWindowRef.current?.open(map, marker);
      });

      markersRef.current.push(marker);
    });

    if (activeOrders.length === 1) {
      map.setCenter({ lat: activeOrders[0].lat, lng: activeOrders[0].lng });
      map.setZoom(13);
    } else {
      map.fitBounds(bounds, { top: 32, right: 32, bottom: 32, left: 32 });
    }
  }, [activeOrders]);

  return (
    <div ref={mapRef} className="h-full w-full" aria-label="Active jobs map" />
  );
};

export default AdminJobMap;
