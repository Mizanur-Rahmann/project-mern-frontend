import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiSearch, FiChevronRight, FiFilter } from "react-icons/fi";
import API from "../../utils/api";
import "./AdminOrders.css";

const statusColors: Record<string, string> = {
  pending: "warning",
  confirmed: "info",
  processing: "primary",
  shipped: "info",
  delivered: "success",
  cancelled: "danger",
  returned: "danger",
};

const allStatuses = [
  "all",
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 15;

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (status !== "all") params.set("status", status);
      if (search) params.set("search", search);
      const { data } = await API.get(`/orders/admin?${params}`);
      setOrders(data.orders);
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, status]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchOrders();
  };

  return (
    <div className="admin-orders-new">
      {/* Header & filter bar */}
      <div className="page-header">
        <h1>Orders</h1>
        <span className="total-badge">{total} total</span>
      </div>

      <div className="filter-bar">
        <form className="search-box-admin" onSubmit={handleSearchSubmit}>
          <FiSearch />
          <input
            type="text"
            placeholder="Search order number…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <div className="status-tabs">
          {allStatuses.map((s) => (
            <button
              key={s}
              className={`tab ${status === s ? "active" : ""}`}
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
            >
              {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Card list */}
      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state">No orders found.</div>
      ) : (
        <div className="orders-card-list">
          {orders.map((o) => (
            <Link
              to={`/admin/orders/${o._id}`}
              key={o._id}
              className="order-row-card"
            >
              <div className="order-row-main">
                <div className="order-number">#{o.orderNumber}</div>
                <div className="order-customer">
                  <span className="cust-name">{o.user?.name}</span>
                  <span className="cust-email">{o.user?.email}</span>
                </div>
                <div className="order-meta">
                  <span>
                    {new Date(o.createdAt).toLocaleDateString("en-BD")}
                  </span>
                  <span className="item-count">{o.items?.length} items</span>
                </div>
                <div className="order-total">
                  ৳{o.totalPrice.toLocaleString()}
                </div>
                <div className={`order-status-badge ${o.orderStatus}`}>
                  {o.orderStatus}
                </div>
              </div>
              <FiChevronRight className="card-arrow" />
            </Link>
          ))}

          {/* Pagination */}
          {total > limit && (
            <div className="pagination-row">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ‹
              </button>
              {Array.from({ length: Math.ceil(total / limit) }, (_, i) => i + 1)
                .slice(0, 8)
                .map((p) => (
                  <button
                    key={p}
                    className={page === p ? "active" : ""}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
              <button
                disabled={page >= Math.ceil(total / limit)}
                onClick={() => setPage((p) => p + 1)}
              >
                ›
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
