import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Cart() {
    const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
    const navigate = useNavigate();

    const handleCheckout = () => {
        if (cart.length === 0) return;
        alert('Thank you for your order! Our manager will contact you shortly.');
        // Here you could send data to Firebase or a bot webhook
    };

    return (
        <div className="app-container">
            <header className="header">
                <button onClick={() => navigate('/')} className="back-btn">←</button>
                <h1>Your Selection</h1>
            </header>

            <div style={{ padding: '20px' }}>
                {cart.length === 0 ? (
                    <div className="empty-state">Your selection is currently empty.</div>
                ) : (
                    <>
                        {cart.map((item) => (
                            <div key={item.id} className="cart-item">
                                <img src={item.image} alt={item.name} className="cart-item-img" />
                                <div className="cart-item-info">
                                    <div className="product-name">{item.name}</div>
                                    <div className="product-price">{item.price}</div>
                                    <div className="qty-controls">
                                        <button className="qty-btn" onClick={() => updateQuantity(item.id, -1)}>-</button>
                                        <span>{item.quantity}</span>
                                        <button className="qty-btn" onClick={() => updateQuantity(item.id, 1)}>+</button>
                                        <button
                                            onClick={() => removeFromCart(item.id)}
                                            style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#ff4d4d', cursor: 'pointer' }}
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <div style={{
                            marginTop: '30px',
                            padding: '20px',
                            background: 'white',
                            borderRadius: '20px',
                            boxShadow: 'var(--shadow-soft)',
                            border: '1px solid var(--border-delicate)'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', fontWeight: 'bold', fontSize: '1.2rem' }}>
                                <span>Total Investment:</span>
                                <span>${cartTotal.toFixed(2)}</span>
                            </div>
                            <button className="btn-primary" onClick={handleCheckout}>
                                FINALIZE COLLECTION
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default Cart;
