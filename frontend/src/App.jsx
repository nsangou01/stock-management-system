import EmployeeProfile from "./pages/EmployeeProfile";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Users from "./pages/Users";
import StockMovements from "./pages/StockMovements";
import Reports from "./pages/Reports";

import AdminLayout from "./layouts/AdminLayout";


function AdminProtectedRoute({ children }) {
    const { isAuthenticated, isAdmin } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/employee-dashboard" replace />;
    }

    return children;
}

function EmployeeDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="employee-layout">

            <aside className="employee-sidebar">
                <div className="employee-brand">
                    <h2>StockManager</h2>
                </div>

                <nav className="employee-nav">
                    <button
                        className="employee-nav-link active"
                        onClick={() => navigate("/employee-dashboard")}
                    >
                        Dashboard
                    </button>

                    <button
                        className="employee-nav-link"
                        onClick={() => navigate("/employee-profile")}
                    >
                        My Profile
                    </button>
                </nav>

                <div className="employee-sidebar-bottom">
                    <button
                        className="employee-logout"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </aside>

            <main className="employee-main">

                <header className="employee-topbar">
                    <h3>Employee Portal</h3>

                    <div className="employee-user">
                        <span>{user?.full_name}</span>
                        <div className="employee-avatar">
                            {user?.full_name?.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </header>

                <section className="employee-content">

                    <div className="employee-heading">
                        <h1>Welcome back, {user?.full_name}!</h1>
                        <p>Here is your personal workspace.</p>
                    </div>

                    <div className="employee-card">
                        <h2>My Account</h2>

                        <p>
                            Manage your personal information
                            and account details.
                        </p>

                        <button
                            onClick={() => navigate("/employee-profile")}
                        >
                            View My Profile
                        </button>
                    </div>

                    <div className="employee-card">
                        <h2>Account Information</h2>

                        <p>
                            <strong>Name:</strong> {user?.full_name}
                        </p>

                        <p>
                            <strong>Email:</strong> {user?.email}
                        </p>

                        <p>
                            <strong>Role:</strong> Employee
                        </p>
                    </div>

                </section>
            </main>
        </div>
    );
}

function EmployeeProtectedRoute({ children }) {
    const { isAuthenticated, isAdmin } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (isAdmin) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}


function App() {
    const { isAuthenticated, isAdmin } = useAuth();

    const homePage = isAuthenticated
        ? (isAdmin ? "/dashboard" : "/employee-dashboard")
        : "/login";

    return (
        <Routes>

            <Route
                path="/"
                element={<Navigate to={homePage} replace />}
            />

            <Route
                path="/login"
                element={
                    isAuthenticated
                        ? <Navigate to={homePage} replace />
                        : <Login />
                }
            />

            {/* Administrator routes */}
            <Route
                element={
                    <AdminProtectedRoute>
                        <AdminLayout />
                    </AdminProtectedRoute>
                }
            >
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/products" element={<Products />} />
                <Route path="/users" element={<Users />} />
                <Route path="/stock-movements" element={<StockMovements />} />
                <Route path="/reports" element={<Reports />} />
            </Route>

            {/* Employee route */}
            <Route
                path="/employee-dashboard"
                element={
                    <EmployeeProtectedRoute>
                        <EmployeeDashboard />
                    </EmployeeProtectedRoute>
                }
            />

<Route
    path="/employee-profile"
    element={
        <EmployeeProtectedRoute>
            <EmployeeProfile />
        </EmployeeProtectedRoute>
    }
/>

            <Route
                path="*"
                element={<Navigate to={homePage} replace />}
            />

        </Routes>
    );
}

export default App;
