import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiTrash2,
  FiMinus,
  FiPlus,
  FiArrowRight,
  FiShoppingBag,
  FiTag,
  FiTruck,
} from "react-icons/fi";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import API from "../../utils/api";
import ConfirmModal from "../../components/common/ConfirmModal";
import "./CartPage.css";

const CartPage: React.FC = () => {
  const { items, cartTotal, shippingPrice, removeFromCart, updateQuantity } =
    useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState("");
  const [couponMsg, setCouponMsg] = useState("");
  const [coupon, setCoupon] = useState<{
    code: string;
    discount: number;
  } | null>(null);
  const [showCoupon, setShowCoupon] = useState(false);

  // Modal state & handlers
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [itemToRemove, setItemToRemove] = useState<{
    id: string;
    size: string;
    color: string;
  } | null>(null);

  // Quantity input state – map item key to a local string value
  const [quantities, setQuantities] = useState<Record<string, string>>({});

  const handleRemoveRequest = (id: string, size: string, color: string) => {
    setItemToRemove({ id, size, color });
    setConfirmOpen(true);
  };

  const handleRemoveConfirm = () => {
    if (itemToRemove) {
      removeFromCart(itemToRemove.id, itemToRemove.size, itemToRemove.color);
    }
    setConfirmOpen(false);
    setItemToRemove(null);
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const { data } = await API.post("/discount/validate", {
        code: couponCode,
      });
      setCoupon({ code: data.code, discount: data.discount });
      setCouponMsg("Coupon applied!");
    } catch (e) {
      setCouponMsg("Invalid or expired coupon");
    }
  };

  // Helper to update a specific item's quantity from the input
  const handleQuantityChange = (itemKey: string, newValue: string) => {
    // Allow only digits, empty, or leading empty
    if (newValue !== "" && !/^\d+$/.test(newValue)) return;

    setQuantities((prev) => ({ ...prev, [itemKey]: newValue }));

    const item = items.find((i) => i._id + i.size + i.color === itemKey);
    if (!item) return;

    const parsed = parseInt(newValue, 10);
    if (!isNaN(parsed) && parsed >= 1) {
      // Update cart quantity (your updateQuantity function)
      updateQuantity(item._id, item.size, item.color, parsed);
    }
  };

  // On blur or Enter, ensure the input shows the actual quantity (sync with cart)
  const finalizeQuantity = (itemKey: string) => {
    const item = items.find((i) => i._id + i.size + i.color === itemKey);
    if (item) {
      setQuantities((prev) => ({ ...prev, [itemKey]: String(item.quantity) }));
    }
  };

  // Keeps local quantities in sync when cart items change (e.g., after update)
  useEffect(() => {
    const newQuantities: Record<string, string> = {};
    items.forEach((item) => {
      const key = item._id + item.size + item.color;
      newQuantities[key] = String(item.quantity);
    });
    setQuantities(newQuantities);
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="cart-wasteland">
        <div className="wasteland-icon">🛒</div>
        <h2>Nothing to see here</h2>
        <p>Your cart is empty. Time to discover something new.</p>
        <Link to="/products" className="btn-primary">
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-magazine">
      <div className="cart-magazine-container">
        <div className="cart-header">
          <h1>Shopping Bag</h1>
          <span className="bag-count">
            {items.length} item{items.length !== 1 && "s"}
          </span>
        </div>

        {/* Item cards */}
        <div className="magazine-items">
          {items.map((item) => {
            const itemKey = item._id + item.size + item.color;
            const currentQty = quantities[itemKey] ?? String(item.quantity);

            return (
              <div className="magazine-card" key={itemKey}>
                <div className="magazine-image">
                  <img src={item.image} alt={item.name} />
                  {item.isPreOrder && (
                    <span className="preorder-tag">Pre‑order</span>
                  )}
                </div>
                <div className="magazine-body">
                  <div className="magazine-top">
                    <h3 className="magazine-name">{item.name}</h3>
                    <button
                      className="remove-icon"
                      onClick={() =>
                        handleRemoveRequest(item._id, item.size, item.color)
                      }
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                  {item.size || item.color ? (
                    <div className="magazine-variants">
                      {item.size && <span>Size: {item.size}</span>}
                      {item.color && <span>Color: {item.color}</span>}
                    </div>
                  ) : null}

                  <div className="magazine-bottom">
                    <div className="magazine-price">
                      <span className="current-price">
                        ৳{item.price.toLocaleString()}
                      </span>
                      {item.originalPrice > item.price && (
                        <span className="original-price">
                          ৳{item.originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>

                    {/* Quantity controls with manual input */}
                    <div className="magazine-quantity">
                      <button
                        onClick={() =>
                          updateQuantity(
                            item._id,
                            item.size,
                            item.color,
                            item.quantity - 1,
                          )
                        }
                        disabled={item.quantity <= 1}
                      >
                        <FiMinus />
                      </button>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        className="qty-input"
                        value={currentQty}
                        onChange={(e) =>
                          handleQuantityChange(itemKey, e.target.value)
                        }
                        onBlur={() => finalizeQuantity(itemKey)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            finalizeQuantity(itemKey);
                          }
                        }}
                      />
                      <button
                        onClick={() =>
                          updateQuantity(
                            item._id,
                            item.size,
                            item.color,
                            item.quantity + 1,
                          )
                        }
                      >
                        <FiPlus />
                      </button>
                    </div>
                  </div>

                  <div className="magazine-item-total">
                    Total: ৳{(item.price * item.quantity).toLocaleString()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Coupon & totals */}
        <div className="magazine-extras">
          <div className="coupon-bar">
            <button
              className="coupon-trigger"
              onClick={() => setShowCoupon(!showCoupon)}
            >
              <FiTag /> {coupon ? `Coupon: ${coupon.code}` : "Have a coupon?"}
            </button>

            {showCoupon && (
              <div className="coupon-drop">
                <input
                  type="text"
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                />
                <button onClick={handleApplyCoupon}>Apply</button>
                {couponMsg && <p className="coupon-msg">{couponMsg}</p>}
              </div>
            )}
          </div>

          <div className="totals-row">
            <div className="totals-item">
              <span>Subtotal</span>
              <span>৳{cartTotal.toLocaleString()}</span>
            </div>
            <div className="totals-item">
              <span>
                <FiTruck /> Shipping
              </span>
              <span>{shippingPrice === 0 ? "Free" : `৳${shippingPrice}`}</span>
            </div>
            {coupon && (
              <div className="totals-item discount">
                <span>Discount</span>
                <span>-৳{coupon.discount.toLocaleString()}</span>
              </div>
            )}
            <div className="totals-item grand">
              <span>Total</span>
              <span>
                ৳
                {(
                  cartTotal +
                  shippingPrice -
                  (coupon?.discount || 0)
                ).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Sticky checkout bar */}
        <div className="sticky-checkout">
          <div className="sticky-inner">
            <div className="sticky-summary">
              <span className="sticky-label">Total</span>
              <span className="sticky-price">
                ৳
                {(
                  cartTotal +
                  shippingPrice -
                  (coupon?.discount || 0)
                ).toLocaleString()}
              </span>
            </div>
            <button
              className="sticky-btn"
              onClick={() => navigate("/checkout")}
              disabled={!isAuthenticated}
            >
              Checkout <FiArrowRight />
            </button>
          </div>
        </div>

        <ConfirmModal
          isOpen={confirmOpen}
          title="Remove Item"
          message="Are you sure you want to remove this item from your cart?"
          confirmText="Remove"
          onConfirm={handleRemoveConfirm}
          onCancel={() => setConfirmOpen(false)}
          variant="danger"
        />
      </div>
    </div>
  );
};

export default CartPage;
