import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function EmployeeProfile() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState({
        full_name: "",
        email: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

        useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get("/users/me");

                const user = response.data.user || response.data;

                setProfile({
                    full_name: user.full_name || "",
                    email: user.email || "",
                });
            } catch (err) {
                setError(
                    err.response?.data?.message || "Unable to load your profile."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await api.get("/users/me");

            const user = response.data.user || response.data;

            setProfile({
                full_name: user.full_name || "",
                email: user.email || "",
            });
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load your profile."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (event) => {
        setProfile({
            ...profile,
            [event.target.name]: event.target.value,
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setSaving(true);
        setMessage("");
        setError("");

        try {
            const response = await api.put("/users/me", profile);

            const updatedUser = response.data.user || response.data;

            setProfile({
                full_name: updatedUser.full_name || profile.full_name,
                email: updatedUser.email || profile.email,
            });

            setMessage("Profile updated successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to update your profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="profile-loading">
                Loading your profile...
            </div>
        );
    }

    return (
        <div className="employee-profile-page">

            <header className="profile-header">
                <div>
                    <h2>StockManager</h2>
                    <p>Employee Portal</p>
                </div>

                <button
                    className="profile-back-button"
                    onClick={() => navigate("/employee-dashboard")}
                >
                    Back to Dashboard
                </button>
            </header>

            <main className="profile-container">

                <div className="profile-heading">
                    <h1>My Profile</h1>
                    <p>
                        Manage your personal information and account details.
                    </p>
                </div>

                <div className="profile-card">

                    <div className="profile-card-header">
                        <div className="profile-avatar">
                            {profile.full_name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <h2>{profile.full_name}</h2>
                            <p>Employee Account</p>
                        </div>
                    </div>

                    {message && (
                        <div className="profile-success">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="profile-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="profile-form-group">
                            <label htmlFor="full_name">
                                Full Name
                            </label>

                            <input
                                id="full_name"
                                type="text"
                                name="full_name"
                                value={profile.full_name}
                                onChange={handleChange}
                                placeholder="Enter your full name"
                                required
                            />
                        </div>

                        <div className="profile-form-group">
                            <label htmlFor="email">
                                Email Address
                            </label>

                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={profile.email}
                                onChange={handleChange}
                                placeholder="Enter your email address"
                                required
                            />
                        </div>

                        <div className="profile-form-actions">
                            <button
                                type="button"
                                className="profile-cancel-button"
                                onClick={fetchProfile}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="profile-save-button"
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>

                    </form>
                </div>

            </main>
        </div>
    );
}

export default EmployeeProfile;
