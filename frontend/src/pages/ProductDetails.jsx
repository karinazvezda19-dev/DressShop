import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../firebase';
import { doc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useCart } from '../context/CartContext';

function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedColor, setSelectedColor] = useState('');
    const [activeImageIndex, setActiveImageIndex] = useState(0);

    const tg = window.Telegram?.WebApp;
    const currentUserId = tg?.initDataUnsafe?.user?.id || 'guest';

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const docRef = doc(db, 'products', id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setProduct({ id: docSnap.id, ...data });
                    if (data.sizes?.length > 0) setSelectedSize(data.sizes[0]);
                    if (data.colors?.length > 0) setSelectedColor(data.colors[0]);
                } else {
                    alert('Piece not found');
                    navigate('/');
                }
            } catch (error) {
                console.error("Error:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id, navigate]);

    const handleContact = async () => {
        const buyerId = tg?.initDataUnsafe?.user?.id || 'guest';
        const buyerName = tg?.initDataUnsafe?.user?.first_name || 'Guest';

        await addDoc(collection(db, 'chats'), {
            buyerId,
            buyerName,
            sellerId: product.sellerId,
            productId: product.id,
            productName: product.name,
            selectedSize,
            selectedColor,
            timestamp: serverTimestamp()
        });
        alert('Curator contacted! They will reach out to you soon.');
    };

    if (loading) return <div className="loader">REVEALING MASTERPIECE...</div>;
    if (!product) return null;

    const discount = product.originalPrice ? Math.round(((parseFloat(product.originalPrice.replace(/[^0-9.]/g, '')) - parseFloat(product.price.replace(/[^0-9.]/g, ''))) / parseFloat(product.originalPrice.replace(/[^0-9.]/g, ''))) * 100) : null;

    return (
        <div className="app-container">
            <header className="header" style={{ flexDirection: 'row', justifyContent: 'space-between', padding: '20px' }}>
                <button onClick={() => navigate(-1)} className="back-btn">←</button>
                <div className="logo-container">
                    <span className="logo-text">DETAILS</span>
                </div>
                <div style={{ width: '40px' }}></div>
            </header>

            <div className="product-detail-content">
                <div className="detail-hero">
                    <div className="detail-carousel">
                        <img
                            src={(product.imageUrls || [product.image])[activeImageIndex]}
                            alt={product.name}
                            className="detail-main-image"
                        />
                        <div className="detail-thumbnails">
                            {(product.imageUrls || [product.image]).map((url, i) => (
                                <img
                                    key={i}
                                    src={url}
                                    onClick={() => setActiveImageIndex(i)}
                                    className={`thumb ${activeImageIndex === i ? 'active' : ''}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                <div className="detail-info">
                    <div className="detail-header">
                        <h1 className="detail-title">{product.name}</h1>
                        <div className="detail-price-box">
                            <span className="detail-price">{product.price}</span>
                            {discount > 0 && <span className="detail-old-price">{product.originalPrice}</span>}
                        </div>
                    </div>

                    {product.sizes?.length > 0 && (
                        <div className="detail-selection">
                            <label className="selection-label">SELECT SIZE</label>
                            <div className="selection-chips">
                                {product.sizes.map(size => (
                                    <button
                                        key={size}
                                        className={`variation-chip ${selectedSize === size ? 'active' : ''}`}
                                        onClick={() => setSelectedSize(size)}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {product.colors?.length > 0 && (
                        <div className="detail-selection">
                            <label className="selection-label">CHOOSE COLOR</label>
                            <div className="selection-chips">
                                {product.colors.map(color => (
                                    <button
                                        key={color}
                                        className={`variation-chip ${selectedColor === color ? 'active' : ''}`}
                                        onClick={() => setSelectedColor(color)}
                                    >
                                        {color}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="detail-description-section">
                        <label className="selection-label">THE STORY</label>
                        <p className="detail-description">{product.description || 'No description provided for this collection piece.'}</p>
                    </div>

                    <div className="detail-delivery-preview">
                        <span className="delivery-icon">🚚</span>
                        <div className="delivery-text">
                            <strong>Estimated Delivery:</strong>
                            <span>Arrives by {new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}</span>
                        </div>
                    </div>

                    <div className="detail-actions">
                        {product.sellerId !== currentUserId ? (
                            <>
                                <button className="contact-curator-btn" onClick={handleContact}>
                                    MESSAGE CURATOR
                                </button>
                                <button className="add-to-cart-large" onClick={() => addToCart({ ...product, selectedSize, selectedColor })}>
                                    ADD TO CART — {product.price}
                                </button>
                            </>
                        ) : (
                            <Link to={`/edit/${product.id}`} className="btn-primary" style={{ textAlign: 'center' }}>
                                EDIT COLLECTION PIECE
                            </Link>
                        )}
                    </div>
                </div>
            </div>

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
                    <span className="nav-icon">🛒</span>
                    <span className="nav-label">Cart</span>
                </Link>
                <Link to="/profile" className="nav-item">
                    <span className="nav-icon">👤</span>
                    <span className="nav-label">Me</span>
                </Link>
            </nav>
        </div>
    );
}

export default ProductDetails;
