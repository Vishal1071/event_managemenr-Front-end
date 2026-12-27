import { useEffect, useState } from "react";
import axios from "axios";
import "./BookingList.css";

function BookingList() {
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ count: 0, totalTickets: 0, totalRevenue: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;

    const fetchBookings = async () => {
      try {
        setLoading(true);
        setError("");
        const token = localStorage.getItem("accessToken");
        const res = await axios.get("http://localhost:5050/api/booking/getAll", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (active) {
          setBookings(res.data?.data || []);
          setStats({
            count: res.data?.count || 0,
            totalTickets: res.data?.totalTickets || 0,
            totalRevenue: res.data?.totalRevenue || 0,
          });
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load bookings.");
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

  const query = search.trim().toLowerCase();
  const filtered = query
    ? bookings.filter((b) => {
        const snap = b.eventSnapshot || {};
        const u = b.user || {};
        return (
          (b.bookingRef || "").toLowerCase().includes(query) ||
          (b.transactionId || "").toLowerCase().includes(query) ||
          (u.name || "").toLowerCase().includes(query) ||
          (u.email || "").toLowerCase().includes(query) ||
          (snap.title || "").toLowerCase().includes(query) ||
          (snap.category || "").toLowerCase().includes(query)
        );
      })
    : bookings;

  return (
    <div className="admin-bookings-page">
      <div className="admin-booking-stats">
        <div className="booking-stat-card">
          <p className="stat-label">Total Bookings</p>
          <h3>{stats.count}</h3>
        </div>
        <div className="booking-stat-card">
          <p className="stat-label">Total Tickets Sold</p>
          <h3>{stats.totalTickets}</h3>
        </div>
        <div className="booking-stat-card">
          <p className="stat-label">Total Revenue</p>
          <h3>₹{stats.totalRevenue}</h3>
        </div>
      </div>

      <div className="admin-bookings-card">
        <div className="admin-bookings-toolbar">
          <h4>Booked Events ({filtered.length})</h4>
          <input
            type="text"
            placeholder="Search by user, event, booking ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-bookings-search"
          />
        </div>

        {loading ? (
          <p className="admin-bookings-message">Loading bookings...</p>
        ) : error ? (
          <p className="admin-bookings-message admin-bookings-error">{error}</p>
        ) : filtered.length === 0 ? (
          <p className="admin-bookings-message">No bookings found.</p>
        ) : (
          <div className="admin-bookings-table-wrap">
            <table className="admin-bookings-table">
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>User Details</th>
                  <th>Event Details</th>
                  <th>Qty</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Booked On</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => {
                  const u = b.user || {};
                  const snap = b.eventSnapshot || {};
                  return (
                    <tr key={b._id}>
                      <td>
                        <p className="bk-ref">{b.bookingRef}</p>
                        <p className="bk-sub">{b.transactionId}</p>
                      </td>
                      <td>
                        <p className="bk-main">{u.name || "Deleted User"}</p>
                        <p className="bk-sub">{u.email || "-"}</p>
                        {u.phone && <p className="bk-sub">{u.phone}</p>}
                      </td>
                      <td>
                        <div className="bk-event-cell">
                          <img
                            src={snap.imageUrl || "/BG-img.jpg"}
                            alt={snap.title || "Event"}
                            className="bk-event-thumb"
                          />
                          <div>
                            <p className="bk-main">{snap.title}</p>
                            <p className="bk-sub bk-cap">{snap.category}</p>
                            <p className="bk-sub">
                              {snap.startDate}
                              {snap.startTime ? ` • ${snap.startTime}` : ""} — {snap.location}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>{b.quantity}</td>
                      <td><strong>₹{b.totalAmount}</strong></td>
                      <td>
                        <span className="bk-status-paid">{b.paymentStatus}</span>
                      </td>
                      <td className="bk-sub">
                        {new Date(b.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default BookingList;
