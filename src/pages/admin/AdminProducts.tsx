import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiTrendingUp,
} from "react-icons/fi";
import API from "../../utils/api";
import toast from "react-hot-toast";
import "./AdminProducts.css";
import "../../styles/admin-common.css";

const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchProducts = async (kw = search) => {
    setLoading(true);
    try {
      const { data } = await API.get(`/products?limit=50&keyword=${kw}`);
      setProducts(data.products);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await API.delete(`/products/${id}`);
      toast.success("Deleted");
      fetchProducts();
    } catch {
      toast.error("Failed");
    }
  };

  const handleToggleTrending = async (id: string, current: boolean) => {
    try {
      await API.put(`/products/${id}`, { isTrending: !current });
      toast.success("Updated");
      fetchProducts();
    } catch {
      toast.error("Failed");
    }
  };

  return (
    <div className="admin-products-new">
      <div className="page-header">
        <h1>Products</h1>
        <Link to="/admin/products/new" className="btn-primary">
          <FiPlus /> Add Product
        </Link>
      </div>

      <div className="search-bar-card">
        <form onSubmit={handleSearch} className="search-form">
          <FiSearch />
          <input
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>
      </div>

      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
        </div>
      ) : (
        <div className="products-card-grid">
          {products.length === 0 && (
            <p className="no-data">No products found.</p>
          )}
          {products.map((p) => (
            <div key={p._id} className="product-item-card">
              <div className="product-card-img">
                <img
                  src={p.images?.[0]?.url || "https://via.placeholder.com/200"}
                  alt={p.name}
                />
                {p.isTrending && (
                  <span className="trending-chip">
                    <FiTrendingUp /> Trending
                  </span>
                )}
              </div>
              <div className="product-card-body">
                <h3>{p.name}</h3>
                <p className="category">
                  {p.category?.name || "Uncategorized"}
                </p>
                <div className="price-stock">
                  <span className="price">
                    ৳{(p.discountPrice || p.price).toLocaleString()}
                  </span>
                  <span
                    className={`stock ${p.stock === 0 ? "out" : p.stock <= 5 ? "low" : ""}`}
                  >
                    {p.stock === 0 ? "Out of stock" : `${p.stock} in stock`}
                  </span>
                </div>
                <div className="card-actions">
                  <Link
                    to={`/admin/products/${p._id}/edit`}
                    className="btn-outline btn-sm"
                  >
                    <FiEdit2 />
                  </Link>
                  <button
                    className="btn-outline btn-sm"
                    onClick={() => handleDelete(p._id, p.name)}
                  >
                    <FiTrash2 />
                  </button>
                  <button
                    className="btn-outline btn-sm"
                    onClick={() => handleToggleTrending(p._id, p.isTrending)}
                  >
                    {p.isTrending ? "Unmark" : "Trend"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
