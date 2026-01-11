import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { db, storage } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

function EditProduct() {
    const { id } = useParams();
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [originalPrice, setOriginalPrice] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('Dresses');
    const [existingImageUrls, setExistingImageUrls] = useState([]);
    const [newImageFiles, setNewImageFiles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    const categories = ['Dresses', 'Accessories', 'Shoes', 'Outerwear', 'Tech', 'Sale'];

    useEffect(() => {
        const fetchProduct = async () => {
            const telegram = window.Telegram?.WebApp;
            const currentUserId = telegram?.initDataUnsafe?.user?.id || 'guest';

            try {
                const docRef = doc(db, 'products', id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();

                    // Ownership Security Check
                    if (data.sellerId !== currentUserId) {
                        alert("Permission denied. Only the owner can edit this piece.");
                        navigate('/');
                        return;
                    }

                    setName(data.name || '');
                    setPrice(data.price || '');
                    setOriginalPrice(data.originalPrice || '');
                    setDescription(data.description || '');
                    setCategory(data.category || 'Dresses');
                    setExistingImageUrls(data.imageUrls || (data.image ? [data.image] : []));
                } else {
                    alert('Product not found');
                    navigate('/');
                }
            } catch (error) {
                console.error("Error fetching product: ", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProduct();
    }, [id, navigate]);

    const handleFileChange = (e) => {
        if (e.target.files) {
            setNewImageFiles(Array.from(e.target.files));
        }
    };

    const uploadNewImages = async () => {
        const urls = [];
        for (const file of newImageFiles) {
            const storageRef = ref(storage, `products/${Date.now()}_${file.name}`);
            await uploadBytes(storageRef, file);
            const url = await getDownloadURL(storageRef);
            urls.push(url);
        }
        return urls;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const newlyUploadedUrls = await uploadNewImages();
            const finalImageUrls = [...existingImageUrls, ...newlyUploadedUrls];

            const docRef = doc(db, 'products', id);
            await updateDoc(docRef, {
                name,
                price,
                originalPrice,
                description,
                category,
                imageUrls: finalImageUrls,
                image: finalImageUrls[0] // Main image
            });
            navigate('/');
        } catch (error) {
            console.error("Error updating product: ", error);
            alert('Error updating product.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const removeExistingImage = (url) => {
        setExistingImageUrls(prev => prev.filter(u => u !== url));
    };

    if (isLoading) return <div className="loader">FETCHING DETAILS...</div>;

    return (
        <div className="app-container">
            <header className="header">
                <button onClick={() => navigate('/')} className="back-btn">←</button>
                <h1>Edit Piece</h1>
            </header>

            <form onSubmit={handleSubmit} className="form-container">
                <div className="input-group">
                    <label className="input-label">Current Visuals</label>
                    <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', padding: '10px 0' }}>
                        {existingImageUrls.map((url, i) => (
                            <div key={i} style={{ position: 'relative', minWidth: '80px' }}>
                                <img src={url} alt="product" style={{ width: '80px', height: '80px', borderRadius: '10px', objectFit: 'cover' }} />
                                <button
                                    type="button"
                                    onClick={() => removeExistingImage(url)}
                                    style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer' }}
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="input-group">
                    <label className="input-label">Add New Visuals (Select multiple)</label>
                    <input
                        type="file"
                        className="input-field"
                        onChange={handleFileChange}
                        multiple
                        accept="image/*"
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Piece Name</label>
                    <input
                        type="text"
                        className="input-field"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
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
                    />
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

                <div className="input-group">
                    <label className="input-label">Description</label>
                    <textarea
                        className="input-field"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        style={{ minHeight: '100px', resize: 'vertical' }}
                    />
                </div>


                <button
                    type="submit"
                    className="btn-primary"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'UPDATING...' : 'SAVE CHANGES'}
                </button>
            </form>
        </div>
    );
}

export default EditProduct;
