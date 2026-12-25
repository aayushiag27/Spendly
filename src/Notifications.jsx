
import { useEffect, useState } from "react";
import {
  Bell,
  Wallet,
  Target,
  Receipt,
  Check,
  CheckCheck,
  Trash2,
  X,
} from "lucide-react";
import "./Notifications.css";

function Notifications({ open, onClose }) {
  const [notifications, setNotifications] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("spendly-notifications")
      ) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "spendly-notifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);
  useEffect(() => {
    const handleNotificationsUpdate = () => {
      try {
        const savedNotifications = JSON.parse(
          localStorage.getItem("spendly-notifications") || "[]"
        );

        setNotifications(savedNotifications);
      } catch {
        setNotifications([]);
      }
    };

    window.addEventListener(
      "spendly-notifications-updated",
      handleNotificationsUpdate
    );

    return () => {
      window.removeEventListener(
        "spendly-notifications-updated",
        handleNotificationsUpdate
      );
    };
  }, []);
  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true }))
    );
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const getIcon = (type) => {
    if (type === "budget") return Wallet;
    if (type === "savings") return Target;
    return Receipt;
  };

  if (!open) return null;

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  return (
    <div className="notification-overlay" onClick={onClose}>
      <section
        className="notifications-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="notifications-header">
          <div>
            <p>YOUR UPDATES</p>
            <h2>
              <Bell size={21} />
              Notifications
            </h2>
            <span>{unreadCount} unread notifications</span>
          </div>

          <button onClick={onClose} aria-label="Close notifications">
            <X size={20} />
          </button>
        </div>

        <div className="notifications-actions">
          <button onClick={markAllAsRead}>
            <CheckCheck size={15} />
            Mark all as read
          </button>

          <button onClick={clearAll}>
            <Trash2 size={15} />
            Clear all
          </button>
        </div>

        <div className="notifications-list">
          {notifications.length === 0 ? (
            <div className="notifications-empty">
              <Bell size={35} />
              <h3>You're all caught up!</h3>
              <p>No notifications yet.</p>
            </div>
          ) : (
            notifications.map((item) => {
              const Icon = getIcon(item.type);

              return (
                <div
                  className={`notification-item ${
                    item.read ? "read" : "unread"
                  }`}
                  key={item.id}
                >
                  <div className="notification-item-icon">
                    <Icon size={19} />
                  </div>

                  <div className="notification-item-content">
                    <h3>{item.title}</h3>
                    <p>{item.message}</p>
                    <span>{item.date}</span>
                  </div>

                  {!item.read && (
                    <button
                      onClick={() => markAsRead(item.id)}
                      title="Mark as read"
                      aria-label="Mark as read"
                    >
                      <Check size={17} />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}

export default Notifications;

