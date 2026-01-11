import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { db, storage } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

function AddProduct() {
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [originalPrice, setOriginalPrice] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('Dresses');
    const [selectedSizes, setSelectedSizes] = useState([]);
    const [selectedColors, setSelectedColors] = useState([]);
    const [imageFiles, setImageFiles] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    const categories = ['Dresses', 'Accessories', 'Shoes', 'Outerwear', 'Tech', 'Sale'];
    const availableSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];
    const availableColors = ['Burgundy', 'Ivory', 'Black', 'Emerald', 'Silk White', 'Midnight Blue', 'Gold'];

    const handleFileChange = (e) => {
        if (e.target.files) {
            setImageFiles(Array.from(e.target.files));
        }
    };

    const uploadImages = async () => {
        const urls = [];
        for (const file of imageFiles) {
            const storageRef = ref(storage, `products/${Date.now()}_${file.name}`);
            await uploadBytes(storageRef, file);
            const url = await getDownloadURL(storageRef);
            urls.push(url);
        }
        return urls;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (imageFiles.length === 0) {
            alert("Please select at least one image.");
            return;
        }
        setIsSubmitting(true);

        const telegram = window.Telegram?.WebApp;
        const sellerId = telegram?.initDataUnsafe?.user?.id || 'guest';

        try {
            const imageUrls = await uploadImages();
            await addDoc(collection(db, 'products'), {
                name,
                price,
                originalPrice,
                description,
                category,
                sizes: selectedSizes,
                colors: selectedColors,
                imageUrls,
                image: imageUrls[0],
                sellerId, // Storing seller's TG ID
                createdAt: serverTimestamp()
            });
            navigate('/');
        } catch (error) {
            console.error("Error adding product: ", error);
            alert('Error creating your masterpiece. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="app-container">
            <header className="header">
                <button onClick={() => navigate('/')} className="back-btn">←</button>
                <h1>Curate Dress</h1>
            </header>

            <form onSubmit={handleSubmit} className="form-container">
                <div className="input-group">
                    <label className="input-label">Product Visuals (Select multiple)</label>
                    <input
                        type="file"
                        className="input-field"
                        onChange={handleFileChange}
                        multiple
                        accept="image/*"
                        required
                    />
                    <small style={{ color: 'var(--text-muted)' }}>
                        {imageFiles.length > 0 ? `${imageFiles.length} files selected` : "No files selected"}
                    </small>
                </div>

                <div className="input-group">
                    <label className="input-label">Piece Name</label>
                    <input
                        type="text"
                        className="input-field"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Midnight Silk Gown"
                        required
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Current Price</label>
                    <input
                        type="text"
                        className="input-field"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="e.g. $2,400"
                        required
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Original Price (for Discount)</label>
                    <input
                        type="text"
                        className="input-field"
                        value={originalPrice}
                        onChange={(e) => setOriginalPrice(e.target.value)}
                        placeholder="e.g. $3,000"
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Description</label>
                    <textarea
                        className="input-field"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe this masterpiece..."
                        style={{ minHeight: '100px', resize: 'vertical' }}
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Available Sizes</label>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', padding: '10px 0' }}>
                        {availableSizes.map(size => (
                            <button
                                type="button"
                                key={size}
                                className={`variation-chip ${selectedSizes.includes(size) ? 'active' : ''}`}
                                onClick={() => setSelectedSizes(prev =>
                                    prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
                                )}
                            >
                                {size}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="input-group">
                    <label className="input-label">Available Colors</label>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', padding: '10px 0' }}>
                        {availableColors.map(color => (
                            <button
                                type="button"
                                key={color}
                                className={`variation-chip ${selectedColors.includes(color) ? 'active' : ''}`}
                                onClick={() => setSelectedColors(prev =>
                                    prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]
                                )}
                            >
                                {color}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="input-group">
                    <label className="input-label">Category</label>
                    <select
                        className="input-field"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        {categories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>


                <button
                    type="submit"
                    className="btn-primary"
                    style={{ marginTop: '10px' }}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'CURATING...' : 'ADD TO COLLECTION'}
                </button>
            </form>
        </div>
    );
}

export default AddProduct;
