import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "./Event.css";
import CategoryEvents from "./CategoryEvents";

function DynamicEventPage() {
  const { category } = useParams();
  const [categoryInfo, setCategoryInfo] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchCategory = async () => {
      try {
        const res = await axios.get("http://localhost:5050/api/category/public");
        const list = res.data?.data || [];
        const match = list.find(
          (cat) => (cat.slug || "").toLowerCase() === (category || "").toLowerCase()
        );
        if (active) {
          setCategoryInfo(match || null);
        }
      } catch (err) {
        console.error("Failed to load category info:", err);
      }
    };
    fetchCategory();
    return () => {
      active = false;
    };
  }, [category]);

  const displayName =
    categoryInfo?.name ||
    (category ? category.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "Events");

  return (
    <div className="wedding">
      <div className="wedding-img">
        <img
          src={categoryInfo?.image?.url || "/BG-img.jpg"}
          alt={displayName}
          width="100%"
        />
      </div>

      <div className="wediing-text">
        <h2>FEW WORDS ABOUT</h2>
        <div className="wed-im">
          <h1>{displayName} Events</h1>
        </div>
        <h1 className="h1">_________________</h1>
        <div className="wedd-text">
          <p>
            {categoryInfo?.description ||
              `Explore upcoming ${displayName.toLowerCase()} events organized by HARMONI Event Management.`}
          </p>
        </div>
      </div>

      <CategoryEvents category={category} heading={`Upcoming ${displayName} Events`} />
    </div>
  );
}

export default DynamicEventPage;
