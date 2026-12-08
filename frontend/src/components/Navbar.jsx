import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

export default function Navbar() {
  const { user, cart, logout, setIsCartOpen, cartBounce } = useAppContext();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const cartCount = cart.reduce((total, item) => total + item.qty, 0);

  return (
    <>
      <div className="announcement">
        Complimentary shipping on orders over &#8377;2,000 <span aria-hidden="true">|</span> Easy 7 day returns
      </div>
      <header className="site-header">
        <Link to="/" className="brand" aria-label="OVRTHNK home">OVR<span>TH</span>NK</Link>
        
        <nav className="main-nav" aria-label="Main navigation">
          <Link to="/shop">Shop</Link>
          <a href="/#new">New in</a>
          <a href="/#story">Our story</a>
          {user?.role === 'admin' && <Link to="/admin" style={{ fontWeight: 'bold' }}>Dashboard</Link>}
        </nav>
        
        <div className="header-actions">
          {user ? (
            <div style={{ display: 'flex', gap: '15px' }}>
              <Link to="/profile" style={{ fontSize: '12px', textDecoration: 'none', color: 'inherit' }}>Profile</Link>
              <button onClick={handleLogout} style={{ border: 'none', background: 'transparent', fontSize: '12px', cursor: 'pointer', color: 'inherit' }}>Logout</button>
            </div>
          ) : (
            <Link to="/login" style={{ fontSize: '12px', textDecoration: 'none', color: 'inherit' }}>Log In</Link>
          )}
          
          <button className="icon-button search-toggle" aria-label="Search" onClick={() => navigate('/shop')}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.7"></circle><path d="m16 16 5 5"></path></svg>
          </button>
          
          <button className={`cart-button ${cartBounce ? 'cart-bump' : ''}`} aria-label="Open shopping bag" onClick={() => setIsCartOpen(true)}>
            Bag <span id="cart-count">{cartCount}</span>
          </button>
        </div>
      </header>
    </>
  );
}
