import { Home, Sun, Building2 } from "lucide-react";

const services = [
  {
    icon: Home,
    title: "Home Appliance Installation",
    description:
      "Expert installation of air conditioners, water heaters, generators, and all household electrical appliances with full safety compliance.",
  },
  {
    icon: Sun,
    title: "Solar System Installation",
    description:
      "Complete solar panel setup — from site assessment to battery storage — designed to cut your energy costs and keep the lights on 24/7.",
  },
  {
    icon: Building2,
    title: "Commercial & Office Electrical",
    description:
      "Full-scale wiring, power distribution, backup systems, and maintenance contracts for offices, shops, and industrial facilities.",
  },
];

const ServicesSection = () => (
  <section id="services" className="section-padding bg-background">
    <div className="container mx-auto">
      <div className="text-center mb-14">
        <p className="text-primary text-sm font-semibold uppercase tracking-widest mb-2">
          What We Do
        </p>
        <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
          Our Core Services
        </h2>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {services.map((s) => (
          <div
            key={s.title}
            className="glass-card rounded-xl p-8 hover:border-primary/40 transition-all duration-300 group hover:gold-glow"
          >
            <div className="w-14 h-14 rounded-lg gold-gradient flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <s.icon className="h-7 w-7 text-primary-foreground" />
            </div>
            <h3 className="font-display text-xl font-semibold text-foreground mb-3">
              {s.title}
            </h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {s.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default ServicesSection;
