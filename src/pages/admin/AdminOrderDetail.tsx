import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiCheck,
  FiTruck,
  FiClock,
  FiUser,
  FiPhone,
  FiMapPin,
  FiMail,
  FiPackage,
} from "react-icons/fi";
import { downloadFile } from "../../utils/download";

import API from "../../utils/api";
import toast from "react-hot-toast";
import "./AdminOrderDetail.css";

const statusFlow = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];
const statusColors: Record<string, string> = {
  pending: "#ffc107",
  confirmed: "#17a2b8",
  processing: "#2E7D32",
  shipped: "#17a2b8",
  delivered: "#28a745",
  cancelled: "#dc3545",
};

const AdminOrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [note, setNote] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");

  useEffect(() => {
    API.get(`/orders/${id}`)
      .then(({ data }) => {
        setOrder(data.order);
        setNewStatus(data.order.orderStatus);
      })
      .catch(() => navigate("/admin/orders"))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleUpdateStatus = async () => {
    if (newStatus === order.orderStatus)
      return toast.error("Please select a different status");
    setUpdating(true);
    try {
      const { data } = await API.put(`/orders/${id}/status`, {
        status: newStatus,
        note,
        trackingNumber,
      });
      setOrder(data.order);
      toast.success(`Status updated to "${newStatus}"`);
      setNote("");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setUpdating(false);
    }
  };

  if (loading)
    return (
      <div className="page-loader">
        <div className="spinner" />
      </div>
    );
  if (!order) return null;

  const currentStep = statusFlow.indexOf(order.orderStatus);

  return (
    <div className="order-detail-new">
      {/* Top bar */}
      <div className="od-topbar">
        <button
          className="od-back-btn"
          onClick={() => navigate("/admin/orders")}
        >
          <FiArrowLeft /> Back
        </button>
        <div className="od-title-group">
          <h1>Order #{order.orderNumber}</h1>
          <span className={`od-status-chip ${order.orderStatus}`}>
            {order.orderStatus}
          </span>
          <button
            className="btn btn-outline"
            onClick={() =>
              downloadFile(
                `/api/orders/${id}/invoice`,
                `invoice-${order.orderNumber}.pdf`,
              )
            }
          >
            Download Invoice
          </button>
        </div>
        <div className="od-date">
          {new Date(order.createdAt).toLocaleDateString("en-BD", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </div>
      </div>

      {/* Progress stepper – compact horizontal */}
      {order.orderStatus !== "cancelled" && (
        <div className="od-stepper">
          {statusFlow.map((s, i) => (
            <div
              key={s}
              className={`od-step ${i < currentStep ? "completed" : ""} ${
                i === currentStep ? "current" : ""
              }`}
            >
              <div className="od-step-dot">
                {i < currentStep ? (
                  <FiCheck />
                ) : i === currentStep ? (
                  <FiClock />
                ) : (
                  i + 1
                )}
              </div>
              <span>{s}</span>
            </div>
          ))}
        </div>
      )}

      {/* Main content: 3-column grid */}
      <div className="od-grid">
        {/* Left: Items */}
        <div className="od-items od-card">
          <h3>
            <FiPackage /> Items
          </h3>
          <div className="od-items-list">
            {order.items.map((item: any, i: number) => (
              <div key={i} className="od-item-row">
                <img
                  src={item.image || "https://via.placeholder.com/50"}
                  alt={item.name}
                />
                <div className="od-item-info">
                  <p className="od-item-name">{item.name}</p>
                  {item.size && <span>Size: {item.size}</span>}
                  {item.color && <span>Color: {item.color}</span>}
                  <p className="od-item-qty">Qty: {item.quantity}</p>
                </div>
                <div className="od-item-price">
                  {(item.price * item.quantity).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
          <div className="od-totals">
            <div>
              <span>Subtotal</span>
              <span>{order.itemsPrice.toLocaleString()}</span>
            </div>
            <div>
              <span>Shipping</span>
              <span>
                {order.shippingPrice === 0 ? "Free" : `${order.shippingPrice}`}
              </span>
            </div>
            {order.discountAmount > 0 && (
              <div>
                <span>Discount</span>
                <span>-{order.discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="od-grand">
              <span>Total</span>
              <span>{order.totalPrice.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Middle: Customer + Shipping */}
        <div className="od-customer od-card">
          <h3>
            <FiUser /> Customer
          </h3>
          <div className="od-cust-detail">
            <p>
              <strong>{order.user?.name}</strong>
            </p>
            <p>
              <FiMail /> {order.user?.email}
            </p>
            <p>
              <FiPhone /> {order.user?.phone}
            </p>
          </div>
          <div className="od-shipping">
            <h4>
              <FiMapPin /> Shipping Address
            </h4>
            <p>{order.shippingAddress.name}</p>
            <p>{order.shippingAddress.phone}</p>
            <p>
              {order.shippingAddress.street}, {order.shippingAddress.city}
            </p>
            {order.shippingAddress.state && (
              <p>{order.shippingAddress.state}</p>
            )}
            <p>{order.shippingAddress.country}</p>
          </div>
          {order.note && (
            <div className="od-note">
              <strong>Note:</strong> {order.note}
            </div>
          )}
        </div>

        {/* Right: Update status + history */}
        <div className="od-right-col">
          {order.orderStatus !== "cancelled" &&
            order.orderStatus !== "delivered" && (
              <div className="od-card od-status-update">
                <h3>Update Status</h3>
                <div className="od-form-group">
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                  >
                    {statusFlow.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                {newStatus === "shipped" && (
                  <div className="od-form-group">
                    <input
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="Tracking number"
                    />
                  </div>
                )}
                <div className="od-form-group">
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Internal note..."
                  />
                </div>
                <button
                  className="od-update-btn"
                  onClick={handleUpdateStatus}
                  disabled={updating}
                >
                  {updating ? "Updating…" : "Update"}
                </button>
              </div>
            )}

          {order.statusHistory?.length > 0 && (
            <div className="od-card od-history">
              <h3>History</h3>
              <ul className="od-history-list">
                {[...order.statusHistory].reverse().map((h: any, i: number) => (
                  <li key={i}>
                    <span
                      className="od-history-dot"
                      style={{ background: statusColors[h.status] || "#999" }}
                    />
                    <div>
                      <strong>{h.status}</strong>
                      <p>{h.note}</p>
                      <small>
                        {new Date(h.updatedAt).toLocaleString("en-BD")}
                      </small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOrderDetail;
