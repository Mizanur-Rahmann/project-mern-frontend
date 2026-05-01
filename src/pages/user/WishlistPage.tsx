import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiShoppingCart, FiTrash2 } from "react-icons/fi";
import { Product } from "../../types";
import { useCart } from "../../context/CartContext";
import API from "../../utils/api";
import "./WishlistPage.css";

const WishlistPage: React.FC = () => {
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  const fetchWishlist = () => {
    API.get("/wishlist")
      .then(({ data }) => setWishlist(data.wishlist))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  // Remove from wishlist (simplified – you may have a dedicated endpoint; using toggle logic)
  const handleRemove = async (productId: string) => {
    try {
      await API.put(`/wishlist/${productId}`); // toggle endpoint
      setWishlist((prev) => prev.filter((p) => p._id !== productId));
    } catch (e) {
      console.error(e);
    }
  };

  if (loading)
    return (
      <div className="page-loader">
        <div className="spinner" />
      </div>
    );

  return (
    <div className="wishlist-page-new">
      <div className="container">
        <h1 className="wishlist-heading">
          <FiHeart className="heart-icon" /> My Wishlist
        </h1>
        {wishlist.length === 0 ? (
          <div className="wishlist-empty">
            <div className="empty-heart">💚</div>
            <h2>Nothing saved yet</h2>
            <p>Tap the heart on any product to save it here.</p>
            <Link to="/products" className="btn-primary-clean">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="wishlist-grid">
            {wishlist.map((product) => (
              <div key={product._id} className="wishlist-card">
                <Link to={`/products/${product._id}`} className="wishlist-link">
                  <div className="wishlist-img-wrap">
                    <img
                      src={product.images?.[0]?.url || "/placeholder.jpg"}
                      alt={product.name}
                    />
                    {product.discountPercent > 0 && (
                      <span className="discount-badge-wishlist">
                        -{Math.round(product.discountPercent)}%
                      </span>
                    )}
                    <button
                      className="wishlist-remove-btn"
                      onClick={(e) => {
                        e.preventDefault();
                        handleRemove(product._id);
                      }}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                  <div className="wishlist-info">
                    <h3>{product.name}</h3>
                    <p className="wishlist-category">
                      {product.category?.name || "General"}
                    </p>
                    <div className="wishlist-price">
                      <strong>
                        ৳
                        {product.discountPrice > 0
                          ? product.discountPrice
                          : product.price}
                      </strong>
                      {product.discountPrice > 0 && <del>৳{product.price}</del>}
                    </div>
                  </div>
                </Link>
                <button
                  className="wishlist-add-cart"
                  onClick={() => {
                    if (product.stock > 0) addToCart(product, 1);
                  }}
                  disabled={!product.stock}
                >
                  <FiShoppingCart />{" "}
                  {product.stock ? "Add to Cart" : "Out of Stock"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
