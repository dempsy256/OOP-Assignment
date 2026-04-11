import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";

const SERVICE_OPTIONS = [
  { value: "all", label: "All Services" },
  { value: "home-appliance", label: "Home Appliance" },
  { value: "solar", label: "Solar System" },
  { value: "commercial", label: "Commercial / Office" },
  { value: "emergency", label: "Emergency Repair" },
  { value: "other", label: "Other" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "Pending", label: "Pending" },
  { value: "Scheduled", label: "Scheduled" },
];

interface JobMapFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  service: string;
  onServiceChange: (val: string) => void;
  status: string;
  onStatusChange: (val: string) => void;
  resultCount: number;
}

const JobMapFilters = ({
  search,
  onSearchChange,
  service,
  onServiceChange,
  status,
  onStatusChange,
  resultCount,
}: JobMapFiltersProps) => (
  <div className="flex flex-col sm:flex-row gap-3 mb-4">
    <div className="relative flex-1">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        placeholder="Search by name or phone…"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="pl-9"
      />
    </div>
    <Select value={service} onValueChange={onServiceChange}>
      <SelectTrigger className="w-full sm:w-[180px]">
        <SelectValue placeholder="Service" />
      </SelectTrigger>
      <SelectContent>
        {SERVICE_OPTIONS.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
    <Select value={status} onValueChange={onStatusChange}>
      <SelectTrigger className="w-full sm:w-[160px]">
        <SelectValue placeholder="Status" />
      </SelectTrigger>
      <SelectContent>
        {STATUS_OPTIONS.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
    <span className="hidden sm:flex items-center text-xs text-muted-foreground whitespace-nowrap">
      {resultCount} job{resultCount !== 1 ? "s" : ""}
    </span>
  </div>
);

export default JobMapFilters;
