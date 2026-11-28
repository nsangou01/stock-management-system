import { useEffect, useState } from "react";
import {
    Package,
    Boxes,
    DollarSign,
    ArrowDownCircle,
    ArrowUpCircle,
    AlertTriangle,
} from "lucide-react";

import api from "../services/api";

function Reports() {
    const [products, setProducts] = useState([]);
    const [movements, setMovements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Products with 5 or fewer units are considered low stock.
    const LOW_STOCK_LIMIT = 5;

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const [productsResponse, movementsResponse] =
                    await Promise.all([
                        api.get("/products"),
                        api.get("/stock-movements"),
                    ]);

                const productData = productsResponse.data;
                const movementData = movementsResponse.data;

                setProducts(
                    Array.isArray(productData)
                        ? productData
                        : productData.products || []
                );

                setMovements(
                    Array.isArray(movementData)
                        ? movementData
                        : movementData.movements || []
                );
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to generate reports."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchReports();
    }, []);

    // Calculate inventory statistics.
    const totalProducts = products.length;

    const totalQuantity = products.reduce(
        (total, product) => total + Number(product.quantity || 0),
        0
    );

    const inventoryValue = products.reduce(
        (total, product) =>
            total +
            Number(product.quantity || 0) *
            Number(product.price || 0),
        0
    );

    const lowStockProducts = products.filter(
        (product) =>
            Number(product.quantity) <= LOW_STOCK_LIMIT
    );

    // Calculate stock IN and OUT totals.
    const totalStockIn = movements
        .filter((movement) => movement.movement_type === "in")
        .reduce(
            (total, movement) =>
                total + Number(movement.quantity || 0),
            0
        );

    const totalStockOut = movements
        .filter((movement) => movement.movement_type === "out")
        .reduce(
            (total, movement) =>
                total + Number(movement.quantity || 0),
            0
        );

    const recentMovements = [...movements]
        .sort(
            (a, b) =>
                new Date(b.created_at) - new Date(a.created_at)
        )
        .slice(0, 5);

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("fr-FR", {
            style: "currency",
            currency: "XAF",
            maximumFractionDigits: 0,
        }).format(amount);

    if (loading) {
        return <p className="table-message">Generating reports...</p>;
    }

    if (error) {
        return <div className="alert-error">{error}</div>;
    }

    return (
        <div className="reports-page">
            <div className="page-heading">
                <div>
                    <h1>Reports & Analytics</h1>
                    <p>Overview of your inventory performance.</p>
                </div>
            </div>

            {/* Inventory statistics */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">
                        <Package size={24} />
                    </div>
                    <div>
                        <p>Total Products</p>
                        <h2>{totalProducts}</h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Boxes size={24} />
                    </div>
                    <div>
                        <p>Total Stock Units</p>
                        <h2>{totalQuantity}</h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <DollarSign size={24} />
                    </div>
                    <div>
                        <p>Inventory Value</p>
                        <h2>{formatCurrency(inventoryValue)}</h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <AlertTriangle size={24} />
                    </div>
                    <div>
                        <p>Low Stock Products</p>
                        <h2>{lowStockProducts.length}</h2>
                    </div>
                </div>
            </div>

            {/* Stock movement summary */}
            <div className="movement-summary">
                <div className="movement-summary-card">
                    <ArrowDownCircle size={28} />
                    <div>
                        <p>Total Stock IN</p>
                        <h2>{totalStockIn} units</h2>
                    </div>
                </div>

                <div className="movement-summary-card">
                    <ArrowUpCircle size={28} />
                    <div>
                        <p>Total Stock OUT</p>
                        <h2>{totalStockOut} units</h2>
                    </div>
                </div>
            </div>

            {/* Low stock report */}
            <div className="products-table-card">
                <div className="table-heading">
                    <h2>Low Stock Report</h2>
                    <span>
                        Threshold: {LOW_STOCK_LIMIT} units
                    </span>
                </div>

                {lowStockProducts.length === 0 ? (
                    <p className="table-message">
                        No low-stock products found.
                    </p>
                ) : (
                    <div className="table-wrapper">
                        <table className="products-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Available Quantity</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {lowStockProducts.map((product) => (
                                    <tr key={product.id}>
                                        <td>{product.name}</td>
                                        <td>{product.quantity}</td>
                                        <td>
                                            <span className="low-stock-badge">
                                                Low Stock
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Recent movement history */}
            <div className="products-table-card">
                <div className="table-heading">
                    <h2>Recent Stock Activity</h2>
                    <span>Latest 5 movements</span>
                </div>

                {recentMovements.length === 0 ? (
                    <p className="table-message">
                        No movements recorded.
                    </p>
                ) : (
                    <div className="table-wrapper">
                        <table className="products-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Movement</th>
                                    <th>Quantity</th>
                                    <th>Date</th>
                                </tr>
                            </thead>

                            <tbody>
                                {recentMovements.map((movement) => (
                                    <tr key={movement.id}>
                                        <td>
                                            {movement.product_name ||
                                                movement.name ||
                                                `Product #${movement.product_id}`}
                                        </td>

                                        <td>
                                            {movement.movement_type === "in"
                                                ? "Stock IN"
                                                : "Stock OUT"}
                                        </td>

                                        <td>{movement.quantity}</td>

                                        <td>
                                            {movement.created_at
                                                ? new Date(
                                                    movement.created_at
                                                ).toLocaleString()
                                                : "N/A"}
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

export default Reports;
