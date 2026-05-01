import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiChevronLeft,
  FiChevronRight,
  FiArrowRight,
  FiArrowUp,
  FiTruck,
  FiCreditCard,
  FiRefreshCw,
  FiShield,
} from "react-icons/fi";
import ProductCard from "../../components/product/ProductCard";
import { Product, Category } from "../../types";
import API from "../../utils/api";
import { useAuth } from "../../context/AuthContext";
import "./HomePage.css";

const HomePage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [deals, setDeals] = useState<Product[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const [catLoading, setCatLoading] = useState(false);

  // Price filter state
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  // Back‑to‑top state
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Fetch main homepage data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, dealsRes, trendRes, newRes] = await Promise.all([
          API.get("/categories"),
          API.get("/products?trending=true&limit=8"),
          API.get("/products?sort=popular&limit=8"),
          API.get("/products?sort=newest&limit=8"),
        ]);
        setCategories(catRes.data.categories.slice(0, 10));
        setDeals(dealsRes.data.products);
        setTrending(trendRes.data.products);
        setNewArrivals(newRes.data.products);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Fetch category products when category or price filter changes
  useEffect(() => {
    if (selectedCategory) {
      setCatLoading(true);
      const params = new URLSearchParams();
      params.set("category", selectedCategory._id);
      params.set("limit", "20");
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);

      API.get(`/products?${params}`)
        .then(({ data }) => setCategoryProducts(data.products))
        .catch(console.error)
        .finally(() => setCatLoading(false));
    } else {
      setCategoryProducts([]);
    }
  }, [selectedCategory, minPrice, maxPrice]);

  // Back‑to‑top scroll listener
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading)
    return (
      <div className="page-loader">
        <div className="spinner" />
      </div>
    );

  return (
    <div className="home-compact-root">
      {/* Trust strip */}
      <div className="trust-strip">
        <div className="trust-strip-inner">
          <span>
            <FiTruck /> Free shipping over ৳1000
          </span>
          <span>
            <FiCreditCard /> Cash on delivery
          </span>
          <span>
            <FiRefreshCw /> Easy 7‑day returns
          </span>
          <span>
            <FiShield /> Secure checkout
          </span>
        </div>
      </div>

      {/* Guest promo */}
      {!isAuthenticated && (
        <div className="guest-promo-bar">
          <div className="guest-promo-content">
            <span className="guest-promo-text">
              🎉 ENJOY Tk.100 OFF ON YOUR FIRST ORDER — use code{" "}
              <strong>WELCOME100</strong>
            </span>
            <Link to="/register" className="guest-promo-btn">
              Register Now
            </Link>
          </div>
        </div>
      )}

      <div className="home-columns">
        {/* Sidebar */}
        <aside className={`cat-sider ${sidebarOpen ? "open" : "closed"}`}>
          <div className="sider-head">
            {sidebarOpen && <h3>Categories</h3>}
            <button
              className="sider-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <FiChevronLeft /> : <FiChevronRight />}
            </button>
          </div>
          <nav className="sider-nav">
            <button
              className={`sider-link ${!selectedCategory ? "active" : ""}`}
              onClick={() => setSelectedCategory(null)}
            >
              <span className="sider-icon">🏠</span>
              {sidebarOpen && <span className="sider-label">All Products</span>}
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                className={`sider-link ${selectedCategory?._id === cat._id ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                <span className="sider-icon">
                  {cat.image ? (
                    <img src={cat.image} alt={cat.name} />
                  ) : (
                    cat.name[0]
                  )}
                </span>
                {sidebarOpen && <span className="sider-label">{cat.name}</span>}
              </button>
            ))}
          </nav>

          {/* Price filter – only shown when a category is selected */}
          {selectedCategory && sidebarOpen && (
            <div className="price-filter">
              <h4>Filter by Price</h4>
              <div className="price-inputs">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
                <span>–</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
              <button
                className="clear-price-btn"
                onClick={() => {
                  setMinPrice("");
                  setMaxPrice("");
                }}
              >
                Clear
              </button>
            </div>
          )}
        </aside>

        {/* Main content */}
        <main className="main-area">
          {selectedCategory ? (
            <section>
              <div className="sec-header">
                <h2>{selectedCategory.name}</h2>
                <button
                  className="back-link"
                  onClick={() => setSelectedCategory(null)}
                >
                  ← Back to home
                </button>
              </div>
              {catLoading ? (
                <div className="page-loader">
                  <div className="spinner" />
                </div>
              ) : categoryProducts.length === 0 ? (
                <div className="empty-message">
                  No products match this filter.
                </div>
              ) : (
                <div className="prod-grid">
                  {categoryProducts.map((p) => (
                    <ProductCard key={p._id} product={p} />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <>
              {/* Mini hero */}
              <div className="mini-hero">
                <div className="mini-hero-text">
                  <h1>Summer Sale</h1>
                  <p>Up to 40% off</p>
                </div>
                <Link to="/products?sort=popular" className="mini-hero-btn">
                  Shop Now <FiArrowRight />
                </Link>
              </div>

              {/* Flash Deals – grid format */}
              {deals.length > 0 && (
                <div className="block">
                  <h2 className="block-title">⚡ Flash Deals</h2>
                  <div className="prod-grid">
                    {deals.map((p) => (
                      <ProductCard key={p._id} product={p} />
                    ))}
                  </div>
                </div>
              )}

              {/* Trending */}
              {trending.length > 0 && (
                <div className="block">
                  <h2 className="block-title">Trending Now</h2>
                  <div className="prod-grid">
                    {trending.map((p) => (
                      <ProductCard key={p._id} product={p} />
                    ))}
                  </div>
                </div>
              )}

              {/* Promo code bar */}
              <div className="coupon-bar">
                <span>
                  Use code <strong>WELCOME20</strong> for 20% off your first
                  order!
                </span>
                <Link to="/products" className="coupon-link">
                  Shop Now
                </Link>
              </div>

              {/* New Arrivals */}
              {newArrivals.length > 0 && (
                <div className="block">
                  <h2 className="block-title">New Arrivals</h2>
                  <div className="prod-grid">
                    {newArrivals.map((p) => (
                      <ProductCard key={p._id} product={p} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Back to Top button */}
      {showScrollTop && (
        <button className="back-to-top-btn" onClick={scrollToTop}>
          <FiArrowUp />
        </button>
      )}
    </div>
  );
};

export default HomePage;
