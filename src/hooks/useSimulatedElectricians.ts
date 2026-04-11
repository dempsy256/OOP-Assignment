import { useState, useEffect, useRef, useCallback } from "react";
import { Electrician, generateElectricians } from "@/lib/electricianData";

export function useSimulatedElectricians() {
  const [electricians, setElectricians] = useState<Electrician[]>(() => generateElectricians(10));
  const animatingId = useRef<string | null>(null);
  const animTarget = useRef<{ lat: number; lng: number } | null>(null);

  // Random drift every 3s
  useEffect(() => {
    const id = setInterval(() => {
      setElectricians(prev =>
        prev.map(e => {
          if (e.id === animatingId.current) return e; // don't drift the one being animated
          return {
            ...e,
            lat: e.lat + (Math.random() - 0.5) * 0.001,
            lng: e.lng + (Math.random() - 0.5) * 0.001,
          };
        })
      );
    }, 3000);
    return () => clearInterval(id);
  }, []);

  /** Animate a specific electrician toward a target point */
  const animateToward = useCallback(
    (electricianId: string, targetLat: number, targetLng: number, onArrive: () => void) => {
      animatingId.current = electricianId;
      animTarget.current = { lat: targetLat, lng: targetLng };
      let step = 0;
      const totalSteps = 30; // ~15s at 500ms intervals
      const interval = setInterval(() => {
        step++;
        const t = step / totalSteps;
        setElectricians(prev =>
          prev.map(e => {
            if (e.id !== electricianId) return e;
            const startLat = step === 1 ? e.lat : e.lat;
            const startLng = step === 1 ? e.lng : e.lng;
            return {
              ...e,
              lat: e.lat + (targetLat - e.lat) * 0.12,
              lng: e.lng + (targetLng - e.lng) * 0.12,
            };
          })
        );
        if (t >= 1) {
          clearInterval(interval);
          animatingId.current = null;
          onArrive();
        }
      }, 500);
      return () => clearInterval(interval);
    },
    []
  );

  return { electricians, setElectricians, animateToward };
}
