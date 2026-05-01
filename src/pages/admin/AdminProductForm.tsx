import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FiSave,
  FiArrowLeft,
  FiPlus,
  FiTrash2,
  FiUploadCloud,
} from "react-icons/fi";
import API from "../../utils/api";
import toast from "react-hot-toast";
import "./AdminProductForm.css";
import "../../styles/admin-common.css";

const AdminProductForm: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [imageUploading, setImageUploading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    shortDescription: "",
    price: "",
    discountPrice: "",
    category: "",
    brand: "",
    stock: "",
    tags: "",
    isFeatured: false,
    isTrending: false,
    isPreOrder: false,
    preOrderNote: "",
    offerLabel: "",
    weight: "",
    images: [] as any[],
  });

  const [variants, setVariants] = useState<any[]>([]);

  useEffect(() => {
    API.get("/categories")
      .then(({ data }) => setCategories(data.categories))
      .catch(() => {});
    if (isEdit) {
      setLoading(true);
      API.get(`/products/${id}`)
        .then(({ data }) => {
          const p = data.product;
          setForm({
            name: p.name || "",
            description: p.description || "",
            shortDescription: p.shortDescription || "",
            price: p.price || "",
            discountPrice: p.discountPrice || "",
            category: p.category?._id || "",
            brand: p.brand || "",
            stock: p.stock || "",
            tags: p.tags?.join(", ") || "",
            isFeatured: p.isFeatured,
            isTrending: p.isTrending,
            isPreOrder: p.isPreOrder,
            preOrderNote: p.preOrderNote || "",
            offerLabel: p.offerLabel || "",
            weight: p.weight || "",
            images: p.images || [],
          });
          setVariants(p.variants || []);
        })
        .catch(() => navigate("/admin/products"))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit, navigate]);

  // Drag & drop handlers
  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length) await uploadFiles(files);
  }, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files?.length) await uploadFiles(files);
  };

  const uploadFiles = async (files: FileList) => {
    setImageUploading(true);
    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append("images", f));
    try {
      const { data } = await API.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...data.images],
      }));
      toast.success("Images uploaded!");
    } catch (err) {
      toast.error("Image upload failed. Check Cloudinary.");
    } finally {
      setImageUploading(false);
    }
  };

  const removeImage = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const addVariant = () =>
    setVariants((prev) => [
      ...prev,
      { size: "", color: "", weight: "", sku: "", stock: 0, price: "" },
    ]);
  const updateVariant = (idx: number, field: string, val: any) =>
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, [field]: val } : v)),
    );
  const removeVariant = (idx: number) =>
    setVariants((prev) => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        variants,
        price: Number(form.price),
        discountPrice: Number(form.discountPrice) || 0,
        stock: Number(form.stock),
        weight: form.weight ? Number(form.weight) : undefined,
      };
      if (isEdit) {
        await API.put(`/products/${id}`, payload);
        toast.success("Product updated!");
      } else {
        await API.post("/products", payload);
        toast.success("Product created!");
      }
      navigate("/admin/products");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to save");
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string, val: any) =>
    setForm((prev) => ({ ...prev, [field]: val }));

  if (loading && isEdit)
    return (
      <div className="page-loader">
        <div className="spinner" />
      </div>
    );

  return (
    <div className="admin-product-form-new">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <button
          className="btn-outline"
          onClick={() => navigate("/admin/products")}
        >
          <FiArrowLeft />
        </button>
        <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "#111" }}>
          {isEdit ? "Edit Product" : "Add New Product"}
        </h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 24,
            alignItems: "start",
          }}
        >
          {/* Left Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="form-card">
              <h3>Basic Information</h3>
              <div className="form-group">
                <label>Product Name *</label>
                <input
                  className="form-control"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Short Description</label>
                <input
                  className="form-control"
                  value={form.shortDescription}
                  onChange={(e) => set("shortDescription", e.target.value)}
                  placeholder="One-liner description"
                />
              </div>
              <div className="form-group">
                <label>Full Description *</label>
                <textarea
                  className="form-control"
                  rows={5}
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  required
                />
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                }}
              >
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    className="form-control"
                    value={form.category}
                    onChange={(e) => set("category", e.target.value)}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Brand</label>
                  <input
                    className="form-control"
                    value={form.brand}
                    onChange={(e) => set("brand", e.target.value)}
                    placeholder="e.g. Samsung"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Tags (comma separated)</label>
                <input
                  className="form-control"
                  value={form.tags}
                  onChange={(e) => set("tags", e.target.value)}
                  placeholder="electronics, mobile"
                />
              </div>
            </div>

            <div className="form-card">
              <h3>Pricing & Stock</h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                }}
              >
                <div className="form-group">
                  <label>Price (BDT) *</label>
                  <input
                    className="form-control"
                    type="number"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => set("price", e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Discount Price (BDT)</label>
                  <input
                    className="form-control"
                    type="number"
                    step="0.01"
                    value={form.discountPrice}
                    onChange={(e) => set("discountPrice", e.target.value)}
                  />
                </div>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                }}
              >
                <div className="form-group">
                  <label>Stock Qty *</label>
                  <input
                    className="form-control"
                    type="number"
                    value={form.stock}
                    onChange={(e) => set("stock", e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Weight (gm)</label>
                  <input
                    className="form-control"
                    type="number"
                    value={form.weight}
                    onChange={(e) => set("weight", e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Offer Label</label>
                <input
                  className="form-control"
                  value={form.offerLabel}
                  onChange={(e) => set("offerLabel", e.target.value)}
                  placeholder="e.g. Buy 2 Get 1 Free"
                />
              </div>
            </div>

            <div className="form-card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <h3>Variants (Size/Color)</h3>
                <button
                  type="button"
                  className="btn-outline btn-sm"
                  onClick={addVariant}
                >
                  <FiPlus /> Add Variant
                </button>
              </div>
              {variants.map((v, i) => (
                <div key={i} className="variant-row">
                  <div className="variant-inputs">
                    <input
                      className="form-control"
                      placeholder="Size"
                      value={v.size}
                      onChange={(e) => updateVariant(i, "size", e.target.value)}
                    />
                    <input
                      className="form-control"
                      placeholder="Color"
                      value={v.color}
                      onChange={(e) =>
                        updateVariant(i, "color", e.target.value)
                      }
                    />
                    <input
                      className="form-control"
                      type="number"
                      placeholder="Stock"
                      value={v.stock}
                      onChange={(e) =>
                        updateVariant(i, "stock", e.target.value)
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className="btn-outline btn-sm"
                    onClick={() => removeVariant(i)}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              ))}
              {variants.length === 0 && (
                <p className="muted">No variants added.</p>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="form-card">
              <h3>Product Images</h3>
              <div
                className="dropzone"
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => document.getElementById("fileInput")?.click()}
              >
                <FiUploadCloud size={32} />
                <p>
                  {imageUploading
                    ? "Uploading..."
                    : "Drag & drop images or click to browse"}
                </p>
                <p className="muted">PNG, JPG up to 5MB each</p>
                <input
                  id="fileInput"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileSelect}
                  style={{ display: "none" }}
                  disabled={imageUploading}
                />
              </div>
              {form.images.length > 0 && (
                <div className="image-preview-grid">
                  {form.images.map((img, i) => (
                    <div key={i} className="preview-item">
                      <img src={img.url} alt="" />
                      <button
                        type="button"
                        className="remove-img-btn"
                        onClick={() => removeImage(i)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="form-card">
              <h3>Settings</h3>
              {[
                {
                  key: "isFeatured",
                  label: "Featured Product",
                  desc: "Show in featured section on homepage",
                },
                {
                  key: "isTrending",
                  label: "Trending Product",
                  desc: "Show in trending slider",
                },
                {
                  key: "isPreOrder",
                  label: "Pre-Order Only",
                  desc: "Mark as pre-order item",
                },
              ].map((opt) => (
                <label key={opt.key} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={Boolean(form[opt.key as keyof typeof form])}
                    onChange={(e) => set(opt.key, e.target.checked)}
                  />
                  <div>
                    <strong>{opt.label}</strong>
                    <p>{opt.desc}</p>
                  </div>
                </label>
              ))}
              {form.isPreOrder && (
                <div className="form-group" style={{ marginTop: 16 }}>
                  <label>Pre-Order Note</label>
                  <input
                    className="form-control"
                    value={form.preOrderNote}
                    onChange={(e) => set("preOrderNote", e.target.value)}
                    placeholder="e.g. Available in 2 weeks"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary btn-lg btn-block"
              disabled={loading}
            >
              <FiSave />{" "}
              {loading
                ? "Saving..."
                : isEdit
                  ? "Update Product"
                  : "Create Product"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AdminProductForm;
