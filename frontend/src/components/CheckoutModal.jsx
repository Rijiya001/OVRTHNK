import { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';

export default function CheckoutModal() {
  const { user, cart, isCheckoutOpen, setIsCheckoutOpen, setIsSuccessOpen, clearCart } = useAppContext();
  const [formData, setFormData] = useState({
    name: user?.name || '', email: user?.email || '', phone: '', address: '', city: '', pincode: '', paymentMethod: 'upi'
  });
  const [error, setError] = useState('');
  const [showQR, setShowQR] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const dialogRef = useRef(null);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({ ...prev, name: user.name, email: user.email }));
    }
  }, [user]);

  useEffect(() => {
    if (isCheckoutOpen && dialogRef.current) {
      if (!dialogRef.current.open) {
        dialogRef.current.showModal();
      }
    } else if (!isCheckoutOpen && dialogRef.current) {
      if (dialogRef.current.open) {
        dialogRef.current.close();
      }
    }
  }, [isCheckoutOpen]);

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const shipping = subtotal >= 2000 ? 0 : 99;
  const total = subtotal + shipping;

  const handleInitialSubmit = (e) => {
    e.preventDefault();
    if (formData.paymentMethod === 'upi') {
      setShowQR(true);
    } else {
      finalizeOrder();
    }
  };

  const finalizeOrder = async () => {
    setError('');
    setIsProcessing(true);
    
    try {
      const res = await fetch('http://localhost:3000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: { ...formData },
          items: cart,
          paymentMethod: formData.paymentMethod
        })
      });
      const data = await res.json();
      if (res.ok) {
        setIsCheckoutOpen(false);
        setIsSuccessOpen(true);
        clearCart();
        setShowQR(false);
      } else {
        setError(data.error || 'Something went wrong');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <dialog id="checkout-modal" ref={dialogRef} onClose={() => setIsCheckoutOpen(false)} style={{ display: isCheckoutOpen ? 'block' : 'none', position: 'fixed', inset: 0, margin: 'auto', zIndex: 100 }}>
      <button className="modal-close checkout-close" onClick={() => setIsCheckoutOpen(false)} aria-label="Close checkout">&times;</button>
      <section className="checkout-wrap" id="checkout-content">
        
        {showQR ? (
          <div style={{ gridColumn: '1 / span 2', padding: '60px 40px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h2>Scan to Pay</h2>
            <p style={{ color: '#666', marginBottom: '30px' }}>Open your UPI app and scan the QR code to securely pay <strong>&#8377;{total}</strong>.</p>
            
            <div style={{ background: '#fff', padding: '20px', display: 'inline-block', border: '1px solid var(--line)', marginBottom: '30px' }}>
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`upi://pay?pa=ovrthnk@upi&pn=OVRTHNK&am=${total}&cu=INR`)}`} alt="Payment QR Code" />
            </div>

            {error && <p className="checkout-error" role="alert">{error}</p>}
            
            <button 
              className="place-order" 
              onClick={finalizeOrder} 
              disabled={isProcessing}
              style={{ maxWidth: '300px', textAlign: 'center' }}
            >
              {isProcessing ? 'Processing...' : 'Simulate Payment Success'}
            </button>
            <button 
              style={{ background: 'transparent', border: 'none', textDecoration: 'underline', marginTop: '20px', cursor: 'pointer', fontSize: '13px' }}
              onClick={() => setShowQR(false)}
            >
              Go back
            </button>
          </div>
        ) : (
          <>
            <div className="checkout-heading">
              <p className="eyebrow">Secure checkout</p>
              <h2>Almost <em>there.</em></h2>
              <p>Delivery across India &middot; Free shipping over &#8377;2,000</p>
            </div>
            
            <form id="checkout-form" className="checkout-form" onSubmit={handleInitialSubmit}>
              <div className="form-section">
                <p className="form-title">Contact</p>
                <label>Full name<input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></label>
                <label>Email address<input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} readOnly={!!user} style={{ color: user ? '#999' : 'inherit' }} /></label>
                <label>Phone number<input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} /></label>
              </div>
              
              <div className="form-section">
                <p className="form-title">Delivery</p>
                <label>Address<input required value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} /></label>
                <div className="form-row">
                  <label>City<input required value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} /></label>
                  <label>Pincode<input required pattern="[0-9]{6}" value={formData.pincode} onChange={e => setFormData({...formData, pincode: e.target.value})} /></label>
                </div>
              </div>
              
              <div className="form-section">
                <p className="form-title">Payment</p>
                <label className="payment-option">
                  <input type="radio" name="paymentMethod" value="upi" checked={formData.paymentMethod === 'upi'} onChange={() => setFormData({...formData, paymentMethod: 'upi'})} />
                  <span><b>UPI / Card</b><small>Scan QR code to pay</small></span>
                </label>
                <label className="payment-option">
                  <input type="radio" name="paymentMethod" value="cod" checked={formData.paymentMethod === 'cod'} onChange={() => setFormData({...formData, paymentMethod: 'cod'})} />
                  <span><b>Cash on delivery</b><small>Pay when your order arrives</small></span>
                </label>
              </div>
              
              {error && <p className="checkout-error" role="alert">{error}</p>}
              <button className="place-order" type="submit">Place order <span>&#8377;{total}</span></button>
            </form>
            
            <aside className="checkout-summary">
              <p className="form-title">Your order</p>
              <div id="checkout-items">
                {cart.map(item => (
                  <div key={`${item.id}-${item.size}`} className="checkout-item">
                    <img src={item.image} alt={item.name} />
                    <div style={{ flex: 1 }}>
                      <span>{item.name}</span>
                      <small>Size: {item.size} &middot; Qty: {item.qty}</small>
                    </div>
                    <span>&#8377;{item.price * item.qty}</span>
                  </div>
                ))}
              </div>
              <div className="summary-line"><span>Subtotal</span><span>&#8377;{subtotal}</span></div>
              <div className="summary-line"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `₹${shipping}`}</span></div>
              <div className="summary-line summary-total"><b>Total</b><b>&#8377;{total}</b></div>
            </aside>
          </>
        )}
      </section>
    </dialog>
  );
}
