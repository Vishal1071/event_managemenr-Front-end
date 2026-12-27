import './EventPost.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';

const API_BASE = "http://localhost:5050/api/event";
const CATEGORY_API_BASE = "http://localhost:5050/api/category";

const INITIAL_FORM = {
  title: "",
  startDate: "",
  endDate: "",
  startTime: "",
  endTime: "",
  price: "",
  category: "",
  location: "",
  description: "",
  file: null,
};

function EventPost() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const fileInputRef = useRef(null);
  const formTopRef = useRef(null);

  const fetchEvents = useCallback(async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setListError("Please sign in as admin to view events.");
      setListLoading(false);
      return;
    }

    try {
      setListLoading(true);
      setListError("");
      const res = await axios.get(`${API_BASE}/getAll`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEvents(res.data?.data || []);
    } catch (error) {
      setListError(error.response?.data?.message || "Failed to load events.");
    } finally {
      setListLoading(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get(`${CATEGORY_API_BASE}/public`);
      setCategories(res.data?.data || []);
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
    fetchCategories();
  }, [fetchEvents, fetchCategories]);

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setEditingId(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle change for inputs
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  // Submit create or update
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    const token = localStorage.getItem("accessToken");
    if (!token) {
      setStatus({ type: "error", message: "Please sign in as admin first." });
      return;
    }

    const fd = new FormData();
    fd.append("title", formData.title.trim());
    fd.append("startDate", formData.startDate);
    fd.append("endDate", formData.endDate);
    fd.append("startTime", formData.startTime);
    fd.append("endTime", formData.endTime);
    fd.append("price", formData.price);
    fd.append("category", formData.category);
    fd.append("location", formData.location.trim());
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
          (isEditing ? "Event updated successfully!" : "Event created successfully!"),
      });
      resetForm();
      await fetchEvents();
    } catch (error) {
      const apiMsg = error.response?.data?.message;
      const apiErr = error.response?.data?.error;
      setStatus({
        type: "error",
        message: apiErr
          ? `${apiMsg || "Error"}: ${apiErr}`
          : apiMsg || (editingId ? "Failed to update event." : "Failed to create event."),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (event) => {
    setStatus({ type: "", message: "" });
    setEditingId(event._id);
    setFormData({
      title: event.title || "",
      startDate: event.startDate || "",
      endDate: event.endDate || "",
      startTime: event.startTime || "",
      endTime: event.endTime || "",
      price: event.price ?? "",
      category: (event.category || "").toLowerCase(),
      location: event.location || "",
      description: event.description || "",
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
      await axios.delete(`${API_BASE}/delete/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStatus({ type: "success", message: "Event deleted successfully." });
      if (editingId === id) {
        resetForm();
      }
      await fetchEvents();
    } catch (error) {
      setStatus({
        type: "error",
        message: error.response?.data?.message || "Failed to delete event.",
      });
    }
  };

  const filteredEvents =
    filterCategory === "all"
      ? events
      : events.filter((ev) => (ev.category || "").toLowerCase() === filterCategory);

  return (
    <div className="event-admin-page">
      <div className="post-event-container" ref={formTopRef}>
        <h3 className="form-title">{editingId ? "Edit Event" : "Post Event"}</h3>

        {status.message && (
          <div className={`event-status event-status-${status.type}`}>
            {status.message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* File Upload */}
          <div className="file-upload">
            <input
              ref={fileInputRef}
              type="file"
              id="fileUpload"
              name="file"
              accept="image/*"
              onChange={handleChange}
              hidden
            />
            <label htmlFor="fileUpload" className="choose-file">
              Choose file
            </label>
            <span className="file-text">
              {formData.file
                ? formData.file.name
                : editingId
                  ? "Keep current image (optional)"
                  : "No file chosen"}
            </span>
            <button
              type="button"
              className="choose-pic-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              CHOOSE PIC
            </button>
          </div>

          {/* Title */}
          <input
            type="text"
            name="title"
            placeholder="Title*"
            value={formData.title}
            onChange={handleChange}
            className="form-input"
            required
          />

          {/* Start Date */}
          <div className="input-with-icon">
            <label htmlFor="startDate" className="event-field-label">Start Date*</label>
            <input
              id="startDate"
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>

          {/* End Date */}
          <div className="input-with-icon">
            <label htmlFor="endDate" className="event-field-label">End Date</label>
            <input
              id="endDate"
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          {/* Start Time */}
          <div className="input-with-icon">
            <label htmlFor="startTime" className="event-field-label">Start Time</label>
            <input
              id="startTime"
              type="time"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          {/* End Time */}
          <div className="input-with-icon">
            <label htmlFor="endTime" className="event-field-label">End Time</label>
            <input
              id="endTime"
              type="time"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          {/* Price */}
          <input
            type="number"
            name="price"
            placeholder="Price*"
            min="0"
            step="any"
            value={formData.price}
            onChange={handleChange}
            className="form-input"
            required
          />

          {/* Category */}
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="form-input"
            required
          >
            <option value="">Select Category*</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Location */}
          <input
            type="text"
            name="location"
            placeholder="Location*"
            value={formData.location}
            onChange={handleChange}
            className="form-input"
            required
          />

          {/* Description */}
          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            className="form-input textarea"
          ></textarea>

          {/* Submit / Cancel Buttons */}
          <div className="event-form-actions">
            <button type="submit" className="submit-btn" disabled={submitting}>
              {submitting
                ? editingId
                  ? "UPDATING..."
                  : "POSTING..."
                : editingId
                  ? "UPDATE EVENT"
                  : "POST"}
            </button>
            {editingId && (
              <button
                type="button"
                className="cancel-edit-btn"
                onClick={resetForm}
                disabled={submitting}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Admin Event List */}
      <div className="admin-events-section">
        <div className="admin-events-header">
          <h4>All Events ({filteredEvents.length})</h4>
          <div className="admin-event-tabs">
            <button
              type="button"
              className={filterCategory === "all" ? "event-tab active" : "event-tab"}
              onClick={() => setFilterCategory("all")}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                className={filterCategory === cat.slug ? "event-tab active" : "event-tab"}
                onClick={() => setFilterCategory(cat.slug)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {listLoading ? (
          <p className="admin-events-message">Loading events...</p>
        ) : listError ? (
          <p className="admin-events-message admin-events-error">{listError}</p>
        ) : filteredEvents.length === 0 ? (
          <p className="admin-events-message">No events found for this category.</p>
        ) : (
          <div className="admin-events-table-wrap">
            <table className="admin-events-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Location</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((ev) => (
                  <tr key={ev._id}>
                    <td>
                      <img
                        src={ev.image?.url || "/BG-img.jpg"}
                        alt={ev.title}
                        className="admin-event-thumb"
                      />
                    </td>
                    <td>{ev.title}</td>
                    <td>
                      <span className="admin-event-badge">
                        {ev.category}
                      </span>
                    </td>
                    <td>
                      {ev.startDate}
                      {ev.startTime ? ` • ${ev.startTime}` : ""}
                    </td>
                    <td>{ev.location}</td>
                    <td>₹{ev.price}</td>
                    <td>
                      <div className="admin-event-actions">
                        <button
                          type="button"
                          className="admin-btn-edit"
                          onClick={() => handleEdit(ev)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-btn-delete"
                          onClick={() => handleDelete(ev._id, ev.title)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default EventPost;
