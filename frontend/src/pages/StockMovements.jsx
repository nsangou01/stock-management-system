import { useEffect, useState } from "react";
import { ArrowDownCircle, ArrowUpCircle, Package } from "lucide-react";
import api from "../services/api";

function StockMovements() {
    const [products, setProducts] = useState([]);
    const [movements, setMovements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [form, setForm] = useState({
        product_id: "",
        movement_type: "in",
        quantity: "",
    });

    const fetchData = async () => {
        try {
            setLoading(true);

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

            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load stock information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
    const loadData = async () => {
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

            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load stock information."
            );
        } finally {
            setLoading(false);
        }
    };

    loadData();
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

        if (!form.product_id) {
            setError("Please select a product.");
            return;
        }

        if (!Number.isInteger(Number(form.quantity)) ||
            Number(form.quantity) <= 0) {
            setError("Quantity must be a positive whole number.");
            return;
        }

        try {
            setSubmitting(true);

            await api.post("/stock-movements", {
                product_id: Number(form.product_id),
                movement_type: form.movement_type,
                quantity: Number(form.quantity),
            });

            setSuccess(
                form.movement_type === "in"
                    ? "Stock added successfully."
                    : "Stock removed successfully."
            );

            setForm({
                product_id: "",
                movement_type: "in",
                quantity: "",
            });

            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to record stock movement."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="movements-page">
            <div className="page-heading">
                <div>
                    <h1>Stock Movements</h1>
                    <p>Record and monitor products entering or leaving stock.</p>
                </div>
            </div>

            {error && <div className="alert-error">{error}</div>}
            {success && <div className="alert-success">{success}</div>}

            <div className="product-form-card">
                <div className="form-heading">
                    <h2>Record Stock Movement</h2>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="product-form-grid">
                        <div className="form-group">
                            <label>Select Product</label>

                            <select
                                name="product_id"
                                value={form.product_id}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Choose a product</option>

                                {products.map((product) => (
                                    <option
                                        key={product.id}
                                        value={product.id}
                                    >
                                        {product.name} (Available: {product.quantity})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Movement Type</label>

                            <select
                                name="movement_type"
                                value={form.movement_type}
                                onChange={handleChange}
                            >
                                <option value="in">Stock IN</option>
                                <option value="out">Stock OUT</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Quantity</label>

                            <input
                                type="number"
                                name="quantity"
                                min="1"
                                step="1"
                                value={form.quantity}
                                onChange={handleChange}
                                placeholder="Enter quantity"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="primary-button"
                        disabled={submitting}
                    >
                        {submitting
                            ? "Processing..."
                            : form.movement_type === "in"
                                ? "Record Stock IN"
                                : "Record Stock OUT"}
                    </button>
                </form>
            </div>

            <div className="products-table-card">
                <div className="table-heading">
                    <h2>
                        <Package size={20} />
                        Movement History
                    </h2>

                    <span>{movements.length} movements</span>
                </div>

                {loading ? (
                    <p className="table-message">
                        Loading movements...
                    </p>
                ) : movements.length === 0 ? (
                    <p className="table-message">
                        No stock movements recorded yet.
                    </p>
                ) : (
                    <div className="table-wrapper">
                        <table className="products-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Product</th>
                                    <th>Type</th>
                                    <th>Quantity</th>
                                    <th>Date</th>
                                </tr>
                            </thead>

                            <tbody>
                                {movements.map((movement) => (
                                    <tr key={movement.id}>
                                        <td>{movement.id}</td>

                                        <td>
                                            {movement.product_name ||
                                                movement.name ||
                                                `Product #${movement.product_id}`}
                                        </td>

                                        <td>
                                            {movement.movement_type === "in" ? (
                                                <span className="movement-in">
                                                    <ArrowDownCircle size={16} />
                                                    Stock IN
                                                </span>
                                            ) : (
                                                <span className="movement-out">
                                                    <ArrowUpCircle size={16} />
                                                    Stock OUT
                                                </span>
                                            )}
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

export default StockMovements;
