import { useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

export default function SuccessModal() {
  const { isSuccessOpen, setIsSuccessOpen } = useAppContext();
  const navigate = useNavigate();
  const dialogRef = useRef(null);

  useEffect(() => {
    if (isSuccessOpen && dialogRef.current) {
      if (!dialogRef.current.open) {
        dialogRef.current.showModal();
      }
    } else if (!isSuccessOpen && dialogRef.current) {
      if (dialogRef.current.open) {
        dialogRef.current.close();
      }
    }
  }, [isSuccessOpen]);

  if (!isSuccessOpen) return null;

  const handleDone = () => {
    setIsSuccessOpen(false);
    navigate('/');
  };

  // Calculate delivery date (3-5 days from now)
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 4);

  return (
    <dialog id="success-modal" ref={dialogRef} onClose={() => setIsSuccessOpen(false)} style={{ display: isSuccessOpen ? 'block' : 'none', position: 'fixed', inset: 0, margin: 'auto', zIndex: 100 }}>
      <section className="success-content">
        <div className="success-mark">&check;</div>
        <p className="eyebrow">Order confirmed</p>
        <h2>That&rsquo;s <em>very</em><br />good taste.</h2>
        <p id="success-text">
          Your order has been placed successfully.<br/><br/>
          <strong>Expected Delivery:</strong> {deliveryDate.toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <button className="done-button" onClick={handleDone}>Back to OVRTHNK</button>
      </section>
    </dialog>
  );
}
