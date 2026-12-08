import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import CartPanel from './components/CartPanel';
import CheckoutModal from './components/CheckoutModal';
import SuccessModal from './components/SuccessModal';
import LoadingScreen from './components/LoadingScreen';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Admin from './pages/Admin';

export default function App() {
  return (
    <AppProvider>
      <LoadingScreen />
      <Router>
        <Navbar />
        <main id="top">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/login" element={<Login />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
        
        <footer>
          <a className="brand" href="#top">OVR<span>TH</span>NK</a>
          <p>Clothes for the in-between.</p>
          <div>
            <a href="#shop">Instagram</a>
            <a href="#shop">Contact</a>
            <a href="#shop">Shipping & returns</a>
          </div>
          <small>(c) 2026 OVRTHNK</small>
        </footer>

        <CartPanel />
        <CheckoutModal />
        <SuccessModal />
      </Router>
    </AppProvider>
  );
}
