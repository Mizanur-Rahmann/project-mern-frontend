import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  FiSearch,
  FiShoppingBag,
  FiHeart,
  FiUser,
  FiLogOut,
  FiPackage,
  FiSettings,
  FiMenu,
  FiX,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import "./Header.css";

const Header: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const [search, setSearch] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      )
        setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(search.trim())}`);
      setSearch("");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="hat-header">
      {/* Top bar with phone and links */}
      <div className="hat-top-bar">
        <div className="container hat-top-inner">
          <div className="hat-phone">
            <a href="tel:+8801680232852">+880 1680-232852</a>
          </div>
          <nav className="hat-top-nav">
            <Link to="/about">About</Link>
            <Link to="/faq">Help</Link>
            <Link to="/contact">FAQ</Link>
          </nav>
        </div>
      </div>

      {/* Main header */}
      <div className="hat-main">
        <div className="container hat-main-inner">
          {/* Mobile hamburger */}
          <button
            className="hat-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <FiX /> : <FiMenu />}
          </button>

          {/* Brand */}
          <Link to="/" className="hat-brand">
            S<span className="hat-brand-text">HatBazar</span>
          </Link>

          {/* Search */}
          <form className="hat-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search for products, brands & more…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="hat-search-input"
            />
            <button type="submit" className="hat-search-btn">
              <FiSearch />
            </button>
          </form>

          {/* Right side actions */}
          <div className="hat-actions">
            {/* Wishlist */}
            <Link to="/wishlist" className="hat-icon-btn" title="Wishlist">
              <FiHeart className="hat-icon" />
              <span className="hat-icon-label">Wishlist</span>
            </Link>

            {/* Cart */}
            <Link to="/cart" className="hat-icon-btn hat-cart-btn" title="Cart">
              <FiShoppingBag className="hat-icon" />
              {cartCount > 0 && (
                <span className="hat-cart-count">{cartCount}</span>
              )}
              <span className="hat-icon-label">Cart</span>
            </Link>

            {/* User area */}
            {isAuthenticated ? (
              <div className="hat-user-menu" ref={userMenuRef}>
                <button
                  className="hat-user-trigger"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                >
                  <div className="hat-user-avatar">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                </button>

                {userMenuOpen && (
                  <div className="hat-dropdown-card">
                    <div className="hat-dropdown-user">
                      <div className="hat-dropdown-avatar">
                        {user?.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="hat-dropdown-name">{user?.name}</p>
                        <p className="hat-dropdown-email">{user?.email}</p>
                      </div>
                    </div>
                    <div className="hat-dropdown-links">
                      <Link to="/profile">
                        <FiUser /> My Profile
                      </Link>
                      <Link to="/orders">
                        <FiPackage /> Orders
                      </Link>
                      <Link to="/wishlist">
                        <FiHeart /> Wishlist
                      </Link>
                      {isAdmin && (
                        <Link to="/admin">
                          <FiSettings /> Admin Panel
                        </Link>
                      )}
                    </div>
                    <div className="hat-dropdown-logout">
                      <button onClick={handleLogout}>
                        <FiLogOut /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hat-auth-btns">
                <Link to="/login" className="hat-btn-outline">
                  Sign In
                </Link>
                <Link to="/register" className="hat-btn-solid">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu (simple links) */}
      {mobileMenuOpen && (
        <div className="hat-mobile-nav">
          <Link to="/products">All Products</Link>
          <Link to="/products?sort=newest">New Arrivals</Link>
          <Link to="/products?featured=true">Featured</Link>
        </div>
      )}
    </header>
  );
};

export default Header;
