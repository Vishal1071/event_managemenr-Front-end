import './PostCategory.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { MdDeleteForever, MdEdit } from "react-icons/md";

const API_BASE = "http://localhost:5050/api/category";

const INITIAL_FORM = {
  name: "",
  description: "",
  file: null,
};

function PostCategory() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const fileInputRef = useRef(null);
  const formTopRef = useRef(null);

  const fetchCategories = useCallback(async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setStatus({ type: "error", message: "Please sign in as admin first." });
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/getAll`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCategories(res.data?.data || []);
    } catch (error) {
      setStatus({
        type: "error",
        message: error.response?.data?.message || "Failed to load categories.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setEditingId(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    const token = localStorage.getItem("accessToken");
    if (!token) {
      setStatus({ type: "error", message: "Please sign in as admin first." });
      return;
    }

    const fd = new FormData();
    fd.append("name", formData.name.trim());
    fd.append("description", formData.description.trim());
    if (formData.file) {
      fd.append("file", formData.file);
    }

    try {
      setSubmitting(true);
      const isEditing = Boolean(editingId);
      const res = isEditing
        ? await axios.put(`${API_BASE}/update/${editingId}`, fd, {
            headers: { Authorization: `Bearer ${token}` },
          })
        : await axios.post(`${API_BASE}/create`, fd, {
            headers: { Authorization: `Bearer ${token}` },
          });

      setStatus({
        type: "success",
        message:
          res.data?.message ||
          (isEditing ? "Category updated successfully!" : "Category created successfully!"),
      });
      resetForm();
      await fetchCategories();
    } catch (error) {
      const apiMsg = error.response?.data?.message;
      const apiErr = error.response?.data?.error;
      setStatus({
        type: "error",
        message: apiErr
          ? `${apiMsg || "Error"}: ${apiErr}`
          : apiMsg || (editingId ? "Failed to update category." : "Failed to create category."),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (category) => {
    setStatus({ type: "", message: "" });
    setEditingId(category._id);
    setFormData({
      name: category.name || "",
      description: category.description || "",
      file: null,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(`Are you sure you want to delete category "${name}"?`);
    if (!confirmed) return;

    const token = localStorage.getItem("accessToken");
    if (!token) {
      setStatus({ type: "error", message: "Please sign in as admin first." });
      return;
    }

    try {
      await axios.delete(`${API_BASE}/delete/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStatus({ type: "success", message: "Category deleted successfully." });
      if (editingId === id) {
        resetForm();
      }
      await fetchCategories();
    } catch (error) {
      setStatus({
        type: "error",
        message: error.response?.data?.message || "Failed to delete category.",
      });
    }
  };

  return (
    <div className="category-admin-page">
      <div className="post-event-Category" ref={formTopRef}>
        <h3 className="form-title">{editingId ? "Edit Category" : "Post Category"}</h3>

        {status.message && (
          <div className={`category-status category-status-${status.type}`}>
            {status.message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="file-upload">
            <input
              ref={fileInputRef}
              type="file"
              id="categoryFileUpload"
              name="file"
              accept="image/*"
              onChange={handleChange}
              hidden
            />
            <label htmlFor="categoryFileUpload" className="choose-file">
              Choose file
            </label>
            <span className="file-text">
              {formData.file
                ? formData.file.name
                : editingId
                  ? "Keep current image (optional)"
                  : "No file chosen"}
            </span>
            <label htmlFor="categoryFileUpload" className="choose-pic-btn">
              CHOOSE PIC
            </label>
          </div>

          <input
            type="text"
            name="name"
            placeholder="Category Name*"
            value={formData.name}
            onChange={handleChange}
            className="form-input"
            required
          />

          <textarea
            name="description"
            placeholder="Short Description (optional)"
            value={formData.description}
            onChange={handleChange}
            className="form-input textarea"
          />

          <div className="category-form-actions">
            <button type="submit" className="submit-btn" disabled={submitting}>
              {submitting
                ? editingId
                  ? "UPDATING..."
                  : "POSTING..."
                : editingId
                  ? "UPDATE"
                  : "POST"}
            </button>
            {editingId && (
              <button
                type="button"
                className="category-cancel-btn"
                onClick={resetForm}
                disabled={submitting}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="cetegory-list">
        <div className="event-list-tital">
          <div className="heding"><p>No</p></div>
          <div className="heding"><p>Image</p></div>
          <div className="heding"><p>Name</p></div>
          <div className="heding"><p>Slug</p></div>
          <div className="heding"><p>Actions</p></div>
        </div>

        <div className="Event-list">
          {loading ? (
            <p className="category-list-message">Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="category-list-message">No categories found.</p>
          ) : (
            categories.map((cat, index) => (
              <div key={cat._id} className="Event-info">
                <div className="category-name">
                  <p>{index + 1}</p>
                </div>
                <div className="category-name">
                  <img
                    src={cat.image?.url || "/BG-img.jpg"}
                    alt={cat.name}
                  />
                </div>
                <div className="category-name">
                  <p>{cat.name}</p>
                </div>
                <div className="category-name">
                  <p className="category-slug">{cat.slug}</p>
                </div>
                <div className="category-name category-actions">
                  <button
                    type="button"
                    className="icon-btn edit-icon"
                    title="Edit category"
                    onClick={() => handleEdit(cat)}
                  >
                    <MdEdit />
                  </button>
                  <button
                    type="button"
                    className="icon-btn delete-icon"
                    title="Delete category"
                    onClick={() => handleDelete(cat._id, cat.name)}
                  >
                    <MdDeleteForever />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default PostCategory;
