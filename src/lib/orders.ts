export interface Order {
  id: string;
  name: string;
  phone: string;
  email: string;
  service: string;
  date: string;
  details: string;
  lat: number;
  lng: number;
  status: "Pending" | "Scheduled" | "Completed";
  created_at: string;
  completed_at: string | null;
}

const SERVICE_LABELS: Record<string, string> = {
  "home-appliance": "Home Appliance Installation",
  solar: "Solar System Installation",
  commercial: "Commercial / Office Electrical",
  emergency: "Emergency Repair",
  other: "Other",
};

export function getServiceLabel(key: string) {
  return SERVICE_LABELS[key] || key;
}
