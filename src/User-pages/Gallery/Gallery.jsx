import { useEffect, useState } from 'react';
import './Gallery.css';
import axios from 'axios';

const Gallery = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [categories, setCategories] = useState([]);
  const [galleryData, setGalleryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadGalleryPage = async () => {
      try {
        setLoading(true);
        setError("");
        const [galleryRes, categoryRes] = await Promise.all([
          axios.get("http://localhost:5050/api/gallery/getGalleries"),
          axios.get("http://localhost:5050/api/category/public"),
        ]);
        if (active) {
          setGalleryData(galleryRes.data?.data || []);
          setCategories(categoryRes.data?.data || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load gallery images.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadGalleryPage();
    return () => {
      active = false;
    };
  }, []);

  const filtered =
    activeTab === "all"
      ? galleryData
      : galleryData.filter((item) => (item.category || "").toLowerCase() === activeTab);

  return (
    <div className="gallery">
      <div className="gallert-tital">
        <p className='p'>Event Gallery</p>
        <p className='p1'>A selection of our favourite events and celebrations</p>
      </div>
      <hr />

      <div className="tabs">
        <button
          className={activeTab === "all" ? "active" : ""}
          onClick={() => setActiveTab("all")}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            className={activeTab === cat.slug ? "active" : ""}
            onClick={() => setActiveTab(cat.slug)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="gallery-message">Loading gallery...</p>
      ) : error ? (
        <p className="gallery-message gallery-error">{error}</p>
      ) : filtered.length === 0 ? (
        <p className="gallery-message">No images found for this category.</p>
      ) : (
        <div className="gallery-grid">
          {filtered.map((item) => (
            <div className="card" key={item._id}>
              <img src={item.images} alt={item.title} />
              <div className="gallery-card-meta">
                <p>{item.title}</p>
                <span className="gallery-card-badge">{item.category}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Gallery;
