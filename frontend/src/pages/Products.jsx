import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Package } from "lucide-react";
import api from "../services/api";

function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const emptyForm = {
        name: "",
        description: "",
        quantity: "",
        price: ""
    };

    const [form, setForm] = useState(emptyForm);

    // Load products from the backend
    const fetchProducts = async () => {
        try {

            const response = await api.get("/products");

            const data = response.data;

            setProducts(
                Array.isArray(data)
                    ? data
                    : data.products || []
            );

            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load products."
            );
        } finally {
            setLoading(false);
        }
    };

   useEffect(() => {
    const loadProducts = async () => {
        try {
            const response = await api.get("/products");

            const data = response.data;

            setProducts(
                Array.isArray(data)
                    ? data
                    : data.products || []
            );

            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load products."
            );
        } finally {
            setLoading(false);
        }
    };

    loadProducts();
}, []);

    // Handle form input
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Open form for adding a product
    const openAddForm = () => {
        setEditingId(null);
        setForm(emptyForm);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    // Open form for editing a product
    const openEditForm = (product) => {
        setEditingId(product.id);

        setForm({
            name: product.name || "",
            description: product.description || "",
            quantity: product.quantity ?? "",
            price: product.price ?? ""
        });

        setShowForm(true);
        setError("");
        setSuccess("");
    };

    // Add or update product
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const payload = {
            name: form.name.trim(),
            description: form.description.trim(),
            quantity: Number(form.quantity),
            price: Number(form.price)
        };

        if (
            !payload.name ||
            form.quantity === "" ||
            form.price === "" ||
            payload.quantity < 0 ||
            payload.price < 0 ||
            !Number.isFinite(payload.quantity) ||
            !Number.isFinite(payload.price)
        ) {
            setError("Please enter valid product information.");
            return;
        }

        try {
            if (editingId) {
                await api.put(`/products/${editingId}`, payload);
                setSuccess("Product updated successfully.");
            } else {
                await api.post("/products", payload);
                setSuccess("Product added successfully.");
            }

            setShowForm(false);
            setForm(emptyForm);
            setEditingId(null);

            await fetchProducts();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save product."
            );
        }
    };

    // Delete product
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await api.delete(`/products/${id}`);

            setSuccess("Product deleted successfully.");

            await fetchProducts();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete product."
            );
        }
    };

    return (
        <div className="products-page">

            <div className="page-heading">
                <div>
                    <h1>Product Management</h1>
                    <p>Manage your inventory products.</p>
                </div>

                <button
                    className="primary-button"
                    onClick={openAddForm}
                >
                    <Plus size={18} />
                    Add Product
                </button>
            </div>

            {error && (
                <div className="alert-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="alert-success">
                    {success}
                </div>
            )}

            {/* Product form */}
            {showForm && (
                <div className="product-form-card">

                    <div className="form-heading">
                        <h2>
                            {editingId ? "Edit Product" : "Add New Product"}
                        </h2>

                        <button
                            className="close-button"
                            onClick={() => setShowForm(false)}
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="product-form-grid">

                            <div className="form-group">
                                <label>Product Name</label>

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Enter product name"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Description</label>

                                <input
                                    type="text"
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Product description"
                                />
                            </div>

                            <div className="form-group">
                                <label>Quantity</label>

                                <input
                                    type="number"
                                    name="quantity"
                                    min="0"
                                    step="1"
                                    value={form.quantity}
                                    onChange={handleChange}
                                    placeholder="Enter quantity"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Price</label>

                                <input
                                    type="number"
                                    name="price"
                                    min="0"
                                    step="0.01"
                                    value={form.price}
                                    onChange={handleChange}
                                    placeholder="Enter price"
                                    required
                                />
                            </div>

                        </div>

                        <button
                            type="submit"
                            className="primary-button"
                        >
                            {editingId ? "Update Product" : "Save Product"}
                        </button>

                    </form>
                </div>
            )}

            {/* Products table */}
            <div className="products-table-card">

                <div className="table-heading">
                    <div>
                        <Package size={21} />
                        <h2>All Products</h2>
                    </div>

                    <span>{products.length} products</span>
                </div>

                {loading ? (
                    <p className="table-message">Loading products...</p>
                ) : products.length === 0 ? (
                    <p className="table-message">No products found.</p>
                ) : (
                    <div className="table-wrapper">

                        <table className="products-table">

                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Product Name</th>
                                    <th>Description</th>
                                    <th>Quantity</th>
                                    <th>Price</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {products.map((product) => (
                                    <tr key={product.id}>
                                        <td>#{product.id}</td>

                                        <td className="product-name">
                                            {product.name}
                                        </td>

                                        <td>
                                            {product.description || "-"}
                                        </td>

                                        <td>
                                            <span className="quantity-badge">
                                                {product.quantity}
                                            </span>
                                        </td>

                                        <td>
                                            {Number(product.price).toLocaleString()}
                                        </td>

                                        <td>
                                            <div className="action-buttons">

                                                <button
                                                    className="edit-button"
                                                    onClick={() => openEditForm(product)}
                                                    title="Edit product"
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    className="delete-button"
                                                    onClick={() => handleDelete(product.id)}
                                                    title="Delete product"
                                                >
                                                    <Trash2 size={17} />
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

export default Products;
