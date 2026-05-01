import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiMapPin, FiCreditCard, FiCheck, FiTag } from "react-icons/fi";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { ShippingAddress } from "../../types";
import API from "../../utils/api";
import toast from "react-hot-toast";
import "./CheckoutPage.css";

const CheckoutPage: React.FC = () => {
  const { items, cartTotal, shippingPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [shipping, setShipping] = useState<ShippingAddress>({
    name: user?.name || "",
    phone: user?.phone || "",
    street: "",
    city: "",
    country: "Bangladesh",
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [couponCode, setCouponCode] = useState("");
  const [couponResult, setCouponResult] = useState<{
    discountAmount: number;
    code: string;
  } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [note, setNote] = useState("");

  if (items.length === 0) {
    navigate("/cart");
    return null;
  }

  const discountAmount = couponResult?.discountAmount || 0;
  const total = cartTotal + shippingPrice - discountAmount;

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const { data } = await API.post("/discount/validate", {
        code: couponCode,
        cartTotal,
      });
      setCouponResult({
        discountAmount: data.discountAmount,
        code: couponCode,
      });
      toast.success(`Coupon applied! You save BDT ${data.discountAmount}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid coupon");
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (
      !shipping.name ||
      !shipping.phone ||
      !shipping.street ||
      !shipping.city
    ) {
      toast.error("Please fill all required shipping fields");
      return;
    }
    setLoading(true);
    try {
      const { data } = await API.post("/orders", {
        items: items.map((i) => ({
          product: i._id,
          quantity: i.quantity,
          size: i.size,
          color: i.color,
        })),
        shippingAddress: shipping,
        paymentMethod,
        couponCode: couponResult ? couponCode : undefined,
        note,
      });
      clearCart();
      toast.success("Order placed successfully!");
      navigate(`/order-success/${data.order._id}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ck-compact">
      <div className="ck-container">
        {/* Progress top */}
        <div className="ck-progress">
          {["Shipping", "Review & Pay"].map((label, idx) => (
            <button
              key={label}
              className={`ck-step-btn ${idx === step ? "active" : ""}`}
              onClick={() => setStep(idx)}
            >
              <span className="ck-step-num">{idx + 1}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        {step === 0 ? (
          <div className="ck-card">
            <h2 className="ck-title">
              <FiMapPin /> Shipping Address
            </h2>
            <div className="ck-row">
              <input
                className="ck-input"
                placeholder="Full Name *"
                value={shipping.name}
                onChange={(e) =>
                  setShipping({ ...shipping, name: e.target.value })
                }
              />
              <input
                className="ck-input"
                placeholder="Phone *"
                value={shipping.phone}
                onChange={(e) =>
                  setShipping({ ...shipping, phone: e.target.value })
                }
              />
            </div>
            <div className="ck-row">
              <input
                className="ck-input"
                placeholder="Address*"
                value={shipping.street}
                onChange={(e) =>
                  setShipping({ ...shipping, street: e.target.value })
                }
              />
              <input
                className="ck-input"
                placeholder="City *"
                value={shipping.city}
                onChange={(e) =>
                  setShipping({ ...shipping, city: e.target.value })
                }
              />
            </div>
            <div className="ck-row">
              <input
                className="ck-input"
                placeholder="Order Note (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                style={{ flex: 1 }}
              />
            </div>
            <button className="ck-btn-primary" onClick={() => setStep(1)}>
              Continue to Review & Pay
            </button>
          </div>
        ) : (
          <div className="ck-card">
            <h2 className="ck-title">
              <FiCheck /> Review & Payment
            </h2>

            {/* Shipping summary */}
            <div className="ck-summary-block">
              <p>
                <strong>Address:</strong> {shipping.name}, {shipping.phone},{" "}
                {shipping.street}, {shipping.city}
              </p>
              {note && (
                <p>
                  <strong>Note:</strong> {note}
                </p>
              )}
            </div>

            {/* Payment */}
            <div className="ck-payment-row">
              {[
                { value: "COD", label: "Cash" },
                { value: "bKash", label: "bKash", disabled: true },
                { value: "Nagad", label: "Nagad", disabled: true },
              ].map((opt) => (
                <button
                  key={opt.value}
                  className={`ck-pay-btn ${paymentMethod === opt.value ? "selected" : ""}`}
                  onClick={() => !opt.disabled && setPaymentMethod(opt.value)}
                  disabled={opt.disabled}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Coupon – inline */}
            <div className="ck-coupon-inline">
              <input
                className="ck-input"
                placeholder="Coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                disabled={!!couponResult}
              />
              {couponResult ? (
                <button
                  className="ck-btn-outline"
                  onClick={() => {
                    setCouponResult(null);
                    setCouponCode("");
                  }}
                >
                  Remove
                </button>
              ) : (
                <button
                  className="ck-btn-primary"
                  onClick={applyCoupon}
                  disabled={couponLoading}
                >
                  {couponLoading ? "..." : "Apply"}
                </button>
              )}
            </div>
            {couponResult && (
              <p className="ck-coupon-msg">Saving BDT {discountAmount}</p>
            )}

            {/* Order summary */}
            <div className="ck-order-summary">
              <div className="ck-summary-row">
                <span>Subtotal</span>
                <span>BDT {cartTotal.toLocaleString()}</span>
              </div>
              <div className="ck-summary-row">
                <span>Shipping</span>
                <span>
                  {shippingPrice === 0 ? "Free" : `BDT ${shippingPrice}`}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="ck-summary-row discount">
                  <span>Discount</span>
                  <span>-BDT {discountAmount}</span>
                </div>
              )}
              <div className="ck-summary-row total">
                <span>Total</span>
                <span>BDT {total.toLocaleString()}</span>
              </div>
            </div>

            <div className="ck-btns-row">
              <button className="ck-btn-outline" onClick={() => setStep(0)}>
                ← Edit Address
              </button>
              <button
                className="ck-btn-primary ck-place-btn"
                onClick={handlePlaceOrder}
                disabled={loading}
              >
                {loading
                  ? "Placing..."
                  : `Place Order • BDT ${total.toLocaleString()}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;
