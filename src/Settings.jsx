
import { useState } from "react";
import {
  UserRound,
  Mail,
  Bell,
  ShieldCheck,
  Save,
} from "lucide-react";
import "./Settings.css";

function SettingsPage() {
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem("spendly-profile");

    try {
      return saved
        ? JSON.parse(saved)
        : {
            name: "Aayushi",
            email: "",
          };
    } catch {
      return {
        name: "Aayushi",
        email: "",
      };
    }
  });

  const [savedMessage, setSavedMessage] = useState("");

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
            <p>Notification preferences will be available here.</p>
          </div>
        </div>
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
