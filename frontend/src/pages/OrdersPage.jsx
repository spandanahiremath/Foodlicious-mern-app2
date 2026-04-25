import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { orderAPI } from "../api";
import { useToast } from "../hooks/useToast";

const G = {
  green: "#3a6b47",
  greenPale: "#e8f5ec",
  greenXpale: "#f2faf4",
  cream: "#faf8f3",
  dark: "#1c2b20",
  gray: "#6b7a6f",
  grayLight: "#dde8e0",
  white: "#ffffff",
};

const STATUS_COLORS = {
  pending: { bg: "#fef9c3", color: "#854d0e" },
  confirmed: { bg: "#dbeafe", color: "#1e40af" },
  preparing: { bg: "#fde68a", color: "#92400e" },
  delivered: { bg: "#dcfce7", color: "#166534" },
  cancelled: { bg: "#fee2e2", color: "#991b1b" },
};

export default function OrdersPage() {
  const navigate = useNavigate();
  const { show, ToastContainer } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState(null);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);

      const res = await orderAPI.getAll();

      const fetchedOrders =
        res?.data?.orders ||
        res?.data ||
        [];

      setOrders(Array.isArray(fetchedOrders) ? fetchedOrders : []);
    } catch (error) {
      console.error("Orders fetch error:", error);
      show("Could not load orders.", "error");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async () => {
    if (!reviewModal?.orderId) return;

    try {
      setSubmitting(true);

      await orderAPI.review(reviewModal.orderId, {
        rating,
        feedback,
      });

      setOrders((prev) =>
        prev.map((order) =>
          order?._id === reviewModal.orderId
            ? {
                ...order,
                rating,
                feedback,
              }
            : order
        )
      );

      show("Review submitted! Thank you 🙏");

      setReviewModal(null);
      setRating(5);
      setFeedback("");
    } catch (error) {
      console.error("Review submit error:", error);
      show("Could not submit review.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const getOrderId = (order) => {
    return order?._id
      ? order._id.slice(-8).toUpperCase()
      : "UNKNOWN";
  };

  const getOrderDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    return isNaN(parsedDate.getTime())
      ? "Date unavailable"
      : parsedDate.toLocaleString("en-IN");
  };

  const getStatusText = (status) => {
    if (!status) return "Pending";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const getStatusStyle = (status) => {
    return (
      STATUS_COLORS[status] || {
        bg: G.greenPale,
        color: G.green,
      }
    );
  };

  return (
    <div style={{ minHeight: "100vh", background: G.cream }}>
      <ToastContainer />

      {/* Header */}
      <div
        style={{
          background: G.green,
          padding: "40px 80px",
          display: "flex",
          alignItems: "center",
          gap: "20px",
        }}
      >
        <button
          onClick={() => navigate("/home")}
          style={{
            background: "rgba(255,255,255,0.2)",
            border: "none",
            borderRadius: "10px",
            padding: "8px 14px",
            color: "white",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          ←
        </button>

        <h1
          style={{
            fontFamily: "Georgia, serif",
            fontSize: "32px",
            color: "white",
            fontWeight: "700",
          }}
        >
          My Orders
        </h1>
      </div>

      <div style={{ padding: "40px 80px" }}>
        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: "80px",
              color: G.gray,
            }}
          >
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "80px",
              color: G.gray,
            }}
          >
            <div
              style={{
                fontSize: "48px",
                marginBottom: "16px",
              }}
            >
              📦
            </div>

            <div
              style={{
                fontWeight: "700",
                fontSize: "18px",
                marginBottom: "8px",
              }}
            >
              No orders yet
            </div>

            <button
              onClick={() => navigate("/home")}
              style={{
                padding: "12px 24px",
                background: G.green,
                color: "white",
                border: "none",
                borderRadius: "100px",
                cursor: "pointer",
                fontWeight: "700",
              }}
            >
              Browse meals →
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            {orders.map((order, index) => {
              const statusStyle = getStatusStyle(order?.status);
              const items = Array.isArray(order?.items)
                ? order.items
                : [];

              return (
                <div
                  key={order?._id || index}
                  style={{
                    background: G.white,
                    borderRadius: "20px",
                    padding: "28px",
                    boxShadow:
                      "0 2px 12px rgba(28,43,32,0.06)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: "16px",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontWeight: "700",
                          fontSize: "16px",
                          marginBottom: "4px",
                        }}
                      >
                        Order #{getOrderId(order)}
                      </div>

                      <div
                        style={{
                          color: G.gray,
                          fontSize: "13px",
                        }}
                      >
                        {getOrderDate(order?.createdAt)}
                      </div>
                    </div>

                    <span
                      style={{
                        padding: "6px 14px",
                        borderRadius: "100px",
                        fontSize: "12px",
                        fontWeight: "700",
                        background: statusStyle.bg,
                        color: statusStyle.color,
                      }}
                    >
                      {getStatusText(order?.status)}
                    </span>
                  </div>

                  {/* Items */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginBottom: "16px",
                    }}
                  >
                    {items.length === 0 ? (
                      <div
                        style={{
                          padding: "10px 16px",
                          background: G.greenXpale,
                          borderRadius: "10px",
                          color: G.gray,
                        }}
                      >
                        No items available
                      </div>
                    ) : (
                      items.map((item, i) => {
                        const quantity = item?.quantity || 1;
                        const price = item?.priceAtOrder || 0;
                        const total = price * quantity;

                        return (
                          <div
                            key={i}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: "10px 16px",
                              background: G.greenXpale,
                              borderRadius: "10px",
                            }}
                          >
                            <span style={{ fontWeight: "600" }}>
                              {item?.meal?.emoji || "🍽️"}{" "}
                              {item?.meal?.name || "Meal"} ×{" "}
                              {quantity}
                            </span>

                            <span
                              style={{
                                fontWeight: "700",
                                color: G.green,
                              }}
                            >
                              ₹{total}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "Georgia, serif",
                        fontSize: "20px",
                        fontWeight: "700",
                        color: G.green,
                      }}
                    >
                      Total: ₹{order?.totalAmount || 0}
                    </div>

                    {order?.status === "delivered" &&
                      !order?.rating && (
                        <button
                          onClick={() =>
                            setReviewModal({
                              orderId: order?._id,
                            })
                          }
                          style={{
                            padding: "10px 20px",
                            background: G.green,
                            color: "white",
                            border: "none",
                            borderRadius: "100px",
                            fontWeight: "700",
                            fontSize: "13px",
                            cursor: "pointer",
                          }}
                        >
                          Rate Order ⭐
                        </button>
                      )}

                    {order?.rating && (
                      <div
                        style={{
                          display: "flex",
                          gap: "4px",
                          alignItems: "center",
                        }}
                      >
                        {"⭐".repeat(order.rating)}

                        <span
                          style={{
                            color: G.gray,
                            fontSize: "13px",
                            marginLeft: "6px",
                          }}
                        >
                          Reviewed
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "24px",
          }}
        >
          <div
            style={{
              background: G.white,
              borderRadius: "28px",
              padding: "48px",
              maxWidth: "480px",
              width: "100%",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontSize: "64px",
                marginBottom: "16px",
              }}
            >
              🛵
            </div>

            <h2
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "26px",
                fontWeight: "700",
                marginBottom: "8px",
              }}
            >
              Rate your order
            </h2>

            <p
              style={{
                color: G.gray,
                fontSize: "14px",
                marginBottom: "24px",
              }}
            >
              How was your experience?
            </p>

            <div
              style={{
                display: "flex",
                gap: "8px",
                justifyContent: "center",
                marginBottom: "24px",
              }}
            >
              {[1, 2, 3, 4, 5].map((s) => (
                <span
                  key={s}
                  onClick={() => setRating(s)}
                  style={{
                    fontSize: "36px",
                    cursor: "pointer",
                    transition: "transform 0.15s",
                    transform:
                      s <= rating
                        ? "scale(1.1)"
                        : "scale(1)",
                  }}
                >
                  {s <= rating ? "⭐" : "☆"}
                </span>
              ))}
            </div>

            <textarea
              value={feedback}
              onChange={(e) =>
                setFeedback(e.target.value)
              }
              placeholder="Tell us about the meal..."
              style={{
                width: "100%",
                padding: "14px 18px",
                border: `2px solid ${G.grayLight}`,
                borderRadius: "14px",
                fontSize: "14px",
                resize: "none",
                height: "90px",
                fontFamily: "inherit",
                outline: "none",
                marginBottom: "20px",
              }}
            />

            <div style={{ display: "flex", gap: "12px" }}>
              <button
                onClick={() => {
                  setReviewModal(null);
                  setRating(5);
                  setFeedback("");
                }}
                style={{
                  flex: 1,
                  padding: "14px",
                  borderRadius: "100px",
                  background: G.greenPale,
                  color: G.green,
                  border: "none",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>

              <button
                onClick={handleReview}
                disabled={submitting}
                style={{
                  flex: 1,
                  padding: "14px",
                  borderRadius: "100px",
                  background: G.green,
                  color: "white",
                  border: "none",
                  fontWeight: "700",
                  cursor: "pointer",
                  opacity: submitting ? 0.7 : 1,
                }}
              >
                {submitting
                  ? "Submitting..."
                  : "Submit ✓"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}