import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Zap, Menu, X } from "lucide-react";

const Navbar = ({ onBookNow }: { onBookNow: () => void }) => {
  const [open, setOpen] = useState(false);

  const links = [
    { label: "Services", href: "#services" },
    { label: "Why Us", href: "#why-us" },
    { label: "Process", href: "#process" },
    { label: "FAQ", href: "#faq" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <a href="#" className="flex items-center gap-2">
          <Zap className="h-7 w-7 text-primary" />
          <span className="font-display font-bold text-lg text-foreground">
            Volt<span className="text-primary">Edge</span>
          </span>
        </a>

        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              {l.label}
            </a>
          ))}

          <Button variant="hero" size="sm" onClick={onBookNow}>
            Book Now
          </Button>
        </div>

        <button className="md:hidden text-foreground" onClick={() => setOpen(!open)}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-background border-b border-border px-4 pb-4 space-y-3">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="block text-sm text-muted-foreground hover:text-primary py-2"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </a>
          ))}

          <Button variant="hero" size="sm" className="w-full" onClick={() => { onBookNow(); setOpen(false); }}>
            Book Now
          </Button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
