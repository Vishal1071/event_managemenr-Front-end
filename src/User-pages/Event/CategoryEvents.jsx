import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Event.css";

function CategoryEvents({ category, heading }) {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await axios.get("http://localhost:5050/api/event/public", {
          params: { category },
        });
        if (active) {
          setEvents(res.data?.data || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load events.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchEvents();
    return () => {
      active = false;
    };
  }, [category]);

  return (
    <section className="category-events-section">
      {heading && <h2 className="category-events-heading">{heading}</h2>}

      {loading ? (
        <p className="category-events-message">Loading events...</p>
      ) : error ? (
        <p className="category-events-message category-events-error">{error}</p>
      ) : events.length === 0 ? (
        <p className="category-events-message">
          No upcoming {category} events yet. Check back soon!
        </p>
      ) : (
        <div className="events-containar">
          {events.map((event) => (
            <div key={event._id} className="event-card">
              <img
                src={event.image?.url || "/BG-img.jpg"}
                alt={event.title}
                className="event-img"
              />
              <div className="event-content">
                <p className="event-date">{event.startDate}</p>
                <h3 className="event-title">{event.title}</h3>
                <p className="event-location">
                  <b>Location:</b> {event.location}
                </p>
                <p className="event-price">
                  <b>Rs.</b> {event.price}
                </p>
                <button
                  onClick={() => navigate(`/events/${category}/details/${event._id}`)}
                  className="event-btn"
                >
                  Book Ticket →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default CategoryEvents;
