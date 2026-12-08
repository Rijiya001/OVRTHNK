import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

export default function Profile() {
  const { user, login } = useAppContext();
  const [profileData, setProfileData] = useState({ orders: [], wishlistProducts: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');

  const [editForm, setEditForm] = useState({ name: '', email: '', password: '' });
  const [editMessage, setEditMessage] = useState('');

  useEffect(() => {
    if (user) {
      setEditForm({ name: user.name, email: user.email, password: '' });
      fetch(`http://localhost:3000/api/user/profile/${user.id}`)
        .then(res => res.json())
        .then(data => {
          setProfileData(data);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [user]);

  if (!user) return <Navigate to="/login" />;
  if (loading) return <div style={{ padding: '100px 20px', textAlign: 'center' }}>Loading...</div>;

  const orders = profileData.orders || [];
  const wishlistProducts = profileData.wishlistProducts || [];

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setEditMessage('');
    try {
      const res = await fetch(`http://localhost:3000/api/user/profile/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      });
      const data = await res.json();
      if (res.ok) {
        login(data.user);
        setEditMessage('Profile updated successfully.');
        setEditForm({ ...editForm, password: '' });
      } else {
        setEditMessage(data.error || 'Failed to update profile.');
      }
    } catch(err) {
      setEditMessage('An error occurred.');
    }
  };

  const deliverySteps = ['Processing', 'Shipped', 'Out for Delivery', 'Delivered'];

  return (
    <div className="admin-layout" style={{ maxWidth: '1000px' }}>
      <aside>
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '28px', marginBottom: '5px' }}>{user.name}</h1>
          <p style={{ color: '#666', fontSize: '13px' }}>{user.email}</p>
        </div>
        <nav className="admin-nav">
          <button onClick={() => setActiveTab('orders')} className={activeTab === 'orders' ? 'active' : ''}>Order History</button>
          <button onClick={() => setActiveTab('wishlist')} className={activeTab === 'wishlist' ? 'active' : ''}>Wishlist</button>
          <button onClick={() => setActiveTab('edit')} className={activeTab === 'edit' ? 'active' : ''}>Edit Profile</button>
          <button onClick={() => setActiveTab('settings')} className={activeTab === 'settings' ? 'active' : ''}>Settings</button>
        </nav>
      </aside>

      <div>
        {activeTab === 'orders' && (
          <section>
            <h2 style={{ fontSize: '24px', marginBottom: '20px', borderBottom: '1px solid var(--line)', paddingBottom: '10px' }}>Order History</h2>
            {orders.length === 0 ? (
              <p style={{ fontSize: '13px', color: '#666' }}>You haven't placed any orders yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                {orders.map(order => {
                  const currentStep = deliverySteps.indexOf(order.deliveryStatus || 'Processing');
                  return (
                    <div key={order.reference} style={{ border: '1px solid var(--line)', padding: '25px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                        <div>
                          <strong style={{ fontSize: '16px' }}>Order #{order.reference}</strong>
                          <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                            {new Date(order.createdAt).toLocaleDateString()} &middot; {order.items.length} items &middot; &#8377;{order.total}
                          </div>
                        </div>
                        <span style={{ textTransform: 'uppercase', fontSize: '10px', background: 'var(--lime)', padding: '5px 10px', height: 'fit-content' }}>
                          {order.paymentMethod === 'cod' ? 'COD' : 'Paid'}
                        </span>
                      </div>
                      
                      <div style={{ marginBottom: '20px' }}>
                        <p style={{ fontSize: '12px', fontWeight: 600, marginBottom: '10px' }}>Delivery Status: {order.deliveryStatus || 'Processing'}</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
                          <div style={{ position: 'absolute', top: '50%', left: '0', right: '0', height: '2px', background: 'var(--line)', zIndex: 0, transform: 'translateY(-50%)' }}></div>
                          <div style={{ position: 'absolute', top: '50%', left: '0', width: `${(currentStep / 3) * 100}%`, height: '2px', background: 'var(--ink)', zIndex: 1, transform: 'translateY(-50%)', transition: 'width 0.3s' }}></div>
                          
                          {deliverySteps.map((step, idx) => (
                            <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, background: 'var(--paper)', padding: '0 10px' }}>
                              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: idx <= currentStep ? 'var(--ink)' : 'var(--line)', marginBottom: '5px' }}></div>
                              <span style={{ fontSize: '10px', color: idx <= currentStep ? 'var(--ink)' : '#999', fontFamily: 'var(--mono)', textAlign: 'center' }}>{step}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <details style={{ fontSize: '13px' }}>
                        <summary style={{ cursor: 'pointer', color: '#666' }}>View items</summary>
                        <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {order.items.map(item => (
                            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--line)', paddingTop: '10px' }}>
                              <span>{item.qty}x {item.name} (Size: {item.size})</span>
                              <span>&#8377;{item.price * item.qty}</span>
                            </div>
                          ))}
                        </div>
                      </details>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {activeTab === 'wishlist' && (
          <section>
            <h2 style={{ fontSize: '24px', marginBottom: '20px', borderBottom: '1px solid var(--line)', paddingBottom: '10px' }}>Your Wishlist</h2>
            {wishlistProducts.length === 0 ? (
              <p style={{ fontSize: '13px', color: '#666' }}>Your wishlist is empty.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                {wishlistProducts.map(product => (
                  <div key={product.id} style={{ display: 'flex', gap: '15px', alignItems: 'center', border: '1px solid var(--line)', padding: '10px' }}>
                    <img src={product.image} alt={product.name} style={{ width: '60px', height: '80px', objectFit: 'cover' }} />
                    <div>
                      <h4 style={{ fontSize: '14px', margin: '0 0 5px 0' }}>{product.name}</h4>
                      <p style={{ color: '#666', fontSize: '12px', margin: 0 }}>&#8377;{product.price}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'edit' && (
          <section>
            <h2 style={{ fontSize: '24px', marginBottom: '20px', borderBottom: '1px solid var(--line)', paddingBottom: '10px' }}>Edit Profile</h2>
            <form onSubmit={handleUpdateProfile} style={{ maxWidth: '400px' }}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '11px', marginBottom: '5px' }}>Full Name</label>
                <input type="text" required value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid var(--line)', background: 'transparent' }} />
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '11px', marginBottom: '5px' }}>Email Address</label>
                <input type="email" required value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid var(--line)', background: 'transparent' }} />
              </div>
              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', fontSize: '11px', marginBottom: '5px' }}>New Password (leave blank to keep current)</label>
                <input type="password" value={editForm.password} onChange={e => setEditForm({...editForm, password: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid var(--line)', background: 'transparent' }} />
              </div>
              <button type="submit" style={{ background: 'var(--ink)', color: '#fff', border: 'none', padding: '12px 20px', cursor: 'pointer', fontWeight: 600 }}>Save Changes</button>
              {editMessage && <p style={{ marginTop: '15px', fontSize: '13px', color: editMessage.includes('success') ? 'green' : 'red' }}>{editMessage}</p>}
            </form>
          </section>
        )}

        {activeTab === 'settings' && (
          <section>
            <h2 style={{ fontSize: '24px', marginBottom: '20px', borderBottom: '1px solid var(--line)', paddingBottom: '10px' }}>Preferences</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '500px' }}>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                <div>
                  <strong style={{ display: 'block', fontSize: '14px', marginBottom: '3px' }}>Order Updates</strong>
                  <span style={{ fontSize: '12px', color: '#666' }}>Receive SMS notifications about your delivery status.</span>
                </div>
                <input type="checkbox" defaultChecked style={{ accentColor: 'var(--ink)', transform: 'scale(1.2)' }} />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                <div>
                  <strong style={{ display: 'block', fontSize: '14px', marginBottom: '3px' }}>Newsletter</strong>
                  <span style={{ fontSize: '12px', color: '#666' }}>Occasional emails about new collections and early access.</span>
                </div>
                <input type="checkbox" defaultChecked style={{ accentColor: 'var(--ink)', transform: 'scale(1.2)' }} />
              </label>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
