import './AddGallary.css';
import axios from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';

const GALLERY_API = "http://localhost:5050/api/gallery";
const CATEGORY_API = "http://localhost:5050/api/category/public";

const INITIAL_FORM = {
  title: "",
  category: "",
  file: null,
};

function AddGallary() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [galleries, setGalleries] = useState([]);
  const [filterCategory, setFilterCategory] = useState("all");
  const [listLoading, setListLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const fileInputRef = useRef(null);
  const formTopRef = useRef(null);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get(CATEGORY_API);
      setCategories(res.data?.data || []);
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  }, []);

  const fetchGalleries = useCallback(async () => {
    try {
      setListLoading(true);
      const res = await axios.get(`${GALLERY_API}/getGalleries`);
      setGalleries(res.data?.data || []);
    } catch (error) {
      setStatus({
        type: "error",
        message: error.response?.data?.message || "Failed to load gallery images.",
      });
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
    fetchGalleries();
  }, [fetchCategories, fetchGalleries]);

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

    if (!editingId && !formData.file) {
      setStatus({ type: "error", message: "Please choose an image file." });
      return;
    }

    const fd = new FormData();
    fd.append("title", formData.title.trim());
    fd.append("category", formData.category);
    if (formData.file) {
      fd.append("file", formData.file);
    }

    try {
      setSubmitting(true);
      const isEditing = Boolean(editingId);
      const res = isEditing
        ? await axios.put(`${GALLERY_API}/updateGallery/${editingId}`, fd, {
            headers: { Authorization: `Bearer ${token}` },
          })
        : await axios.post(`${GALLERY_API}/addGallery`, fd, {
            headers: { Authorization: `Bearer ${token}` },
          });

      setStatus({
        type: "success",
        message:
          res.data?.message ||
          (isEditing ? "Gallery image updated successfully!" : "Gallery image added successfully!"),
      });
      resetForm();
      await fetchGalleries();
    } catch (error) {
      const apiMsg = error.response?.data?.message;
      const apiErr = error.response?.data?.error;
      setStatus({
        type: "error",
        message: apiErr
          ? `${apiMsg || "Error"}: ${apiErr}`
          : apiMsg || (editingId ? "Failed to update gallery image." : "Upload failed."),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (item) => {
    setStatus({ type: "", message: "" });
    setEditingId(item._id);
    setFormData({
      title: item.title || "",
      category: (item.category || "").toLowerCase(),
      file: null,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDelete = async (id, title) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${title}"?`);
    if (!confirmed) return;

    const token = localStorage.getItem("accessToken");
    if (!token) {
      setStatus({ type: "error", message: "Please sign in as admin first." });
      return;
    }

    try {
      await axios.delete(`${GALLERY_API}/deleteGallery/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStatus({ type: "success", message: "Gallery image deleted successfully." });
      if (editingId === id) {
        resetForm();
      }
      await fetchGalleries();
    } catch (error) {
      const apiMsg = error.response?.data?.message;
      const apiErr = error.response?.data?.error;
      setStatus({
        type: "error",
        message: apiErr ? `${apiMsg || "Error"}: ${apiErr}` : apiMsg || "Failed to delete image.",
      });
    }
  };

  const filteredGalleries =
    filterCategory === "all"
      ? galleries
      : galleries.filter((item) => (item.category || "").toLowerCase() === filterCategory);

  return (
    <div className="gallery-admin-page">
      <div className="post-event-Gallary" ref={formTopRef}>
        <h3 className="form-title">{editingId ? "Edit Gallery Image" : "Add Gallery"}</h3>

        {status.message && (
          <div className={`gallery-status gallery-status-${status.type}`}>
            {status.message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="file-upload">
            <input
              ref={fileInputRef}
              type="file"
              id="galleryFileUpload"
              name="file"
              accept="image/*"
              onChange={handleChange}
              hidden
            />
            <label htmlFor="galleryFileUpload" className="choose-file">
              Choose file
            </label>
            <span className="file-text">
              {formData.file
                ? formData.file.name
                : editingId
                  ? "Keep current image (optional)"
                  : "No file chosen"}
            </span>
            <label htmlFor="galleryFileUpload" className="choose-pic-btn">
              CHOOSE PIC
            </label>
          </div>

          <input
            type="text"
            name="title"
            placeholder="Title*"
            value={formData.title}
            onChange={handleChange}
            className="form-input"
            required
          />

          <div className="select-category">
            <label htmlFor="galleryCategory">Choose Category*:</label>
            <select
              name="category"
              id="galleryCategory"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">-- select --</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="gallery-form-actions">
            <button type="submit" className="submit-btn" disabled={submitting}>
              {submitting
                ? editingId
                  ? "UPDATING..."
                  : "UPLOADING..."
                : editingId
                  ? "UPDATE"
                  : "POST"}
            </button>
            {editingId && (
              <button
                type="button"
                className="gallery-cancel-btn"
                onClick={resetForm}
                disabled={submitting}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Admin Gallery List */}
      <div className="admin-gallery-section">
        <div className="admin-gallery-header">
          <h4>Gallery Images ({filteredGalleries.length})</h4>
          <div className="admin-gallery-tabs">
            <button
              type="button"
              className={filterCategory === "all" ? "gallery-tab active" : "gallery-tab"}
              onClick={() => setFilterCategory("all")}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                className={filterCategory === cat.slug ? "gallery-tab active" : "gallery-tab"}
                onClick={() => setFilterCategory(cat.slug)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {listLoading ? (
          <p className="admin-gallery-message">Loading gallery images...</p>
        ) : filteredGalleries.length === 0 ? (
          <p className="admin-gallery-message">No gallery images found for this category.</p>
        ) : (
          <div className="admin-gallery-grid">
            {filteredGalleries.map((item) => (
              <div className="admin-gallery-card" key={item._id}>
                <img src={item.images} alt={item.title} className="admin-gallery-img" />
                <div className="admin-gallery-info">
                  <p className="admin-gallery-title">{item.title}</p>
                  <span className="admin-gallery-badge">{item.category}</span>
                </div>
                <div className="admin-gallery-actions">
                  <button
                    type="button"
                    className="admin-gallery-edit"
                    onClick={() => handleEdit(item)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="admin-gallery-delete"
                    onClick={() => handleDelete(item._id, item.title)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AddGallary;
