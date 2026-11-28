import { useEffect, useState } from "react";
import {
    Package,
    Users,
    Boxes,
    ArrowLeftRight,
    TrendingUp
} from "lucide-react";

import api from "../services/api";

function Dashboard() {
    const [stats, setStats] = useState({
        products: 0,
        users: 0,
        stock: 0,
        movements: 0
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [productsRes, usersRes, movementsRes] =
                    await Promise.all([
                        api.get("/products"),
                        api.get("/users"),
                        api.get("/stock-movements")
                    ]);

                const getArray = (data, key) => {
                    if (Array.isArray(data)) return data;
                    if (Array.isArray(data[key])) return data[key];
                    return [];
                };

                const products = getArray(productsRes.data, "products");
                const users = getArray(usersRes.data, "users");
                const movements = getArray(
                    movementsRes.data,
                    "movements"
                );

                const totalStock = products.reduce(
                    (total, product) =>
                        total + Number(product.quantity || 0),
                    0
                );

                setStats({
                    products: products.length,
                    users: users.length,
                    stock: totalStock,
                    movements: movements.length
                });

            } catch (error) {
                console.error("Dashboard loading error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const cards = [
        {
            title: "Total Products",
            value: stats.products,
            icon: Package,
            color: "blue"
        },
        {
            title: "Total Users",
            value: stats.users,
            icon: Users,
            color: "purple"
        },
        {
            title: "Total Stock Units",
            value: stats.stock,
            icon: Boxes,
            color: "green"
        },
        {
            title: "Stock Movements",
            value: stats.movements,
            icon: ArrowLeftRight,
            color: "orange"
        }
    ];

    return (
        <div className="dashboard">

            <div className="dashboard-heading">
                <div>
                    <h1>Dashboard Overview</h1>
                    <p>Monitor your inventory and business activities.</p>
                </div>

                <div className="dashboard-date">
                    <TrendingUp size={18} />
                    <span>Inventory Overview</span>
                </div>
            </div>

            <div className="stats-grid">

                {cards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div className="stat-card" key={card.title}>
                            <div className={`stat-icon ${card.color}`}>
                                <Icon size={24} />
                            </div>

                            <div className="stat-details">
                                <p>{card.title}</p>

                                <h2>
                                    {loading ? "..." : card.value}
                                </h2>
                            </div>
                        </div>
                    );
                })}

            </div>

            <div className="dashboard-welcome">
                <h2>Welcome to Stock Management</h2>

                <p>
                    Your inventory management system is ready.
                    Use the sidebar to manage products, users,
                    stock movements and reports.
                </p>
            </div>

        </div>
    );
}

export default Dashboard;
