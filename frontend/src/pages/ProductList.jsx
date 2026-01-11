import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../firebase';
import { collection, getDocs, deleteDoc, doc, addDoc, serverTimestamp } from 'firebase/firestore';
import { useCart } from '../context/CartContext';

function ProductList() {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const { addToCart, toggleFavorite, isFavorite, cartCount } = useCart();

    const categories = ['All', 'Dresses', 'Accessories', 'Shoes', 'Outerwear', 'Sale'];

    const seedProducts = async () => {
        const samples = [
            { name: "Royal Velvet Evening Gown", price: "$1,200", category: "Dresses", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80" },
            { name: "Satin Pearl Stilettos", price: "$450", category: "Shoes", image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80" },
            { name: "Burgundy Silk Scarf", price: "$120", category: "Accessories", image: "https://images.unsplash.com/photo-1601054704854-1a2e79dea4d3?auto=format&fit=crop&w=800&q=80" },
            { name: "Cashmere Winter Coat", price: "$890", category: "Outerwear", image: "https://images.unsplash.com/photo-1539533330585-b33b499166ec?auto=format&fit=crop&w=800&q=80" }
        ];

        for (const p of samples) {
            await addDoc(collection(db, 'products'), {
                ...p,
                createdAt: serverTimestamp()
            });
        }
        window.location.reload(); // Refresh to see data
    };

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, 'products'));
                const productsList = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setProducts(productsList);
                setFilteredProducts(productsList);
            } catch (error) {
                console.error("Error fetching products: ", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const handleDelete = async (productId) => {
        if (!window.confirm("Are you sure you want to remove this piece from the collection?")) return;

        try {
            await deleteDoc(doc(db, 'products', productId));
            setProducts(prev => prev.filter(p => p.id !== productId));
        } catch (error) {
            console.error("Error deleting product: ", error);
            alert("Error removing product. Please check your permissions.");
        }
    };

    useEffect(() => {
        let result = products;

        if (selectedCategory !== 'All') {
            result = result.filter(p => p.category === selectedCategory);
        }

        if (searchTerm) {
            result = result.filter(p =>
                p.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        setFilteredProducts(result);
    }, [searchTerm, selectedCategory, products]);

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        if (value.trim()) {
            const matches = products
                .filter(p => p.name.toLowerCase().includes(value.toLowerCase()))
                .map(p => p.name)
                .slice(0, 5); // Limit to 5 suggestions
            setSuggestions([...new Set(matches)]); // Unique suggestions
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    const handleSuggestionClick = (name) => {
        setSearchTerm(name);
        setSuggestions([]);
        setShowSuggestions(false);
    };

    const [expandedIds, setExpandedIds] = useState([]);

    const toggleExpand = (id) => {
        setExpandedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const getDiscount = (current, original) => {
        if (!original || isNaN(parseFloat(original.replace(/[^0-9.]/g, ''))) || isNaN(parseFloat(current.replace(/[^0-9.]/g, '')))) return null;
        const cur = parseFloat(current.replace(/[^0-9.]/g, ''));
        const orig = parseFloat(original.replace(/[^0-9.]/g, ''));
        if (orig <= cur) return null;
        return Math.round(((orig - cur) / orig) * 100);
    };

    const telegram = window.Telegram?.WebApp;
    const currentUserId = telegram?.initDataUnsafe?.user?.id || 'guest';

    return (
        <div className="app-container">
            <header className="header">
                <div className="logo-container">
                    <span className="logo-emoji">👗</span>
                    <span className="logo-text">VINI</span>
                </div>
                <div className="header-subtitle">Haute Couture Collection</div>
            </header>

            <div className="promo-section">
                {/* ... existing promo banners ... */}
                <div className="promo-banner">
                    <div className="promo-tag">LIMITED OFFER</div>
                    <div className="promo-title">Grand Opening Sale</div>
                    <div className="promo-subtitle">Up to 40% off on all accessories</div>
                    <div className="promo-decoration">👗</div>
                </div>
                <div className="promo-banner" style={{ background: 'linear-gradient(135deg, var(--primary-burgundy-light), var(--accent-sage))' }}>
                    <div className="promo-tag">NEW ARRIVAL</div>
                    <div className="promo-title">Spring Collection</div>
                    <div className="promo-subtitle">Discover the refined items of 2026</div>
                    <div className="promo-decoration">✨</div>
                </div>
            </div>

            <div className="search-container">
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search collection..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    onFocus={() => searchTerm && setShowSuggestions(true)}
                />
                {showSuggestions && suggestions.length > 0 && (
                    <div className="suggestions-dropdown">
                        {suggestions.map((name, index) => (
                            <div
                                key={index}
                                className="suggestion-item"
                                onClick={() => handleSuggestionClick(name)}
                            >
                                🔍 {name}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="categories-scroll">
                {categories.map(cat => (
                    <button
                        key={cat}
                        className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
                        onClick={() => setSelectedCategory(cat)}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="loader">REFINING COLLECTION...</div>
            ) : (
                <>
                    {products.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '40px' }}>
                            <p className="empty-state">The collection is waiting for its first masterpiece.</p>
                            <button className="btn-primary" onClick={seedProducts} style={{ width: 'auto', padding: '12px 24px', margin: '20px auto' }}>
                                Seed Sample Collection
                            </button>
                        </div>
                    )}
                    <div className="product-grid" style={{ paddingBottom: '100px' }}>
                        {filteredProducts.length > 0 ? (
                            filteredProducts.map(product => {
                                const discount = getDiscount(product.price, product.originalPrice);
                                const isIphone = product.category === 'Tech' || product.name.toLowerCase().includes('iphone');
                                const isOwner = product.sellerId === currentUserId;

                                return (
                                    <div key={product.id} className={`product-card ${isIphone ? 'iphone-style' : ''}`}>
                                        {discount && <div className="discount-badge">-{discount}%</div>}

                                        {isOwner && (
                                            <>
                                                <button
                                                    className="delete-btn"
                                                    onClick={() => handleDelete(product.id)}
                                                    title="Delete product"
                                                >
                                                    🗑️
                                                </button>

                                                <Link to={`/edit/${product.id}`} className="edit-btn" title="Edit product">
                                                    ✏️
                                                </Link>
                                            </>
                                        )}

                                        <button
                                            className={`fav-btn ${isFavorite(product.id) ? 'active' : ''}`}
                                            onClick={() => toggleFavorite(product)}
                                        >
                                            {isFavorite(product.id) ? '❤️' : '🤍'}
                                        </button>

                                        <div className="carousel-container">
                                            {/* Link wrapper for the whole card content */}
                                            <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                                <div className="carousel-track">
                                                    {(product.imageUrls || [product.image]).map((url, i) => (
                                                        <img key={i} src={url} alt={`${product.name} ${i}`} className="product-image" />
                                                    ))}
                                                </div>
                                            </Link>
                                            {(product.imageUrls?.length > 1) && (
                                                <div className="carousel-dots">
                                                    {product.imageUrls.map((_, i) => (
                                                        <div key={i} className="dot"></div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="product-info">
                                            <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                                <div className="product-name">{product.name}</div>
                                            </Link>

                                            {product.description && (
                                                <div className="description-container">
                                                    <p className={`product-description ${expandedIds.includes(product.id) ? 'expanded' : ''}`}>
                                                        {product.description}
                                                    </p>
                                                    <button className="show-more" onClick={() => toggleExpand(product.id)}>
                                                        {expandedIds.includes(product.id) ? 'Show less' : 'Read more...'}
                                                    </button>
                                                </div>
                                            )}

                                            <div className="product-footer">
                                                <div className="price-container">
                                                    <div className="product-price">{product.price}</div>
                                                    {discount && <div className="old-price">{product.originalPrice}</div>}
                                                </div>
                                                <button
                                                    className="add-cart-btn-large"
                                                    onClick={() => addToCart(product)}
                                                >
                                                    Add to Bag +
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        ) : products.length > 0 ? (
                            <div className="empty-state" style={{ gridColumn: '1/-1' }}>No masterpieces found for this selection.</div>
                        ) : null}
                    </div>
                </>
            )}

            <nav className="bottom-nav">
                <Link to="/" className="nav-item">
                    <span className="nav-icon">🏠</span>
                    <span className="nav-label">Home</span>
                </Link>
                <Link to="/favorites" className="nav-item">
                    <span className="nav-icon">❤️</span>
                    <span className="nav-label">Favs</span>
                </Link>
                <Link to="/add" className="nav-item center-item">
                    <div className="plus-btn">+</div>
                </Link>
                <Link to="/cart" className="nav-item">
                    <span className="nav-icon">
                        🛒
                        {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
                    </span>
                    <span className="nav-label">Cart</span>
                </Link>
                <Link to="/profile" className="nav-item active">
                    <span className="nav-icon">👤</span>
                    <span className="nav-label">Me</span>
                </Link>
            </nav>
        </div>
    );
}

export default ProductList;
