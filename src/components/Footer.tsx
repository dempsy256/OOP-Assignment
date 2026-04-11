import { Zap } from "lucide-react";

const Footer = () => (
  <footer className="bg-card border-t border-border py-12 px-4">
    <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="flex items-center gap-2">
        <Zap className="h-6 w-6 text-primary" />
        <span className="font-display font-bold text-foreground">
          Volt<span className="text-primary">Edge</span>
        </span>
      </div>
      <p className="text-muted-foreground text-sm text-center">
        © {new Date().getFullYear()} VoltEdge Electrical Services. Kampala, Uganda. All rights reserved.
      </p>
    </div>
  </footer>
);

export default Footer;
