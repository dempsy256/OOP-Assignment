import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Order } from "@/lib/orders";

interface AdminOrdersChartProps {
  orders: Order[];
}

const AdminOrdersChart = ({ orders }: AdminOrdersChartProps) => {
  const chartData = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach((o) => {
      const day = o.created_at?.slice(0, 10) || o.date;
      counts[day] = (counts[day] || 0) + 1;
    });
    return Object.entries(counts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, orders: count }));
  }, [orders]);

  if (chartData.length <= 1) return null;

  return (
    <div className="bg-card border border-border rounded-xl p-4 mb-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-3">Orders Over Time</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
              color: "hsl(var(--foreground))",
            }}
          />
          <Bar dataKey="orders" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AdminOrdersChart;
