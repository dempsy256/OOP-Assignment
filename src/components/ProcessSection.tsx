import { CalendarCheck, MapPin, Wrench } from "lucide-react";

const steps = [
  {
    icon: CalendarCheck,
    step: "01",
    title: "Book Online",
    description: "Fill out our quick booking form and pick a convenient date.",
  },
  {
    icon: MapPin,
    step: "02",
    title: "We Locate You",
    description: "Pin your exact location on the map so our technician finds you fast.",
  },
  {
    icon: Wrench,
    step: "03",
    title: "Get It Done",
    description: "Our certified electrician arrives, completes the job, and you pay — simple.",
  },
];

const ProcessSection = () => (
  <section id="process" className="section-padding bg-background">
    <div className="container mx-auto">
      <div className="text-center mb-14">
        <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-2">
          How It Works
        </p>
        <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
          3 Simple Steps
        </h2>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {steps.map((s, i) => (
          <div key={s.step} className="text-center group">
            <div className="w-20 h-20 mx-auto rounded-2xl gold-gradient flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <s.icon className="h-9 w-9 text-primary-foreground" />
            </div>
            <span className="text-primary font-display font-bold text-sm">
              Step {s.step}
            </span>
            <h3 className="font-display text-xl font-semibold text-foreground mt-2 mb-2">
              {s.title}
            </h3>
            <p className="text-muted-foreground text-sm max-w-xs mx-auto">
              {s.description}
            </p>
            {i < steps.length - 1 && (
              <div className="hidden md:block absolute" />
            )}
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default ProcessSection;
