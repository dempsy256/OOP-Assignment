import { useState, useEffect, useRef, useMemo, lazy, Suspense } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import AdminAuth from "@/components/AdminAuth";
import { Order, getServiceLabel } from "@/lib/orders";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminStatsCards from "@/components/admin/AdminStatsCards";
import AdminOrdersChart from "@/components/admin/AdminOrdersChart";
import AdminOrdersTable from "@/components/admin/AdminOrdersTable";
import JobMapFilters from "@/components/admin/JobMapFilters";

const AdminJobMap = lazy(() => import("@/components/AdminJobMap"));

const AdminDashboard = () => {
  const [view, setView] = useState<"orders" | "map">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const initialLoadDone = useRef(false);
  const [mapSearch, setMapSearch] = useState("");
  const [mapService, setMapService] = useState("all");
  const [mapStatus, setMapStatus] = useState("all");

  const fetchOrders = async () => {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) {
      setOrders(data as unknown as Order[]);
    }
    initialLoadDone.current = true;
  };

  useEffect(() => {
    fetchOrders();

    const channel = supabase
      .channel("orders-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        (payload) => {
          fetchOrders();
          if (initialLoadDone.current) {
            const newOrder = payload.new as any;
            toast.success(`New booking from ${newOrder.name || "a customer"}!`, {
              description: getServiceLabel(newOrder.service || ""),
              duration: 6000,
            });
            const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
            audio.volume = 0.5;
            audio.play().catch(() => {});
          }
        }
      )
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders" }, () => fetchOrders())
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "orders" }, () => fetchOrders())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const updateStatus = async (id: string, status: Order["status"]) => {
    const order = orders.find((o) => o.id === id);
    const now = status === "Completed" ? new Date().toISOString() : null;
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status, completed_at: now } : o)));
    await supabase.from("orders").update({ status, completed_at: now } as any).eq("id", id);

    if (status === "Scheduled" && order) {
      toast.success("Appointment Scheduled!", {
        description: `You are set to meet ${order.name} on ${order.date}. A WhatsApp window will open to notify them.`,
        duration: 8000,
      });

      const phone = order.phone.replace(/[^0-9]/g, "");
      const message = encodeURIComponent(
        `Hi ${order.name}, your ${getServiceLabel(order.service)} appointment has been scheduled for ${order.date}. Thank you for choosing VoltEdge! ⚡`
      );
      window.open(`https://wa.me/${phone}?text=${message}`, "_blank");
    }
  };

  const deleteOrder = async (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete order");
      fetchOrders();
    }
  };

  const activeOrders = orders.filter((o) => o.status !== "Completed");

  const filteredMapOrders = useMemo(() => {
    let result = activeOrders;
    if (mapService !== "all") result = result.filter((o) => o.service === mapService);
    if (mapStatus !== "all") result = result.filter((o) => o.status === mapStatus);
    if (mapSearch.trim()) {
      const q = mapSearch.trim().toLowerCase();
      result = result.filter(
        (o) => o.name.toLowerCase().includes(q) || o.phone.includes(q)
      );
    }
    return result;
  }, [activeOrders, mapService, mapStatus, mapSearch]);

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader view={view} onViewChange={setView} />

      <main className="container mx-auto p-4">
        {view === "orders" ? (
          <div>
            <AdminStatsCards orders={orders} />
            <AdminOrdersChart orders={orders} />
            <AdminOrdersTable orders={orders} onUpdateStatus={updateStatus} onDeleteOrder={deleteOrder} />
          </div>
        ) : (
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground mb-2">
              Job Map — Active Orders ({activeOrders.length})
            </h2>
            <p className="text-muted-foreground text-sm mb-4">
              Showing Pending and Scheduled jobs across Uganda.
            </p>
            <JobMapFilters
              search={mapSearch}
              onSearchChange={setMapSearch}
              service={mapService}
              onServiceChange={setMapService}
              status={mapStatus}
              onStatusChange={setMapStatus}
              resultCount={filteredMapOrders.length}
            />
            <div className="h-[calc(100vh-300px)] rounded-xl overflow-hidden border border-border">
              <Suspense fallback={<div className="h-full flex items-center justify-center text-muted-foreground">Loading map…</div>}>
                <AdminJobMap activeOrders={filteredMapOrders} />
              </Suspense>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const AdminPage = () => (
  <AdminAuth>
    <AdminDashboard />
  </AdminAuth>
);

export default AdminPage;
