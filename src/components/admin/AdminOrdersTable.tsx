import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Download, Trash2 } from "lucide-react";
import { Order, getServiceLabel } from "@/lib/orders";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const statusColor: Record<string, string> = {
  Pending: "bg-yellow-600/20 text-yellow-400 border-yellow-600/40",
  Scheduled: "bg-blue-600/20 text-blue-400 border-blue-600/40",
  Completed: "bg-green-600/20 text-green-400 border-green-600/40",
};

interface AdminOrdersTableProps {
  orders: Order[];
  onUpdateStatus: (id: string, status: Order["status"]) => void;
  onDeleteOrder: (id: string) => void;
}

const AdminOrdersTable = ({ orders, onUpdateStatus, onDeleteOrder }: AdminOrdersTableProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [completeConfirm, setCompleteConfirm] = useState<Order | null>(null);

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      searchQuery === "" ||
      o.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.email || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      getServiceLabel(o.service).toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const exportCSV = () => {
    const headers = ["Name", "Phone", "Email", "Service", "Date", "Details", "Status", "Created At", "Completed At"];
    const rows = filteredOrders.map((o) => [
      o.name, o.phone, o.email, getServiceLabel(o.service), o.date, o.details, o.status, o.created_at, o.completed_at || "",
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `voltedge-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-2xl font-bold text-foreground">
          All Orders ({filteredOrders.length}{filteredOrders.length !== orders.length ? ` of ${orders.length}` : ""})
        </h2>
        <Button variant="outline" size="sm" onClick={exportCSV}>
          <Download className="h-4 w-4 mr-1" /> Export CSV
        </Button>
      </div>
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone, email, or service..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-secondary border-border"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40 bg-secondary border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="Scheduled">Scheduled</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground text-left">
              <th className="pb-3 pr-4 font-medium">Customer</th>
              <th className="pb-3 pr-4 font-medium">Service</th>
              <th className="pb-3 pr-4 font-medium">Date</th>
              <th className="pb-3 pr-4 font-medium">Status</th>
              <th className="pb-3 pr-4 font-medium">Completed</th>
              <th className="pb-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((o) => (
              <tr key={o.id} className="border-b border-border/50 hover:bg-secondary/30">
                <td className="py-4 pr-4">
                  <p className="text-foreground font-medium">{o.name}</p>
                  <p className="text-muted-foreground text-xs">{o.phone}</p>
                </td>
                <td className="py-4 pr-4 text-foreground/80">{getServiceLabel(o.service)}</td>
                <td className="py-4 pr-4 text-foreground/80">{o.date}</td>
                <td className="py-4 pr-4">
                  <Badge variant="outline" className={statusColor[o.status]}>{o.status}</Badge>
                </td>
                <td className="py-4 pr-4 text-foreground/80 text-xs">
                  {o.completed_at ? new Date(o.completed_at).toLocaleString() : "—"}
                </td>
                <td className="py-4">
                  <div className="flex items-center gap-2">
                    <Select
                      value={o.status}
                      onValueChange={(v) => {
                        if (v === "Completed") {
                          setCompleteConfirm(o);
                        } else {
                          onUpdateStatus(o.id, v as Order["status"]);
                        }
                      }}
                    >
                      <SelectTrigger className="w-32 h-8 text-xs bg-secondary border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="Scheduled">Scheduled</SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete order?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently remove {o.name}'s booking. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => onDeleteOrder(o.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={!!completeConfirm} onOpenChange={(open) => !open && setCompleteConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark as Completed?</DialogTitle>
            <DialogDescription>
              Confirm that {completeConfirm?.name}'s job ({completeConfirm ? getServiceLabel(completeConfirm.service) : ""}) has been completed. This will move the order out of active jobs.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCompleteConfirm(null)}>Cancel</Button>
            <Button
              onClick={() => {
                if (completeConfirm) {
                  onUpdateStatus(completeConfirm.id, "Completed");
                  setCompleteConfirm(null);
                }
              }}
              className="bg-green-600 text-white hover:bg-green-700"
            >
              Mark Completed
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminOrdersTable;
