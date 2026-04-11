import { Button } from "@/components/ui/button";
import { Zap, LayoutDashboard, Map, ArrowLeft, LogOut, Sun, Moon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useTheme } from "next-themes";

interface AdminHeaderProps {
  view: "orders" | "map";
  onViewChange: (view: "orders" | "map") => void;
}

const AdminHeader = ({ view, onViewChange }: AdminHeaderProps) => {
  const { theme, setTheme } = useTheme();

  return (
    <header className="border-b border-border bg-card px-4 py-4">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Zap className="h-6 w-6 text-primary" />
          <span className="font-display font-bold text-foreground">
            Volt<span className="text-primary">Edge</span>{" "}
            <span className="text-muted-foreground font-normal text-sm">Admin</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant={view === "orders" ? "default" : "ghost"} size="sm" onClick={() => onViewChange("orders")}>
            <LayoutDashboard className="h-4 w-4 mr-1" /> Orders
          </Button>
          <Button variant={view === "map" ? "default" : "ghost"} size="sm" onClick={() => onViewChange("map")}>
            <Map className="h-4 w-4 mr-1" /> Job Map
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <a href="/"><ArrowLeft className="h-4 w-4 mr-1" /> Site</a>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => supabase.auth.signOut()}>
            <LogOut className="h-4 w-4 mr-1" /> Sign Out
          </Button>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
