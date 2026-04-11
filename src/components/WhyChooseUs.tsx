import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import teamPhoto from "@/assets/team-photo.jpg";

const points = [
  "Licensed & certified electricians with 8+ years experience",
  "24/7 emergency response across Greater Kampala",
  "Transparent pricing — no hidden fees, ever",
  "Full warranty on all installations & repairs",
  "Eco-friendly solar & energy-saving solutions",
  "Over 1,200 satisfied residential & commercial clients",
];

const WhyChooseUs = () => {
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <section id="why-us" className="section-padding bg-surface">
      <div className="container mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative rounded-2xl overflow-hidden bg-background/50">
            <img
              src={teamPhoto}
              alt="VoltEdge professional team"
              className={`w-full h-[500px] object-cover rounded-2xl transition-all duration-1000 ${
                imgLoaded ? "blur-0 opacity-100 scale-100" : "blur-xl opacity-0 scale-105"
              }`}
              onLoad={() => setImgLoaded(true)}
            />
          <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent rounded-2xl" />
        </div>

        <div>
          <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-2">
            Why VoltEdge
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-8">
            Powering Uganda With Excellence
          </h2>

          <div className="space-y-5">
            {points.map((p) => (
              <div key={p} className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <p className="text-foreground/80 text-sm">{p}</p>
              </div>
            ))}
          </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
