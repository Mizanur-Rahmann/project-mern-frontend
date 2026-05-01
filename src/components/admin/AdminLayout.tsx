import React, { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";

import {
  FiPieChart, // was FiGrid (Dashboard)
  FiTruck, // was FiShoppingBag (Orders)
  FiBox, // was FiPackage (Products)
  FiBookmark, // was FiTag (Categories)
  FiUserCheck, // was FiUsers (Users)
  FiGift, // was FiPercent (Discounts)
  FiHome,
  FiLogOut,
  FiMenu,
  FiX,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import "./AdminLayout.css";

interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { path: "/admin", label: "Dashboard", icon: <FiPieChart /> },
  { path: "/admin/orders", label: "Orders", icon: <FiTruck /> },
  { path: "/admin/products", label: "Products", icon: <FiBox /> },
  { path: "/admin/categories", label: "Categories", icon: <FiBookmark /> },
  { path: "/admin/users", label: "Users", icon: <FiUserCheck /> },
  { path: "/admin/discounts", label: "Discounts", icon: <FiGift /> },
];

const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const currentPage =
    navItems.find((item) => item.path === location.pathname)?.label ||
    "Admin Panel";

  return (
    <div className="admin-layout-fresh">
      {/* Sidebar */}
      <aside
        className={`admin-sidebar-fresh ${mobileOpen ? "mobile-open" : ""}`}
      >
        {/* Brand logo */}
        <div className="sidebar-brand-fresh">
          <Link to="/" className="brand-link-fresh">
            <span className="brand-icon-fresh">🛒</span>
            <span className="brand-text-fresh">HatBazar</span>
          </Link>
          <button
            className="mobile-close-btn"
            onClick={() => setMobileOpen(false)}
          >
            <FiX />
          </button>
        </div>
        <nav className="sidebar-nav-fresh">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item-fresh ${
                location.pathname === item.path ? "active" : ""
              }`}
              onClick={() => setMobileOpen(false)}
            >
              <span className="nav-icon-fresh">{item.icon}</span>
              <span className="nav-label-fresh">{item.label}</span>
            </Link>
          ))}

          {/* View Store link */}
          <Link
            to="/"
            className="nav-item-fresh view-store-fresh"
            onClick={() => setMobileOpen(false)}
          >
            <span className="nav-icon-fresh">
              <FiHome />
            </span>
            <span className="nav-label-fresh">Home</span>
          </Link>

          {/* Divider before logout */}
          <div className="nav-divider" />

          {/* Logout under Discounts */}
          <button
            className="nav-item-fresh logout-btn-fresh"
            onClick={handleLogout}
          >
            <span className="nav-icon-fresh">
              <FiLogOut />
            </span>
            <span className="nav-label-fresh">Logout</span>
          </button>
        </nav>{" "}
      </aside>

      {/* Main area */}
      <div className="admin-main-fresh">
        {/* Top bar */}
        <header className="admin-topbar-fresh">
          <div className="topbar-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
            >
              <FiMenu />
            </button>
            <h2 className="topbar-page-title">{currentPage}</h2>
          </div>
          <div className="topbar-right">
            <div className="topbar-user">
              <span className="topbar-avatar">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
              <span className="topbar-user-name">{user?.name}</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="admin-content-fresh">
          <Outlet />
        </div>
      </div>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />
      )}
    </div>
  );
};

export default AdminLayout;
