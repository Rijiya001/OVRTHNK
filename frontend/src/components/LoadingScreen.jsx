import { useEffect, useState } from 'react';

export default function LoadingScreen() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Hide the loading screen entirely after the animation finishes
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 3000); // 3 seconds total duration

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="crazy-loading-screen">
      <div className="loading-content">
        <h1 className="loading-text">OVR<span>TH</span>NK</h1>
        <div className="loading-spinner"></div>
      </div>
    </div>
  );
}
