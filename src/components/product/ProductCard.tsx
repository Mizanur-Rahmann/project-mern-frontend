import React from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiShoppingCart } from "react-icons/fi";
import { Product } from "../../types";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import API from "../../utils/api";
import toast from "react-hot-toast";
import "./ProductCard.css";

interface Props {
  product: Product;
}

const ProductCard: React.FC<Props> = ({ product }) => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (product.stock > 0) addToCart(product, 1);
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error("Please log in to add to wishlist");
      return;
    }
    try {
      const { data } = await API.put(`/wishlist/${product._id}`);
      toast.success(
        data.action === "added" ? "Added to wishlist" : "Removed from wishlist",
      );
    } catch {
      toast.error("Wishlist update failed");
    }
  };

  const discountPercent = product.discountPercent
    ? Math.round(product.discountPercent)
    : product.price < product.discountPrice
      ? Math.round(
          ((product.discountPrice - product.price) / product.discountPrice) *
            100,
        )
      : 0;

  const price =
    product.discountPrice > 0 ? product.discountPrice : product.price;

  return (
    <div className="card-new">
      <Link to={`/products/${product._id}`} className="card-link">
        <div className="card-img-box">
          <img
            src={product.images?.[0]?.url || "/placeholder.jpg"}
            alt={product.name}
          />
          {discountPercent > 0 && (
            <span className="card-badge">-{discountPercent}%</span>
          )}
          {!product.stock && <span className="card-badge sold">Sold Out</span>}
          <button className="card-wish-btn" onClick={handleWishlist}>
            <FiHeart />
          </button>
        </div>
        <div className="card-body">
          <p className="card-cat">{product.category?.name || "General"}</p>
          <h3 className="card-title">{product.name}</h3>
          <div className="card-rating">
            ★ {product.ratings.toFixed(1)} ({product.numReviews})
          </div>
          <div className="card-pricing">
            <span className="card-price">{price.toLocaleString()}</span>
            {product.discountPrice > 0 && (
              <span className="card-old">
                ৳{product.price.toLocaleString()}
              </span>
            )}
          </div>
          <button
            className="card-cart-btn"
            onClick={handleAddToCart}
            disabled={!product.stock}
          >
            <FiShoppingCart /> Add
          </button>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
