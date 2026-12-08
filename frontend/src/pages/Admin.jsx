import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

export default function Admin() {
  const { user } = useAppContext();
  const [data, setData] = useState({ products: [], orders: [], users: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const [editingProduct, setEditingProduct] = useState(null);
  const [editForm, setEditForm] = useState({ price: 0, discount: 0 });

  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState({ name: '', category: 'Tops', price: '', color: '', tag: '', inventory: '', description: '', discount: '0' });
  const [uploadedImages, setUploadedImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [addError, setAddError] = useState('');
  const [addSuccess, setAddSuccess] = useState('');

  useEffect(() => {
    if (user?.role === 'admin') {
      fetch('http://localhost:3000/api/admin/data')
        .then(res => res.json())
        .then(resData => {
          setData(resData);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [user]);

  if (!user || user.role !== 'admin') return <Navigate to="/" />;
  if (loading) return <div style={{ padding: '100px 20px', textAlign: 'center' }}>Loading...</div>;

  const totalRevenue = data.orders.reduce((acc, order) => acc + order.total, 0);

  const handleEditClick = (product) => {
    setEditingProduct(product.id);
    setEditForm({ price: product.price, discount: product.discount || 0 });
  };

  const handleSaveProduct = async (id) => {
    try {
      const res = await fetch(`http://localhost:3000/api/admin/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      });
      if (res.ok) {
        const updated = await res.json();
        setData(prev => ({
          ...prev,
          products: prev.products.map(p => p.id === id ? updated.product : p)
        }));
        setEditingProduct(null);
      }
    } catch(e) { console.error(e); }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`http://localhost:3000/api/admin/products/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setData(prev => ({
          ...prev,
          products: prev.products.filter(p => p.id !== id)
        }));
      }
    } catch(e) { console.error(e); }
  };

  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setAddError('');
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('images', files[i]);
      }
      const res = await fetch('http://localhost:3000/api/upload', {
        method: 'POST',
        body: formData
      });
      const result = await res.json();
      if (res.ok) {
        setUploadedImages(prev => [...prev, ...result.urls]);
      } else {
        setAddError(result.error || 'Image upload failed.');
      }
    } catch (err) {
      setAddError('Failed to upload images. Please try again.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setAddError('');
    setAddSuccess('');
    if (uploadedImages.length === 0) {
      setAddError('Please upload at least one product image.');
      return;
    }
    try {
      const res = await fetch('http://localhost:3000/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...addForm, images: uploadedImages })
      });
      const result = await res.json();
      if (res.ok) {
        setData(prev => ({ ...prev, products: [...prev.products, result.product] }));
        setAddForm({ name: '', category: 'Tops', price: '', color: '', tag: '', inventory: '', description: '', discount: '0' });
        setUploadedImages([]);
        setShowAddForm(false);
        setAddSuccess(`"${result.product.name}" has been added successfully!`);
        setTimeout(() => setAddSuccess(''), 4000);
      } else {
        setAddError(result.error || 'Failed to add product.');
      }
    } catch (err) {
      setAddError('Network error. Please try again.');
    }
  };

  return (
    <div className="admin-layout">
      <aside>
        <h2 style={{ fontSize: '24px', marginBottom: '30px' }}>Admin Panel</h2>
        <nav className="admin-nav">
          <button onClick={() => setActiveTab('overview')} className={activeTab === 'overview' ? 'active' : ''}>Overview</button>
          <button onClick={() => setActiveTab('orders')} className={activeTab === 'orders' ? 'active' : ''}>Orders</button>
          <button onClick={() => setActiveTab('products')} className={activeTab === 'products' ? 'active' : ''}>Products</button>
          <button onClick={() => setActiveTab('users')} className={activeTab === 'users' ? 'active' : ''}>Users</button>
          <button onClick={() => setActiveTab('admins')} className={activeTab === 'admins' ? 'active' : ''}>Admins</button>
        </nav>
      </aside>
      
      <div>
        {activeTab === 'overview' && (
          <div>
            <h1 style={{ fontSize: '36px', marginBottom: '30px' }}>Dashboard Overview</h1>
            <div className="stat-grid">
              <div className="stat-card">
                <p style={{ color: '#666', fontSize: '11px', textTransform: 'uppercase', marginBottom: '10px' }}>Total Revenue</p>
                <h3 style={{ fontSize: '24px', margin: 0 }}>&#8377;{totalRevenue.toLocaleString()}</h3>
              </div>
              <div className="stat-card">
                <p style={{ color: '#666', fontSize: '11px', textTransform: 'uppercase', marginBottom: '10px' }}>Total Orders</p>
                <h3 style={{ fontSize: '24px', margin: 0 }}>{data.orders.length}</h3>
              </div>
              <div className="stat-card">
                <p style={{ color: '#666', fontSize: '11px', textTransform: 'uppercase', marginBottom: '10px' }}>Total Products</p>
                <h3 style={{ fontSize: '24px', margin: 0 }}>{data.products.length}</h3>
              </div>
              <div className="stat-card">
                <p style={{ color: '#666', fontSize: '11px', textTransform: 'uppercase', marginBottom: '10px' }}>Registered Users</p>
                <h3 style={{ fontSize: '24px', margin: 0 }}>{data.users.length}</h3>
              </div>
            </div>
            <h3 style={{ fontSize: '18px' }}>Recent Orders</h3>
            <table className="admin-table">
              <thead><tr><th>Reference</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {data.orders.slice(0, 5).map(o => (
                  <tr key={o.reference}>
                    <td>{o.reference}</td>
                    <td>{o.customer.name}</td>
                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td>&#8377;{o.total}</td>
                    <td style={{ textTransform: 'capitalize' }}>{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            <h1 style={{ fontSize: '36px', marginBottom: '30px' }}>All Orders</h1>
            <table className="admin-table">
              <thead><tr><th>Reference</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th><th>Delivery Status</th></tr></thead>
              <tbody>
                {data.orders.map(o => (
                  <tr key={o.reference}>
                    <td>{o.reference}</td>
                    <td>{o.customer.name} ({o.customer.email})</td>
                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td>&#8377;{o.total}</td>
                    <td style={{ textTransform: 'capitalize' }}>{o.paymentMethod}</td>
                    <td>
                      <select 
                        value={o.deliveryStatus || 'Processing'}
                        onChange={async (e) => {
                          const newStatus = e.target.value;
                          try {
                            const res = await fetch(`http://localhost:3000/api/admin/orders/${o.reference}/status`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ deliveryStatus: newStatus })
                            });
                            if (res.ok) {
                              setData(prev => ({
                                ...prev,
                                orders: prev.orders.map(order => order.reference === o.reference ? { ...order, deliveryStatus: newStatus } : order)
                              }));
                            }
                          } catch(err) { console.error(err); }
                        }}
                        style={{ padding: '5px', border: '1px solid var(--line)', background: 'transparent' }}
                      >
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'products' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <h1 style={{ fontSize: '36px', margin: 0 }}>Inventory</h1>
              <button
                onClick={() => { setShowAddForm(!showAddForm); setAddError(''); }}
                style={{ padding: '10px 24px', background: 'var(--ink)', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '13px', letterSpacing: '0.5px' }}
              >
                {showAddForm ? 'Cancel' : '+ Add Product'}
              </button>
            </div>

            {addSuccess && <div style={{ background: '#e8f5e9', color: '#2e7d32', padding: '12px 16px', marginBottom: '20px', fontSize: '13px', borderLeft: '3px solid #2e7d32' }}>{addSuccess}</div>}

            {showAddForm && (
              <form onSubmit={handleAddProduct} style={{ background: '#fff', border: '1px solid var(--line)', padding: '30px', marginBottom: '30px' }}>
                <h3 style={{ marginTop: 0, marginBottom: '20px', fontSize: '18px' }}>New Product</h3>
                {addError && <div style={{ color: '#a33131', marginBottom: '16px', fontSize: '12px' }}>{addError}</div>}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <label style={{ display: 'flex', flexDirection: 'column', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#666' }}>Name *
                    <input required value={addForm.name} onChange={e => setAddForm({...addForm, name: e.target.value})} style={{ marginTop: '6px', padding: '10px', border: '1px solid var(--line)', fontSize: '14px', background: 'transparent' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#666' }}>Category *
                    <select required value={addForm.category} onChange={e => setAddForm({...addForm, category: e.target.value})} style={{ marginTop: '6px', padding: '10px', border: '1px solid var(--line)', fontSize: '14px', background: 'transparent' }}>
                      <option value="Tops">Tops</option>
                      <option value="Bottoms">Bottoms</option>
                      <option value="Layers">Layers</option>
                    </select>
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#666' }}>Price (₹) *
                    <input type="number" required min="1" value={addForm.price} onChange={e => setAddForm({...addForm, price: e.target.value})} style={{ marginTop: '6px', padding: '10px', border: '1px solid var(--line)', fontSize: '14px', background: 'transparent' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#666' }}>Color *
                    <input required value={addForm.color} onChange={e => setAddForm({...addForm, color: e.target.value})} style={{ marginTop: '6px', padding: '10px', border: '1px solid var(--line)', fontSize: '14px', background: 'transparent' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#666' }}>Tag (e.g. New, Bestseller)
                    <input value={addForm.tag} onChange={e => setAddForm({...addForm, tag: e.target.value})} style={{ marginTop: '6px', padding: '10px', border: '1px solid var(--line)', fontSize: '14px', background: 'transparent' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#666' }}>Stock *
                    <input type="number" required min="0" value={addForm.inventory} onChange={e => setAddForm({...addForm, inventory: e.target.value})} style={{ marginTop: '6px', padding: '10px', border: '1px solid var(--line)', fontSize: '14px', background: 'transparent' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#666' }}>Discount (%)
                    <input type="number" min="0" max="100" value={addForm.discount} onChange={e => setAddForm({...addForm, discount: e.target.value})} style={{ marginTop: '6px', padding: '10px', border: '1px solid var(--line)', fontSize: '14px', background: 'transparent' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#666', gridColumn: '1 / -1' }}>Product Images *
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      style={{ marginTop: '6px', padding: '10px', border: '1px dashed var(--line)', fontSize: '14px', background: '#fafafa', cursor: 'pointer' }}
                    />
                    {uploading && <span style={{ marginTop: '6px', fontSize: '12px', color: '#888' }}>Uploading...</span>}
                    {uploadedImages.length > 0 && (
                      <div style={{ display: 'flex', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
                        {uploadedImages.map((url, i) => (
                          <div key={i} style={{ position: 'relative', width: '80px', height: '80px' }}>
                            <img src={`http://localhost:3000${url}`} alt={`Upload ${i+1}`} style={{ width: '80px', height: '80px', objectFit: 'cover', border: '1px solid var(--line)' }} />
                            <button
                              type="button"
                              onClick={() => setUploadedImages(prev => prev.filter((_, idx) => idx !== i))}
                              style={{ position: 'absolute', top: '-6px', right: '-6px', background: '#a33131', color: '#fff', border: 'none', borderRadius: '50%', width: '20px', height: '20px', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}
                            >&times;</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', color: '#666', gridColumn: '1 / -1' }}>Description *
                    <textarea required rows={3} value={addForm.description} onChange={e => setAddForm({...addForm, description: e.target.value})} style={{ marginTop: '6px', padding: '10px', border: '1px solid var(--line)', fontSize: '14px', background: 'transparent', resize: 'vertical', fontFamily: 'inherit' }} />
                  </label>
                </div>
                <button type="submit" style={{ marginTop: '20px', padding: '12px 32px', background: 'var(--ink)', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '13px', letterSpacing: '0.5px' }}>Add Product</button>
              </form>
            )}

            <table className="admin-table">
              <thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Discount (%)</th><th>Stock</th><th>Action</th></tr></thead>
              <tbody>
                {data.products.map(p => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    {editingProduct === p.id ? (
                      <>
                        <td><input type="number" style={{ width: '80px', padding: '4px' }} value={editForm.price} onChange={e => setEditForm({...editForm, price: e.target.value})} /></td>
                        <td><input type="number" style={{ width: '80px', padding: '4px' }} value={editForm.discount} onChange={e => setEditForm({...editForm, discount: e.target.value})} /></td>
                        <td>{p.inventory}</td>
                        <td>
                          <button style={{ padding: '4px 8px', background: 'var(--lime)', border: 'none', cursor: 'pointer', marginRight: '5px' }} onClick={() => handleSaveProduct(p.id)}>Save</button>
                          <button style={{ padding: '4px 8px', background: '#ccc', border: 'none', cursor: 'pointer' }} onClick={() => setEditingProduct(null)}>Cancel</button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td>&#8377;{p.price}</td>
                        <td>{p.discount || 0}%</td>
                        <td>{p.inventory}</td>
                        <td>
                          <button style={{ padding: '4px 8px', background: 'transparent', border: '1px solid var(--ink)', cursor: 'pointer', marginRight: '5px' }} onClick={() => handleEditClick(p)}>Edit</button>
                          <button style={{ padding: '4px 8px', background: '#a33131', color: '#fff', border: 'none', cursor: 'pointer' }} onClick={() => handleDeleteProduct(p.id)}>Delete</button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            <h1 style={{ fontSize: '36px', marginBottom: '30px' }}>Customers</h1>
            <table className="admin-table">
              <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th></tr></thead>
              <tbody>
                {data.users.filter(u => u.role === 'user').map(u => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'admins' && (
          <div>
            <h1 style={{ fontSize: '36px', marginBottom: '30px' }}>Administrators</h1>
            <table className="admin-table">
              <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th></tr></thead>
              <tbody>
                {data.users.filter(u => u.role === 'admin').map(u => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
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
