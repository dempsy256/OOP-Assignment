import { useState } from "react";
import { Button } from "@/components/ui/button";
import heroImg from "@/assets/hero-electrician.jpg";

const HeroSection = ({ onBookNow }: { onBookNow: () => void }) => {
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      <div className="absolute inset-0 bg-background/50">
        <img 
          src={heroImg} 
          alt="Professional electrician at work" 
          className={`w-full h-full object-cover transition-all duration-1000 ${
            imgLoaded ? "blur-0 opacity-100 scale-100" : "blur-xl opacity-0 scale-105"
          }`}
          onLoad={() => setImgLoaded(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/40" />
      </div>

      <div className="relative container mx-auto px-4 pt-24">
        <div className="max-w-2xl space-y-6 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-medium">
            <span className="w-2 h-2 rounded-full gold-gradient inline-block" />
            Trusted Since 2015 — Kampala, Uganda
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-foreground">
            Trusted Electrician{" "}
            <span className="text-primary">Services</span> at Your Doorstep
          </h1>

          <p className="text-muted-foreground text-lg max-w-lg">
            From solar installations to full commercial wiring — our certified
            technicians deliver safe, reliable, and affordable electrical
            solutions across Uganda.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <Button variant="hero" size="lg" onClick={onBookNow}>
              Book Now
            </Button>

          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
