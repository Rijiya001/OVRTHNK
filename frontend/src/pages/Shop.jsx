import { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import ImageSlider from '../components/ImageSlider';

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const { addToCart } = useAppContext();

  useEffect(() => {
    fetch('http://localhost:3000/api/products')
      .then(res => res.json())
      .then(data => setProducts(data.products))
      .catch(err => console.error(err));
  }, []);

  const filtered = products.filter(p => {
    if (filter !== 'All' && p.category !== filter) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const getImages = (product) => {
    if (product.images && product.images.length > 0) return product.images;
    if (product.image) return [product.image];
    return [];
  };

  return (
    <section className="shop-section" id="shop">
      <div className="section-heading">
        <div>
          <p className="eyebrow">The weekly rotation</p>
          <h2>Good clothes, <em>no noise.</em></h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
          <input 
            type="text" 
            placeholder="Search pieces..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ border: 'none', borderBottom: '1px solid var(--ink)', background: 'transparent', outline: 'none', padding: '5px', font: '14px var(--sans)' }}
          />
          <div className="filter-wrap">
            {['All', 'Tops', 'Bottoms', 'Layers'].map(cat => (
              <button 
                key={cat}
                onClick={() => setFilter(cat)}
                className={`filter-button ${filter === cat ? 'active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>
      
      <div className="product-grid" id="product-grid">
        {filtered.map(product => (
          <div key={product.id} className="product-card">
            <div className="product-image">
              <ImageSlider images={getImages(product)} alt={product.name} />
              {product.inventory === 0 ? (
                <span className="product-tag" style={{ background: '#a33131', color: 'white' }}>Out of stock</span>
              ) : (
                product.tag && <span className="product-tag">{product.tag}</span>
              )}
              {product.inventory === 0 ? (
                <button className="quick-add" disabled style={{ background: '#ddd', color: '#888', cursor: 'not-allowed' }}>Out of stock</button>
              ) : (
                <button className="quick-add" onClick={() => addToCart(product)}>Add to bag - &#8377;{product.price}</button>
              )}
            </div>
            <div className="product-info">
              <div>
                <h3>{product.name}</h3>
                <span className="product-category">{product.color}</span>
              </div>
              <p>&#8377;{product.price}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
