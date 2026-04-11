import { Button } from "@/components/ui/button";
import { Loader2, Zap, Wrench, Plug, AlertTriangle, ChevronDown, ChevronUp, X } from "lucide-react";
import ElectricianCard from "./ElectricianCard";
import { Electrician } from "@/lib/electricianData";

export type RequestState = "idle" | "searching" | "matched" | "enroute" | "arrived";

const SERVICES = [
  { key: "wiring", label: "Wiring", icon: Zap, desc: "Installation & rewiring" },
  { key: "repair", label: "Fault Repair", icon: Wrench, desc: "Diagnose & fix" },
  { key: "appliance", label: "Appliance", icon: Plug, desc: "Install & connect" },
  { key: "emergency", label: "Emergency", icon: AlertTriangle, desc: "Urgent response" },
];

interface Props {
  state: RequestState;
  selectedService: string;
  setSelectedService: (s: string) => void;
  onRequest: () => void;
  onCancel: () => void;
  onDone: () => void;
  matchedElectrician: Electrician | null;
  eta?: number;
  priceRange?: { low: number; high: number };
}

const ServiceBottomSheet = ({
  state,
  selectedService,
  setSelectedService,
  onRequest,
  onCancel,
  onDone,
  matchedElectrician,
  eta,
  priceRange,
}: Props) => {
  const isExpanded = state !== "idle";

  return (
    <div className="absolute bottom-0 left-0 right-0 z-[1000] pointer-events-none">
      <div
        className={`
          pointer-events-auto mx-auto w-full max-w-lg
          bg-card/95 backdrop-blur-xl border border-border border-b-0
          rounded-t-2xl shadow-2xl
          transition-all duration-500 ease-out
        `}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        <div className="px-4 pb-5 space-y-4">
          {/* IDLE */}
          {state === "idle" && (
            <>
              <h3 className="font-display font-semibold text-foreground text-base">
                What do you need?
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {SERVICES.map((s) => {
                  const Icon = s.icon;
                  const active = selectedService === s.key;
                  return (
                    <button
                      key={s.key}
                      onClick={() => setSelectedService(s.key)}
                      className={`
                        flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all
                        ${active
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border bg-secondary/40 text-muted-foreground hover:border-primary/40"
                        }
                      `}
                    >
                      <Icon className={`h-5 w-5 shrink-0 ${active ? "text-primary" : ""}`} />
                      <div>
                        <div className="text-sm font-medium">{s.label}</div>
                        <div className="text-[0.65rem] opacity-70">{s.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
              <Button
                variant="hero"
                className="w-full"
                size="lg"
                disabled={!selectedService}
                onClick={onRequest}
              >
                <Zap className="h-4 w-4 mr-2" />
                Request Electrician
              </Button>
            </>
          )}

          {/* SEARCHING */}
          {state === "searching" && (
            <div className="flex flex-col items-center py-6 gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-foreground font-medium">Searching for electrician…</p>
              <p className="text-xs text-muted-foreground">Finding the nearest available technician</p>
              <Button variant="ghost" size="sm" onClick={onCancel} className="mt-2">
                Cancel
              </Button>
            </div>
          )}

          {/* MATCHED */}
          {state === "matched" && matchedElectrician && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-primary">⚡ Electrician Assigned</p>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onCancel}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <ElectricianCard electrician={matchedElectrician} eta={eta} priceRange={priceRange} />
              <p className="text-xs text-muted-foreground text-center">Electrician is preparing to head your way</p>
            </div>
          )}

          {/* EN ROUTE */}
          {state === "enroute" && matchedElectrician && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-primary animate-pulse">🚗 En Route</p>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onCancel}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <ElectricianCard electrician={matchedElectrician} eta={eta} priceRange={priceRange} />
              <div className="w-full bg-secondary rounded-full h-1.5">
                <div className="bg-primary h-1.5 rounded-full animate-pulse" style={{ width: "60%" }} />
              </div>
            </div>
          )}

          {/* ARRIVED */}
          {state === "arrived" && matchedElectrician && (
            <div className="space-y-3">
              <div className="flex flex-col items-center py-2 gap-2">
                <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                  <Zap className="h-6 w-6 text-green-500" />
                </div>
                <p className="text-foreground font-semibold">Electrician Has Arrived!</p>
              </div>
              <ElectricianCard electrician={matchedElectrician} priceRange={priceRange} />
              <Button variant="hero" className="w-full" onClick={onDone}>
                Rate & Done
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServiceBottomSheet;
