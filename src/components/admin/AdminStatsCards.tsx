import { ClipboardList, Clock, CheckCircle, CalendarCheck } from "lucide-react";
import { Order } from "@/lib/orders";

interface AdminStatsCardsProps {
  orders: Order[];
}

const AdminStatsCards = ({ orders }: AdminStatsCardsProps) => {
  const cards = [
    { label: "Total Orders", value: orders.length, icon: ClipboardList, color: "text-primary" },
    { label: "Pending", value: orders.filter((o) => o.status === "Pending").length, icon: Clock, color: "text-yellow-400" },
    { label: "Scheduled", value: orders.filter((o) => o.status === "Scheduled").length, icon: CalendarCheck, color: "text-blue-400" },
    { label: "Completed", value: orders.filter((o) => o.status === "Completed").length, icon: CheckCircle, color: "text-green-400" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      {cards.map((card) => (
        <div key={card.label} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
          <card.icon className={`h-8 w-8 ${card.color} shrink-0`} />
          <div>
            <p className="text-2xl font-bold text-foreground">{card.value}</p>
            <p className="text-xs text-muted-foreground">{card.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AdminStatsCards;
