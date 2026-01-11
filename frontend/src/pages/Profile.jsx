import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, storage } from '../firebase';
import { doc, getDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

function Profile() {
    const [nickname, setNickname] = useState('');
    const [lastName, setLastName] = useState('');
    const [avatarUrl, setAvatarUrl] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [chats, setChats] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const tg = window.Telegram?.WebApp;
    const uid = tg?.initDataUnsafe?.user?.id?.toString() || 'guest';

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const docRef = doc(db, 'users', uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setNickname(data.nickname || '');
                    setLastName(data.lastName || '');
                    setAvatarUrl(data.avatarUrl || '');
                } else {
                    // Pre-fill from TG
                    setNickname(tg?.initDataUnsafe?.user?.first_name || '');
                    setLastName(tg?.initDataUnsafe?.user?.last_name || '');
                }

                // Fetch Chats
                const chatsQuery = query(collection(db, 'chats'), where('buyerId', '==', uid));
                const chatsSnap = await getDocs(chatsQuery);
                setChats(chatsSnap.docs.map(d => ({ id: d.id, ...d.data() })));

            } catch (error) {
                console.error("Error fetching profile:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [uid, tg]);

    const handleAvatarChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        try {
            const storageRef = ref(storage, `avatars/${uid}`);
            await uploadBytes(storageRef, file);
            const url = await getDownloadURL(storageRef);
            setAvatarUrl(url);
            // Auto-save avatar update
            await setDoc(doc(db, 'users', uid), { avatarUrl: url }, { merge: true });
        } catch (error) {
            console.error("Avatar upload failed:", error);
        } finally {
            setUploading(false);
        }
    };

    const handleSave = async () => {
        try {
            await setDoc(doc(db, 'users', uid), {
                nickname,
                lastName,
                avatarUrl,
                updatedAt: new Date()
            }, { merge: true });
            setIsEditing(false);
        } catch (error) {
            console.error("Error saving profile:", error);
            alert("Failed to save profile.");
        }
    };

    if (loading) return <div className="loader">CURATING YOUR PROFILE...</div>;

    return (
        <div className="app-container">
            <header className="header">
                <button onClick={() => navigate('/')} className="back-btn" style={{ position: 'absolute', left: '20px' }}>←</button>
                <div className="logo-container">
                    <span className="logo-text">ME</span>
                </div>
            </header>

            <div className="profile-content">
                <div className="avatar-section">
                    <div className="avatar-container">
                        {avatarUrl ? (
                            <img src={avatarUrl} alt="Avatar" className="profile-avatar" />
                        ) : (
                            <div className="avatar-placeholder">👤</div>
                        )}
                        <label className="avatar-upload-overlay">
                            📷
                            <input type="file" onChange={handleAvatarChange} style={{ display: 'none' }} accept="image/*" />
                        </label>
                    </div>
                </div>

                {isEditing ? (
                    <div className="form-container" style={{ margin: '0' }}>
                        <div className="input-group">
                            <label className="input-label">Nickname</label>
                            <input
                                type="text"
                                className="input-field"
                                value={nickname}
                                onChange={(e) => setNickname(e.target.value)}
                                placeholder="Your boutique alias"
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Last Name (Optional)</label>
                            <input
                                type="text"
                                className="input-field"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                placeholder="Family name"
                            />
                        </div>
                        <button className="btn-primary" onClick={handleSave}>SAVE PROFILE</button>
                    </div>
                ) : (
                    <div className="profile-info-display">
                        <h2 className="profile-name">{nickname} {lastName}</h2>
                        <button className="edit-profile-btn" onClick={() => setIsEditing(true)}>Edit Profile Details</button>
                    </div>
                )}

                <div className="chats-section">
                    <h3 className="section-title">My Boutique Contacts</h3>
                    {chats.length > 0 ? (
                        <div className="chat-list">
                            {chats.map(chat => (
                                <div key={chat.id} className="chat-card">
                                    <div className="chat-icon">💬</div>
                                    <div className="chat-details">
                                        <div className="chat-product">{chat.productName}</div>
                                        <div className="chat-meta">Seller ID: {chat.sellerId}</div>
                                    </div>
                                    <button className="open-chat-btn" onClick={() => alert('Opening TG Chat...')}>Open</button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="empty-state">No active chats. Contact a seller to start a conversation!</p>
                    )}
                </div>
            </div>

            <nav className="bottom-nav">
                <button onClick={() => navigate('/')} className="nav-item">
                    <span className="nav-icon">🏠</span>
                    <span className="nav-label">Home</span>
                </button>
                <button onClick={() => navigate('/favorites')} className="nav-item">
                    <span className="nav-icon">❤️</span>
                    <span className="nav-label">Favs</span>
                </button>
                <button onClick={() => navigate('/add')} className="nav-item center-item">
                    <div className="plus-btn">+</div>
                </button>
                <button onClick={() => navigate('/cart')} className="nav-item">
                    <span className="nav-icon">🛒</span>
                    <span className="nav-label">Cart</span>
                </button>
                <div className="nav-item active">
                    <span className="nav-icon">👤</span>
                    <span className="nav-label">Me</span>
                </div>
            </nav>
        </div>
    );
}

export default Profile;
