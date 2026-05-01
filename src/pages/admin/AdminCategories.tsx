import React, { useState, useEffect } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiX } from "react-icons/fi";
import API from "../../utils/api";
import toast from "react-hot-toast";
import "../../styles/admin-common.css";
import "./AdminCategories.css";

const emptyForm = {
  name: "",
  description: "",
  parent: "",
  discount: 0,
  isActive: true,
};

const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await API.get("/categories");
      setCategories(data.categories);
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
    setEditId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (cat: any) => {
    setEditId(cat._id);
    setForm({
      name: cat.name,
      description: cat.description || "",
      parent: cat.parent?._id || "",
      discount: cat.discount || 0,
      isActive: cat.isActive,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await API.put(`/categories/${editId}`, form);
        toast.success("Category updated!");
      } else {
        await API.post("/categories", form);
        toast.success("Category created!");
      }
      setShowModal(false);
      fetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await API.delete(`/categories/${id}`);
      toast.success("Deleted");
      fetch();
    } catch {
      toast.error("Failed");
    }
  };

  return (
    <div className="admin-categories-new">
      <div className="page-header">
        <h1>Categories</h1>
        <button className="btn-primary" onClick={openCreate}>
          <FiPlus /> Add Category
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
                <th>Name</th>
                <th>Parent</th>
                <th>Discount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c._id}>
                  <td className="bold">{c.name}</td>
                  <td className="muted">{c.parent?.name || "—"}</td>
                  <td>
                    {c.discount > 0 ? (
                      <span className="badge badge-warning">
                        {c.discount}% OFF
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    <span
                      className={`badge ${c.isActive ? "badge-success" : "badge-danger"}`}
                    >
                      {c.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button
                        className="btn-outline btn-sm"
                        onClick={() => openEdit(c)}
                      >
                        <FiEdit2 />
                      </button>
                      <button
                        className="btn-outline btn-sm"
                        onClick={() => handleDelete(c._id, c.name)}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={5} className="no-data">
                    No categories yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editId ? "Edit Category" : "New Category"}</h2>
              <button
                className="close-modal"
                onClick={() => setShowModal(false)}
              >
                <FiX />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Category Name *</label>
                <input
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Parent Category</label>
                <select
                  className="form-control"
                  value={form.parent}
                  onChange={(e) => setForm({ ...form, parent: e.target.value })}
                >
                  <option value="">None (Top Level)</option>
                  {categories
                    .filter((c) => c._id !== editId)
                    .map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                </select>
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
                <label>Discount (%)</label>
                <input
                  className="form-control"
                  type="number"
                  min="0"
                  max="100"
                  value={form.discount}
                  onChange={(e) =>
                    setForm({ ...form, discount: Number(e.target.value) })
                  }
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
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
