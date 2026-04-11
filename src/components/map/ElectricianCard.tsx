import { Electrician, getInitials } from "@/lib/electricianData";
import { Star, ShieldCheck } from "lucide-react";

interface Props {
  electrician: Electrician;
  eta?: number;
  priceRange?: { low: number; high: number };
}

const ElectricianCard = ({ electrician, eta, priceRange }: Props) => {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl bg-secondary/60 border border-border">
      {/* Avatar */}
      <div className="w-12 h-12 rounded-full gold-gradient flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">
        {getInitials(electrician.name)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-foreground text-sm truncate">{electrician.name}</span>
          {electrician.certified && (
            <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
          <span className="flex items-center gap-0.5">
            <Star className="h-3 w-3 fill-primary text-primary" />
            {electrician.rating}
          </span>
          <span>•</span>
          <span>{electrician.experience}yr exp</span>
          <span>•</span>
          <span className="text-primary/80">{electrician.speciality}</span>
        </div>

        {(eta !== undefined || priceRange) && (
          <div className="flex items-center gap-3 mt-2 text-xs">
            {eta !== undefined && (
              <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                ~{eta} min away
              </span>
            )}
            {priceRange && (
              <span className="text-muted-foreground">
                UGX {priceRange.low.toLocaleString()} – {priceRange.high.toLocaleString()}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ElectricianCard;
