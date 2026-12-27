import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../../Context/AuthContext'
import './Event.css'

function Details() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Booking & payment modal state
  const [modalStep, setModalStep] = useState(null); // null | "summary" | "payment" | "success" | "failed"
  const [quantity, setQuantity] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);
  const [paymentMessage, setPaymentMessage] = useState("");

  useEffect(() => {
    let active = true;

    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await axios.get(`http://localhost:5050/api/event/public/${id}`);
        if (active) {
          setEvent(res.data?.data || null);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Event not found.");
          setEvent(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchEvent();
    return () => {
      active = false;
    };
  }, [id]);

  const handleBookNowClick = () => {
    const token = localStorage.getItem("accessToken");
    if (!user || !token) {
      alert("Please sign in to book this event.");
      navigate("/signin");
      return;
    }
    setQuantity(1);
    setBookingResult(null);
    setPaymentMessage("");
    setModalStep("summary");
  };

  const closeModal = () => {
    if (processing) return;
    setModalStep(null);
  };

  const handlePaymentChoice = async (status) => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setModalStep(null);
      navigate("/signin");
      return;
    }

    try {
      setProcessing(true);
      const res = await axios.post(
        "http://localhost:5050/api/booking/create",
        {
          eventId: event._id,
          quantity,
          paymentStatus: status,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setBookingResult(res.data?.data || null);
      setPaymentMessage(res.data?.message || "Event booked successfully!");
      setModalStep("success");
    } catch (err) {
      setPaymentMessage(
        err.response?.data?.message || "Payment failed. Booking was not completed."
      );
      setModalStep("failed");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className='event-detail-main'>
        <div className="events-details">
          <p className="category-events-message">Loading event details...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className='event-detail-main'>
        <div className="events-details">
          <p className="category-events-message category-events-error">
            {error || "Event not found."}
          </p>
          <div className="event-detail-actions">
            <button className='event-btn' onClick={() => navigate(-1)}>Go Back</button>
          </div>
        </div>
      </div>
    );
  }

  const totalAmount = Number(event.price || 0) * quantity;

  return (
    <div className='event-detail-main'>
      <div className="events-details">
        <img
          src={event.image?.url || "/BG-img.jpg"}
          alt={event.title}
          className="event-banner"
        />
        <h1>{event.title.toUpperCase()}</h1>
        <p><strong>₹{event.price}</strong> per ticket</p>
        <p className="event-detail-category">
          <strong>Category:</strong> {event.category}
        </p>
        {event.description && <p>{event.description}</p>}

        <div className="event-detail-actions">
          <button className='event-btn' onClick={handleBookNowClick}>
            Book now
          </button>
        </div>

        <h3>When and Where</h3>
        <div className="date-time">
          <div>
            <p><strong>Start Date:</strong> {event.startDate}</p>
            {event.startTime && <p><strong>Start Time:</strong> {event.startTime}</p>}
          </div>
          <div>
            {event.endDate && <p><strong>End Date:</strong> {event.endDate}</p>}
            {event.endTime && <p><strong>End Time:</strong> {event.endTime}</p>}
          </div>
        </div>

        <p><strong>Location:</strong> {event.location}</p>
      </div>

      {/* Booking & Payment Modal */}
      {modalStep && (
        <div className="booking-modal-overlay" onClick={closeModal}>
          <div className="booking-modal" onClick={(e) => e.stopPropagation()}>
            {modalStep === "summary" && (
              <>
                <h3 className="booking-modal-title">Book Event</h3>
                <div className="booking-summary-box">
                  <p><strong>Event:</strong> {event.title}</p>
                  <p><strong>Date:</strong> {event.startDate}{event.startTime ? ` • ${event.startTime}` : ""}</p>
                  <p><strong>Location:</strong> {event.location}</p>
                  <p><strong>Price / Ticket:</strong> ₹{event.price}</p>
                </div>

                <div className="booking-qty-row">
                  <label htmlFor="bookingQty"><strong>Tickets:</strong></label>
                  <div className="booking-qty-controls">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    >
                      −
                    </button>
                    <input
                      id="bookingQty"
                      type="number"
                      min="1"
                      max="20"
                      value={quantity}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (val >= 1 && val <= 20) setQuantity(val);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="booking-total-row">
                  <span>Total Amount</span>
                  <strong>₹{totalAmount}</strong>
                </div>

                <div className="booking-modal-actions">
                  <button
                    type="button"
                    className="booking-btn booking-btn-primary"
                    onClick={() => setModalStep("payment")}
                  >
                    Pay Now (₹{totalAmount})
                  </button>
                  <button
                    type="button"
                    className="booking-btn booking-btn-secondary"
                    onClick={closeModal}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}

            {modalStep === "payment" && (
              <>
                <h3 className="booking-modal-title">Select Payment Status</h3>
                <p className="booking-modal-subtitle">
                  Amount to pay: <strong>₹{totalAmount}</strong> ({quantity} ticket{quantity > 1 ? "s" : ""})
                </p>

                <div className="payment-options">
                  <button
                    type="button"
                    className="payment-opt-btn payment-opt-paid"
                    disabled={processing}
                    onClick={() => handlePaymentChoice("paid")}
                  >
                    {processing ? "Processing..." : "Paid (Complete Booking)"}
                  </button>
                  <button
                    type="button"
                    className="payment-opt-btn payment-opt-open"
                    disabled={processing}
                    onClick={() => handlePaymentChoice("open")}
                  >
                    Open (Incomplete)
                  </button>
                  <button
                    type="button"
                    className="payment-opt-btn payment-opt-failed"
                    disabled={processing}
                    onClick={() => handlePaymentChoice("failed")}
                  >
                    Failed
                  </button>
                </div>

                <div className="booking-modal-actions">
                  <button
                    type="button"
                    className="booking-btn booking-btn-secondary"
                    disabled={processing}
                    onClick={() => setModalStep("summary")}
                  >
                    Back
                  </button>
                </div>
              </>
            )}

            {modalStep === "failed" && (
              <div className="booking-result">
                <div className="booking-result-icon booking-icon-fail">✕</div>
                <h3>Payment Failed</h3>
                <p>{paymentMessage}</p>
                <div className="booking-modal-actions">
                  <button
                    type="button"
                    className="booking-btn booking-btn-primary"
                    onClick={() => setModalStep("payment")}
                  >
                    Try Again
                  </button>
                  <button
                    type="button"
                    className="booking-btn booking-btn-secondary"
                    onClick={closeModal}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            {modalStep === "success" && (
              <div className="booking-result">
                <div className="booking-result-icon booking-icon-success">✓</div>
                <h3>Event Booked Successfully!</h3>
                <p>{paymentMessage}</p>
                {bookingResult && (
                  <div className="booking-summary-box">
                    <p><strong>Booking ID:</strong> {bookingResult.bookingRef}</p>
                    <p><strong>Transaction ID:</strong> {bookingResult.transactionId}</p>
                    <p><strong>Event:</strong> {bookingResult.eventSnapshot?.title}</p>
                    <p><strong>Tickets:</strong> {bookingResult.quantity}</p>
                    <p><strong>Total Paid:</strong> ₹{bookingResult.totalAmount}</p>
                  </div>
                )}
                <div className="booking-modal-actions">
                  <button
                    type="button"
                    className="booking-btn booking-btn-primary"
                    onClick={() => {
                      setModalStep(null);
                      navigate("/mybooking");
                    }}
                  >
                    View My Bookings
                  </button>
                  <button
                    type="button"
                    className="booking-btn booking-btn-secondary"
                    onClick={closeModal}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Details
