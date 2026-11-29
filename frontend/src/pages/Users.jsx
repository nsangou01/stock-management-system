import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Users as UsersIcon } from "lucide-react";
import api from "../services/api";

function Users() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [editingId, setEditingId] = useState(null);

    const initialForm = {
        full_name: "",
        email: "",
        password: "",
        role: "employee",
    };

    const [form, setForm] = useState(initialForm);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await api.get("/users");

            const data = response.data;
            setUsers(Array.isArray(data) ? data : data.users || []);
            setError("");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load users.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
    const loadUsers = async () => {
        try {
            const response = await api.get("/users");

            const data = response.data;

            setUsers(Array.isArray(data) ? data : data.users || []);
            setError("");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load users.");
        } finally {
            setLoading(false);
        }
    };

    loadUsers();
}, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        try {
            if (editingId) {
                await api.put(`/users/${editingId}`, {
                    full_name: form.full_name,
                    email: form.email,
                    role: form.role,
                });

                setSuccess("User updated successfully.");
            } else {
                await api.post("/users", form);
                setSuccess("User created successfully.");
            }

            setForm(initialForm);
            setEditingId(null);
            await fetchUsers();
        } catch (err) {
            setError(err.response?.data?.message || "Operation failed.");
        }
    };

    const handleEdit = (user) => {
        setEditingId(user.id);

        setForm({
            full_name: user.full_name,
            email: user.email,
            password: "",
            role: user.role,
        });

        setError("");
        setSuccess("");
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this user?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/users/${id}`);
            setSuccess("User deleted successfully.");
            setError("");
            await fetchUsers();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to delete user.");
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm(initialForm);
        setError("");
        setSuccess("");
    };

    return (
        <div className="users-page">
            <div className="page-heading">
                <div>
                    <h1>User Management</h1>
                    <p>Manage administrator and employee accounts.</p>
                </div>
            </div>

            {error && <div className="alert-error">{error}</div>}
            {success && <div className="alert-success">{success}</div>}

            <div className="product-form-card">
                <div className="form-heading">
                    <h2>{editingId ? "Edit User" : "Add New User"}</h2>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="product-form-grid">
                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                name="full_name"
                                value={form.full_name}
                                onChange={handleChange}
                                placeholder="Enter full name"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="Enter email"
                                required
                            />
                        </div>

                        {!editingId && (
                            <div className="form-group">
                                <label>Password</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Enter password"
                                    minLength={8}
                                    required
                                />
                            </div>
                        )}

                        <div className="form-group">
                            <label>Role</label>
                            <select
                                name="role"
                                value={form.role}
                                onChange={handleChange}
                            >
                                <option value="employee">Employee</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="primary-button">
                            <Plus size={18} />
                            {editingId ? "Update User" : "Add User"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="cancel-button"
                                onClick={cancelEdit}
                            >
                                <X size={18} />
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <div className="products-table-card">
                <div className="table-heading">
                    <h2>
                        <UsersIcon size={20} />
                        Registered Users
                    </h2>
                    <span>{users.length} users</span>
                </div>

                {loading ? (
                    <p className="table-message">Loading users...</p>
                ) : users.length === 0 ? (
                    <p className="table-message">No users found.</p>
                ) : (
                    <div className="table-wrapper">
                        <table className="products-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Full Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.id}>
                                        <td>{user.id}</td>
                                        <td>{user.full_name}</td>
                                        <td>{user.email}</td>
                                        <td>
                                            <span className="quantity-badge">
                                                {user.role}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    className="edit-button"
                                                    onClick={() => handleEdit(user)}
                                                    title="Edit user"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    className="delete-button"
                                                    onClick={() => handleDelete(user.id)}
                                                    title="Delete user"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Users;
