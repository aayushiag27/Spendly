
import { useState } from "react";
import {
  UserRound,
  Mail,
  Bell,
  ShieldCheck,
  Save,
  Wallet,
  Target,
  Receipt,
  CalendarDays,
} from "lucide-react";
import "./Settings.css";

function SettingsPage() {
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem("spendly-profile");

    try {
      return saved
        ? JSON.parse(saved)
        : { name: "Aayushi", email: "" };
    } catch {
      return { name: "Aayushi", email: "" };
    }
  });

  const [preferences, setPreferences] = useState(() => {
    const saved = localStorage.getItem("spendly-notification-preferences");

    try {
      return saved
        ? JSON.parse(saved)
        : {
            budgetAlerts: true,
            savingsUpdates: true,
            transactionAlerts: true,
            weeklySummary: false,
          };
    } catch {
      return {
        budgetAlerts: true,
        savingsUpdates: true,
        transactionAlerts: true,
        weeklySummary: false,
      };
    }
  });

  const [savedMessage, setSavedMessage] = useState("");
  const [notificationMessage, setNotificationMessage] = useState("");

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
    setSavedMessage("");
  };

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem("spendly-profile", JSON.stringify(profile));
    setSavedMessage("Profile updated successfully!");
  };

  const handlePreferenceChange = (e) => {
    setPreferences({
      ...preferences,
      [e.target.name]: e.target.checked,
    });
    setNotificationMessage("");
  };

  const handleSavePreferences = () => {
    localStorage.setItem(
      "spendly-notification-preferences",
      JSON.stringify(preferences)
    );
    setNotificationMessage("Notification preferences saved!");
  };

  const notificationOptions = [
    {
      name: "budgetAlerts",
      title: "Budget Alerts",
      description: "Get notified when your monthly budget is nearly exhausted.",
      icon: Wallet,
    },
    {
      name: "savingsUpdates",
      title: "Savings Goal Updates",
      description: "Stay updated on your savings goal progress.",
      icon: Target,
    },
    {
      name: "transactionAlerts",
      title: "Transaction Alerts",
      description: "Get updates when transactions are added.",
      icon: Receipt,
    },
    {
      name: "weeklySummary",
      title: "Weekly Summary",
      description: "Receive a weekly overview of your spending.",
      icon: CalendarDays,
    },
  ];

  return (
    <div className="settings-page">
      <header className="settings-header">
        <p>MAKE SPENDLY YOUR OWN</p>
        <h1>Settings</h1>
        <span>Manage your account and preferences.</span>
      </header>

      <section className="settings-card">
        <div className="settings-card-heading">
          <div className="settings-heading-icon">
            <UserRound />
          </div>
          <div>
            <h2>Profile Settings</h2>
            <p>Update your personal information.</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="settings-form">
          <label htmlFor="profile-name">Full Name</label>
          <div className="settings-input">
            <UserRound size={18} />
            <input
              id="profile-name"
              name="name"
              value={profile.name}
              onChange={handleChange}
              placeholder="Enter your name"
              required
            />
          </div>

          <label htmlFor="profile-email">Email Address</label>
          <div className="settings-input">
            <Mail size={18} />
            <input
              id="profile-email"
              name="email"
              type="email"
              value={profile.email}
              onChange={handleChange}
              placeholder="Enter your email"
            />
          </div>

          <button type="submit" className="settings-save-button">
            <Save size={18} />
            Save Changes
          </button>

          {savedMessage && (
            <p className="settings-success">{savedMessage}</p>
          )}
        </form>
      </section>

      <section className="settings-card">
        <div className="settings-card-heading">
          <div className="settings-heading-icon">
            <Bell />
          </div>
          <div>
            <h2>Notifications</h2>
            <p>Choose which updates you want to receive.</p>
          </div>
        </div>

        <div className="notification-options">
          {notificationOptions.map((option) => {
            const Icon = option.icon;

            return (
              <div className="notification-option" key={option.name}>
                <div className="notification-option-icon">
                  <Icon size={19} />
                </div>

                <div className="notification-option-info">
                  <h3>{option.title}</h3>
                  <p>{option.description}</p>
                </div>

                <label className="notification-switch">
                  <input
                    type="checkbox"
                    name={option.name}
                    checked={preferences[option.name]}
                    onChange={handlePreferenceChange}
                  />
                  <span className="notification-switch-slider"></span>
                </label>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="settings-save-button"
          onClick={handleSavePreferences}
        >
          <Save size={18} />
          Save Preferences
        </button>

        {notificationMessage && (
          <p className="settings-success">{notificationMessage}</p>
        )}
      </section>

      <section className="settings-card">
        <div className="settings-card-heading">
          <div className="settings-heading-icon">
            <ShieldCheck />
          </div>
          <div>
            <h2>Privacy & Security</h2>
            <p>Your personal information is stored in this browser.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default SettingsPage;
