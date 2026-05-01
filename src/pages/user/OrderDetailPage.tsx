import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { FiArrowLeft, FiCheck, FiClock, FiX } from "react-icons/fi";
import API from "../../utils/api";
import toast from "react-hot-toast";
import { downloadFile } from "../../utils/download";
import "./OrderDetailPage.css";

const statusFlow = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];

const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Cancel modal states
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);

  const fetchOrder = () => {
    API.get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  useEffect(() => {
    const interval = setInterval(fetchOrder, 10000);
    return () => clearInterval(interval);
  }, [id]);

  const handleCancelOrder = async () => {
    if (!cancelReason.trim()) {
      toast.error("Please provide a reason for cancellation");
      return;
    }
    setCancelLoading(true);
    try {
      await API.put(`/orders/${id}/cancel`, { reason: cancelReason });
      toast.success("Order cancelled successfully");
      setShowCancelModal(false);
      setCancelReason("");
      fetchOrder(); // refresh to show updated status
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to cancel order");
    } finally {
      setCancelLoading(false);
    }
  };

  if (loading)
    return (
      <div className="page-loader">
        <div className="spinner" />
      </div>
    );
  if (!order) return <div className="alert alert-danger">Order not found</div>;

  const currentStep = statusFlow.indexOf(order.orderStatus);
  const isCancellable =
    order.orderStatus === "pending" || order.orderStatus === "confirmed";

  return (
    <div className="order-detail-user">
      <Link to="/orders" className="back-link">
        <FiArrowLeft /> Back to Orders
      </Link>

      <div className="order-header">
        <div>
          <h1>Order #{order.orderNumber}</h1>
          <p className="order-date">
            Placed on {new Date(order.createdAt).toLocaleDateString("en-BD")}
          </p>
        </div>
        <span className={`order-status-badge ${order.orderStatus}`}>
          {order.orderStatus}
        </span>
      </div>

      {/* Cancel button – only if eligible */}
      {isCancellable && (
        <div className="cancel-trigger-area">
          <button
            className="cancel-order-btn"
            onClick={() => setShowCancelModal(true)}
          >
            <FiX /> Cancel Order
          </button>
        </div>
      )}

      {/* Progress Stepper */}
      {order.orderStatus !== "cancelled" && (
        <div className="user-stepper">
          {statusFlow.map((status, index) => (
            <div
              key={status}
              className={`step-item ${
                index < currentStep ? "completed" : ""
              } ${index === currentStep ? "active" : ""}`}
            >
              <div className="step-circle">
                {index < currentStep ? (
                  <FiCheck />
                ) : index === currentStep ? (
                  <FiClock />
                ) : (
                  index + 1
                )}
              </div>
              <span className="step-label">
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Order Items */}
      <div className="order-items-section">
        <h3>Items</h3>
        <div className="order-items-list">
          {order.items.map((item: any, idx: number) => (
            <div key={idx} className="order-item-row">
              <img
                src={item.image || "https://via.placeholder.com/60"}
                alt={item.name}
              />
              <div className="item-details">
                <p className="item-name">{item.name}</p>
                {item.size && <span>Size: {item.size}</span>}
                {item.color && <span>Color: {item.color}</span>}
                <p className="item-qty">Qty: {item.quantity}</p>
              </div>
              <div className="item-price">
                {(item.price * item.quantity).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Total */}
      <div className="order-summary">
        <div className="summary-row">
          <span>Subtotal</span>
          <span>{order.itemsPrice.toLocaleString()}</span>
        </div>
        <div className="summary-row">
          <span>Shipping</span>
          <span>
            {order.shippingPrice === 0 ? "Free" : `৳${order.shippingPrice}`}
          </span>
        </div>
        {order.discountAmount > 0 && (
          <div className="summary-row discount">
            <span>Discount</span>
            <span>-৳{order.discountAmount.toLocaleString()}</span>
          </div>
        )}
        <div className="summary-row total">
          <span>Total</span>
          <span>{order.totalPrice.toLocaleString()}</span>
        </div>
      </div>

      {/* Shipping Info */}
      <div className="shipping-info">
        <h3>Shipping Address</h3>
        <p>{order.shippingAddress.name}</p>
        <p>{order.shippingAddress.phone}</p>
        <p>
          {order.shippingAddress.street}, {order.shippingAddress.city}
          {order.shippingAddress.state
            ? `, ${order.shippingAddress.state}`
            : ""}
        </p>
        <p>{order.shippingAddress.country}</p>
      </div>

      {/* Download Invoice Button */}
      <button
        className="btn btn-outline"
        onClick={() =>
          downloadFile(
            `/api/orders/${order._id}/invoice`,
            `invoice-${order.orderNumber}.pdf`,
          )
        }
      >
        📄 Download Invoice
      </button>
      {/* Cancel reason modal */}
      {showCancelModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowCancelModal(false)}
        >
          <div
            className="modal-card cancel-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowCancelModal(false)}
            >
              <FiX />
            </button>
            <h3>Cancel Order</h3>
            <p>Are you sure you want to cancel this order?</p>
            <div className="form-group">
              <label>Reason (optional)</label>
              <textarea
                rows={3}
                placeholder="Why are you cancelling?"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
              />
            </div>
            <div className="modal-actions">
              <button
                className="btn btn-outline"
                onClick={() => setShowCancelModal(false)}
              >
                Keep Order
              </button>
              <button
                className="btn btn-danger"
                onClick={handleCancelOrder}
                disabled={cancelLoading}
              >
                {cancelLoading ? "Cancelling..." : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetailPage;
