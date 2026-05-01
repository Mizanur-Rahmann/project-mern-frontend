import React, { useState, useEffect } from "react";
import { FiPlus, FiTrash2, FiX } from "react-icons/fi";
import API from "../../utils/api";
import toast from "react-hot-toast";
import "../../styles/admin-common.css";
import "./AdminDiscounts.css";

const emptyForm = {
  code: "",
  description: "",
  type: "percentage",
  value: "",
  minOrderAmount: 0,
  maxDiscountAmount: "",
  usageLimit: "",
  endDate: "",
  isActive: true,
};

const AdminDiscounts: React.FC = () => {
  const [discounts, setDiscounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await API.get("/discount");
      setDiscounts(data.discounts);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetch();
  }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.post("/discount", {
        ...form,
        value: Number(form.value),
        minOrderAmount: Number(form.minOrderAmount),
        maxDiscountAmount: form.maxDiscountAmount
          ? Number(form.maxDiscountAmount)
          : undefined,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
      });
      toast.success("Coupon created!");
      setShowModal(false);
      fetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, code: string) => {
    if (!window.confirm(`Delete coupon "${code}"?`)) return;
    try {
      await API.delete(`/discount/${id}`);
      toast.success("Deleted");
      fetch();
    } catch {
      toast.error("Failed");
    }
  };

  return (
    <div className="admin-discounts-new">
      <div className="page-header">
        <h1>Discounts & Coupons</h1>
        <button className="btn-primary" onClick={openCreate}>
          <FiPlus /> Create Coupon
        </button>
      </div>

      <div className="table-card">
        {loading ? (
          <div className="page-loader">
            <div className="spinner" />
          </div>
        ) : (
          <table className="base-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Type</th>
                <th>Value</th>
                <th>Min Order</th>
                <th>Used</th>
                <th>Expires</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {discounts.map((d) => (
                <tr key={d._id}>
                  <td className="bold primary">{d.code}</td>
                  <td>
                    <span className="badge badge-info">{d.type}</span>
                  </td>
                  <td className="bold">
                    {d.type === "percentage" ? `${d.value}%` : `৳${d.value}`}
                  </td>
                  <td>৳{d.minOrderAmount}</td>
                  <td>
                    {d.usageCount} {d.usageLimit ? `/ ${d.usageLimit}` : "/ ∞"}
                  </td>
                  <td
                    className={
                      new Date(d.endDate) < new Date() ? "text-danger" : ""
                    }
                  >
                    {new Date(d.endDate).toLocaleDateString("en-BD")}
                  </td>
                  <td>
                    <span
                      className={`badge ${d.isActive && new Date(d.endDate) > new Date() ? "badge-success" : "badge-danger"}`}
                    >
                      {d.isActive && new Date(d.endDate) > new Date()
                        ? "Active"
                        : "Expired"}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn-outline btn-sm"
                      onClick={() => handleDelete(d._id, d.code)}
                    >
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))}
              {discounts.length === 0 && (
                <tr>
                  <td colSpan={8} className="no-data">
                    No coupons yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Coupon</h2>
              <button
                className="close-modal"
                onClick={() => setShowModal(false)}
              >
                <FiX />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Coupon Code *</label>
                <input
                  className="form-control"
                  value={form.code}
                  onChange={(e) =>
                    setForm({ ...form, code: e.target.value.toUpperCase() })
                  }
                  placeholder="e.g. SAVE20"
                  required
                  style={{ textTransform: "uppercase" }}
                />
              </div>
              <div className="form-group">
                <label>Type *</label>
                <select
                  className="form-control"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (BDT)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Value *</label>
                <input
                  className="form-control"
                  type="number"
                  min="0"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  placeholder={
                    form.type === "percentage" ? "e.g. 20" : "e.g. 100"
                  }
                  required
                />
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "16px",
                }}
              >
                <div className="form-group">
                  <label>Min Order (BDT)</label>
                  <input
                    className="form-control"
                    type="number"
                    min="0"
                    value={form.minOrderAmount}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        minOrderAmount: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Max Discount (BDT)</label>
                  <input
                    className="form-control"
                    type="number"
                    min="0"
                    value={form.maxDiscountAmount}
                    onChange={(e) =>
                      setForm({ ...form, maxDiscountAmount: e.target.value })
                    }
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Usage Limit</label>
                <input
                  className="form-control"
                  type="number"
                  min="1"
                  value={form.usageLimit}
                  onChange={(e) =>
                    setForm({ ...form, usageLimit: e.target.value })
                  }
                  placeholder="Unlimited"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <input
                  className="form-control"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>Expiry Date *</label>
                <input
                  className="form-control"
                  type="date"
                  value={form.endDate}
                  onChange={(e) =>
                    setForm({ ...form, endDate: e.target.value })
                  }
                  required
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? "Creating..." : "Create Coupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDiscounts;
