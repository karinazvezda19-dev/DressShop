import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Favorites() {
    const { favorites, toggleFavorite, addToCart } = useCart();
    const navigate = useNavigate();

    return (
        <div className="app-container">
            <header className="header">
                <button onClick={() => navigate('/')} className="back-btn">←</button>
                <h1>Favorites</h1>
            </header>

            {favorites.length === 0 ? (
                <div className="empty-state">You haven't saved any masterpieces yet.</div>
            ) : (
                <div className="product-grid">
                    {favorites.map(product => (
                        <div key={product.id} className="product-card">
                            <button
                                className="fav-btn active"
                                onClick={() => toggleFavorite(product)}
                            >
                                ❤️
                            </button>
                            <img src={product.image} alt={product.name} className="product-image" />
                            <div className="product-info">
                                <div className="product-name">{product.name}</div>
                                <div className="product-footer">
                                    <div className="product-price">{product.price}</div>
                                    <button
                                        className="add-cart-btn"
                                        onClick={() => addToCart(product)}
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Favorites;
