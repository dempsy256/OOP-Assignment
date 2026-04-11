export interface Electrician {
  id: string;
  name: string;
  rating: number;
  experience: number; // years
  certified: boolean;
  status: "available" | "busy";
  lat: number;
  lng: number;
  speciality: string;
}

const KAMPALA_CENTER = { lat: 0.3136, lng: 32.5811 };

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

const NAMES = [
  "Moses Kato", "Sarah Nakamya", "David Ssempala", "Grace Namutebi",
  "Joseph Okello", "Esther Auma", "Peter Mugisha", "Faith Namubiru",
  "James Ochieng", "Agnes Nankya", "Robert Bwire", "Irene Atuhaire",
];

const SPECIALITIES = [
  "Residential Wiring", "Solar Installation", "Industrial Wiring",
  "Fault Diagnosis", "Appliance Repair", "Emergency Response",
];

export function generateElectricians(count = 10): Electrician[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `elec-${i}`,
    name: NAMES[i % NAMES.length],
    rating: +(rand(3.5, 5.0)).toFixed(1),
    experience: Math.floor(rand(2, 15)),
    certified: Math.random() > 0.3,
    status: Math.random() > 0.25 ? "available" as const : "busy" as const,
    lat: KAMPALA_CENTER.lat + rand(-0.03, 0.03),
    lng: KAMPALA_CENTER.lng + rand(-0.03, 0.03),
    speciality: SPECIALITIES[Math.floor(Math.random() * SPECIALITIES.length)],
  }));
}

export function getInitials(name: string): string {
  return name.split(" ").map(w => w[0]).join("").toUpperCase();
}
