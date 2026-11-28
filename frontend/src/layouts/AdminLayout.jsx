import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
    LayoutDashboard,
    Package,
    Users,
    ArrowLeftRight,
    ChartNoAxesCombined,
    LogOut,
    Boxes
} from "lucide-react";

function AdminLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    const navigation = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Products",
            path: "/products",
            icon: Package
        },
        {
            name: "Users",
            path: "/users",
            icon: Users
        },
        {
            name: "Stock Movements",
            path: "/stock-movements",
            icon: ArrowLeftRight
        },
        {
            name: "Reports",
            path: "/reports",
            icon: ChartNoAxesCombined
        }
    ];

    return (
        <div className="admin-layout">

            {/* Sidebar */}
            <aside className="sidebar">

                <div className="sidebar-brand">
                    <div className="brand-icon">
                        <Boxes size={25} />
                    </div>

                    <div>
                        <h2>StockManager</h2>
                        <span>Management System</span>
                    </div>
                </div>

                <div className="sidebar-section">
                    <p className="sidebar-label">MAIN MENU</p>

                    <nav className="sidebar-navigation">
                        {navigation.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.path === "/dashboard"}
                                    className={({ isActive }) =>
                                        isActive ? "nav-link active" : "nav-link"
                                    }
                                >
                                    <Icon size={20} />
                                    <span>{item.name}</span>
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                <div className="sidebar-bottom">
                    <div className="admin-profile">
                        <div className="profile-avatar">
                            {user?.full_name?.charAt(0).toUpperCase()}
                        </div>

                        <div className="profile-info">
                            <strong>{user?.full_name}</strong>
                            <span>Administrator</span>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        <span>Logout</span>
                    </button>
                </div>

            </aside>

            {/* Main content */}
            <main className="main-content">

                <header className="topbar">
                    <div>
                        <h2>Stock Management</h2>
                        <p>Administrator Panel</p>
                    </div>

                    <div className="topbar-user">
                        <div className="topbar-avatar">
                            {user?.full_name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>{user?.full_name}</strong>
                            <span>Admin</span>
                        </div>
                    </div>
                </header>

                <section className="page-content">
                    <Outlet />
                </section>

            </main>

        </div>
    );
}

export default AdminLayout;
