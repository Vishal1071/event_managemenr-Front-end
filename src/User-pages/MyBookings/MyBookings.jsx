import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./MyBookings.css";

function MyBookings() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchBookings = async () => {
      try {
        setLoading(true);
        setError("");
        const token = localStorage.getItem("accessToken");
        const res = await axios.get("http://localhost:5050/api/booking/myBookings", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (active) {
          setBookings(res.data?.data || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load your bookings.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchBookings();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="my-bookings-page">
      <div className="my-bookings-header">
        <h2>My Bookings</h2>
        <p>View all your confirmed event tickets and payment details</p>
      </div>

      {loading ? (
        <p className="my-bookings-message">Loading your bookings...</p>
      ) : error ? (
        <p className="my-bookings-message my-bookings-error">{error}</p>
      ) : bookings.length === 0 ? (
        <div className="my-bookings-empty">
          <p>You haven&apos;t booked any events yet.</p>
          <button onClick={() => navigate("/")}>Explore Events</button>
        </div>
      ) : (
        <div className="my-bookings-list">
          {bookings.map((b) => {
            const snap = b.eventSnapshot || {};
            const category = (snap.category || "cricket").toLowerCase();
            return (
              <div className="booking-card" key={b._id}>
                <img
                  src={snap.imageUrl || "/BG-img.jpg"}
                  alt={snap.title || "Event"}
                  className="booking-card-img"
                />
                <div className="booking-card-body">
                  <div className="booking-card-top">
                    <h3>{snap.title}</h3>
                    <div className="booking-badges">
                      <span className="booking-badge badge-category">{snap.category}</span>
                      <span className="booking-badge badge-paid">{b.paymentStatus}</span>
                      <span className="booking-badge badge-confirmed">{b.bookingStatus}</span>
                    </div>
                  </div>

                  <div className="booking-card-meta">
                    <p><strong>Booking ID:</strong> {b.bookingRef}</p>
                    <p><strong>Transaction ID:</strong> {b.transactionId}</p>
                    <p>
                      <strong>Event Date:</strong> {snap.startDate}
                      {snap.startTime ? ` • ${snap.startTime}` : ""}
                    </p>
                    <p><strong>Location:</strong> {snap.location}</p>
                    <p><strong>Tickets:</strong> {b.quantity}</p>
                    <p><strong>Total Paid:</strong> ₹{b.totalAmount}</p>
                    <p>
                      <strong>Booked On:</strong>{" "}
                      {new Date(b.createdAt).toLocaleString()}
                    </p>
                  </div>

                  {b.event && (
                    <button
                      className="booking-view-btn"
                      onClick={() => navigate(`/events/${category}/details/${b.event}`)}
                    >
                      View Event Details →
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyBookings;
