import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, MapPin, ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";
import LocationPicker from "@/components/LocationPicker";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface BookingData {
  name: string;
  phone: string;
  email: string;
  service: string;
  date: string;
  details: string;
  lat: number;
  lng: number;
}

const KAMPALA: [number, number] = [0.3476, 32.5825];

const BookingModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [data, setData] = useState<BookingData>({
    name: "",
    phone: "",
    email: "",
    service: "",
    date: "",
    details: "",
    lat: KAMPALA[0],
    lng: KAMPALA[1],
  });

  const update = (field: keyof BookingData, value: string | number) =>
    setData((d) => ({ ...d, [field]: value }));

  const setPosition = useCallback((p: [number, number]) => {
    setData((d) => ({ ...d, lat: p[0], lng: p[1] }));
  }, []);

  const handleSubmit = async () => {
    // Basic validation
    if (!data.name.trim() || !data.phone.trim()) {
      toast.error("Please provide both name and phone number.");
      setStep(1);
      return;
    }
    if (!data.service) {
      toast.error("Please select a service.");
      setStep(2);
      return;
    }
    if (!data.date) {
      toast.error("Please select a preferred date.");
      setStep(2);
      return;
    }

    const { error } = await supabase.from("orders").insert({
      name: data.name,
      phone: data.phone,
      email: data.email || null, // Convert empty string to null to avoid Postgres errors
      service: data.service,
      date: data.date,
      details: data.details || null,
      lat: data.lat,
      lng: data.lng,
    });
    
    if (error) {
      toast.error("Failed to submit booking. Check your connection or form details.");
      console.error("Supabase insert error:", error);
      return;
    }
    setSubmitted(true);
  };

  useEffect(() => {
    if (!open) {
      setStep(1);
      setSubmitted(false);
      setData({ name: "", phone: "", email: "", service: "", date: "", details: "", lat: KAMPALA[0], lng: KAMPALA[1] });
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="font-display text-xl font-bold text-foreground">
            {submitted ? "Booking Confirmed!" : `Book a Service — Step ${step}/3`}
          </h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <CheckCircle2 className="h-16 w-16 text-primary mx-auto" />
            <p className="text-foreground font-semibold text-lg">Thank you, {data.name}!</p>
            <p className="text-muted-foreground text-sm">
              We've received your booking request. A technician will contact you on{" "}
              <span className="text-primary">{data.phone}</span> shortly.
            </p>
            <Button variant="hero" onClick={onClose}>
              Close
            </Button>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            {step === 1 && (
              <>
                <div className="space-y-2">
                  <Label className="text-foreground">Full Name</Label>
                  <Input
                    placeholder="e.g. John Mukasa"
                    value={data.name}
                    onChange={(e) => update("name", e.target.value)}
                    className="bg-secondary border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Phone Number</Label>
                  <Input
                    placeholder="+256 700 000 000"
                    value={data.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    className="bg-secondary border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Email (optional)</Label>
                  <Input
                    placeholder="you@example.com"
                    value={data.email}
                    onChange={(e) => update("email", e.target.value)}
                    className="bg-secondary border-border"
                  />
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="space-y-2">
                  <Label className="text-foreground">Service Needed</Label>
                  <Select value={data.service} onValueChange={(v) => update("service", v)}>
                    <SelectTrigger className="bg-secondary border-border">
                      <SelectValue placeholder="Choose a service" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="home-appliance">Home Appliance Installation</SelectItem>
                      <SelectItem value="solar">Solar System Installation</SelectItem>
                      <SelectItem value="commercial">Commercial / Office Electrical</SelectItem>
                      <SelectItem value="emergency">Emergency Repair</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Preferred Date</Label>
                  <Input
                    type="date"
                    value={data.date}
                    onChange={(e) => update("date", e.target.value)}
                    className="bg-secondary border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Additional Details</Label>
                  <Textarea
                    placeholder="Describe the issue or what you need..."
                    value={data.details}
                    onChange={(e) => update("details", e.target.value)}
                    className="bg-secondary border-border"
                    rows={3}
                  />
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className="space-y-1">
                  <Label className="text-foreground flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    Pin Your Location
                  </Label>
                  <p className="text-muted-foreground text-xs">
                    Search, use GPS, or tap the map to set your exact location.
                  </p>
                </div>
                <LocationPicker position={[data.lat, data.lng]} setPosition={setPosition} />
              </>
            )}

            <div className="flex justify-between pt-2">
              {step > 1 ? (
                <Button variant="outline" onClick={() => setStep(step - 1)}>
                  <ArrowLeft className="h-4 w-4 mr-1" /> Back
                </Button>
              ) : (
                <div />
              )}
              {step < 3 ? (
                <Button variant="hero" onClick={() => setStep(step + 1)}>
                  Next <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              ) : (
                <Button variant="hero" onClick={handleSubmit}>
                  Submit Booking
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingModal;
