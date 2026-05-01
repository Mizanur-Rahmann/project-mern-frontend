import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiDollarSign,
  FiShoppingBag,
  FiPackage,
  FiUsers,
  FiAlertTriangle,
  FiTrendingUp,
  FiPlus,
} from "react-icons/fi";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import API from "../../utils/api";
import "./AdminDashboard.css";

const COLORS = [
  "#0f766e",
  "#14b8a6",
  "#f59e0b",
  "#dc2626",
  "#8b5cf6",
  "#ec4899",
];

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/dashboard/stats")
      .then(({ data }) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="page-loader">
        <div className="spinner" />
      </div>
    );
  if (!stats)
    return <div className="alert alert-danger">Failed to load dashboard</div>;

  const {
    stats: s,
    recentOrders,
    monthlyRevenue,
    lowStockProducts,
    topProducts,
    ordersByStatus,
  } = stats;

  // Derived data for charts
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const revenueData =
    monthlyRevenue?.slice(-6).map((m: any) => ({
      name: monthNames[m._id.month - 1],
      revenue: m.revenue,
      orders: m.orders,
    })) || [];

  // Sparkline data (last 8 months)
  const sparkData =
    monthlyRevenue?.slice(-8).map((m: any) => ({ value: m.revenue })) || [];

  // Orders by status for pie
  const statusPieData =
    ordersByStatus?.map((o: any) => ({
      name: o._id,
      value: o.count,
    })) || [];

  // Top products for horizontal bar
  const topProductsData =
    topProducts?.slice(0, 5).map((p: any) => ({
      name: p.name.length > 12 ? p.name.slice(0, 12) + "…" : p.name,
      sold: p.totalSold,
    })) || [];

  return (
    <div className="dash-compact-analytics">
      {/* Top KPI row with sparklines */}
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-icon-wrap">
            <FiDollarSign />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Revenue</span>
            <span className="kpi-value">
              ৳{(s.totalRevenue || 0).toLocaleString()}
            </span>
            <div className="kpi-spark">
              <ResponsiveContainer width="100%" height={28}>
                <LineChart data={sparkData}>
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#0f766e"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon-wrap">
            <FiShoppingBag />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Orders</span>
            <span className="kpi-value">{s.totalOrders}</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon-wrap">
            <FiPackage />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Products</span>
            <span className="kpi-value">{s.totalProducts}</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon-wrap">
            <FiUsers />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Users</span>
            <span className="kpi-value">{s.totalUsers}</span>
          </div>
        </div>
      </div>

      {/* Charts row 1 – Revenue area & Orders pie */}
      <div className="chart-row">
        <div className="chart-card">
          <h3>Monthly Revenue</h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient
                  id="revenueGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#0f766e" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#0f766e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#6b7280" }} />
              <YAxis tick={{ fontSize: 10, fill: "#6b7280" }} />
              <Tooltip
                formatter={(v: number) => [`৳${v.toLocaleString()}`, "Revenue"]}
                contentStyle={{
                  background: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#0f766e"
                fill="url(#revenueGradient)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Orders by Status</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={statusPieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={3}
              >
                {statusPieData.map((_entry: any, index: number) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number, name: string) => [value, name]}
                contentStyle={{
                  background: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pie-legends">
            {statusPieData.map((entry: any, index: number) => (
              <span key={entry.name} className="legend-item">
                <span
                  className="legend-dot"
                  style={{ background: COLORS[index % COLORS.length] }}
                />
                {entry.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Chart row 2 – Top products bar & Low stock */}
      <div className="chart-row">
        <div className="chart-card">
          <h3>Top Selling Products</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={topProductsData}
              layout="vertical"
              margin={{ left: 40 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#6b7280" }} />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 10, fill: "#6b7280" }}
                width={100}
              />
              <Tooltip
                formatter={(v: number) => [v, "Sold"]}
                contentStyle={{
                  background: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                }}
              />
              <Bar
                dataKey="sold"
                fill="#0f766e"
                radius={[0, 4, 4, 0]}
                barSize={16}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>
            <FiAlertTriangle /> Low Stock
          </h3>
          <ul className="lowstock-list">
            {lowStockProducts?.slice(0, 5).map((p: any) => (
              <li key={p._id}>
                <span>{p.name}</span>
                <span className="badge">{p.stock}</span>
              </li>
            ))}
            {!lowStockProducts?.length && (
              <li className="text-muted">All products are well stocked</li>
            )}
          </ul>
        </div>
      </div>

      {/* Quick action + recent orders */}
      <div className="bottom-strip">
        <Link to="/admin/products/new" className="btn-primary btn-sm">
          <FiPlus /> New Product
        </Link>
        <div className="recent-orders-mini">
          <h4>Recent Orders</h4>
          <div className="mini-list">
            {recentOrders.slice(0, 4).map((o: any) => (
              <div key={o._id} className="mini-item">
                <Link to={`/admin/orders/${o._id}`}>#{o.orderNumber}</Link>
                <span>{o.user?.name}</span>
                <span className="mini-amount">
                  ৳{o.totalPrice.toLocaleString()}
                </span>
                <span className={`status-dot ${o.orderStatus}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
