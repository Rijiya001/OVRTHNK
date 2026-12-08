import { useAppContext } from '../context/AppContext';

export default function CartPanel() {
  const { cart, removeFromCart, isCartOpen, setIsCartOpen, setIsCheckoutOpen } = useAppContext();

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.qty), 0);
  const cartCount = cart.reduce((total, item) => total + item.qty, 0);

  const handleCheckoutClick = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <>
      <div 
        className={`overlay ${isCartOpen ? 'show' : ''}`} 
        onClick={() => setIsCartOpen(false)}
      ></div>
      <aside className={`cart-panel ${isCartOpen ? 'open' : ''}`} aria-label="Shopping bag">
        <div className="cart-header">
          <h2>Your bag <span>({cartCount})</span></h2>
          <button className="close-cart" onClick={() => setIsCartOpen(false)} aria-label="Close bag">Close</button>
        </div>
        
        <div className="cart-items">
          {cart.length === 0 ? (
            <p className="empty-cart">Your bag is feeling light.<br />Add something good.</p>
          ) : (
            cart.map(item => (
              <div key={`${item.id}-${item.size}`} className="cart-item">
                <img src={item.image} alt={item.name} />
                <div>
                  <h3>{item.name}</h3>
                  <p>Size: {item.size} &middot; Qty: {item.qty}</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px' }}>&#8377;{item.price * item.qty}</span>
                  <button className="remove-item" onClick={() => removeFromCart(item.id, item.size)}>Remove</button>
                </div>
              </div>
            ))
          )}
        </div>
        
        <div className="cart-footer">
          <div>
            <span>Subtotal</span>
            <strong>&#8377;{cartTotal}</strong>
          </div>
          <small>Shipping calculated at checkout.</small>
          <button className="checkout-button" onClick={handleCheckoutClick} disabled={cart.length === 0}>
            Checkout <span>&#8377;{cartTotal}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
