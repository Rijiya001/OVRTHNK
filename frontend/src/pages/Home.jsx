import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Summer edit / 2026</p>
          <h1>Made for<br /><em>moving differently.</em></h1>
          <p className="hero-description">Easy silhouettes. Better fabrics. Pieces that go wherever your day takes you.</p>
          <Link className="round-link" to="/shop">Shop the edit</Link>
        </div>
        <div className="hero-photo">
          <img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1400&q=90" alt="Model in relaxed minimal clothing" />
          <span className="photo-label">01 / Everyday uniform</span>
        </div>
        <div className="hero-stamp" aria-hidden="true"><span>DESIGNED<br />FOR THE<br />IN-BETWEEN</span></div>
      </section>

      <section className="category-strip" aria-label="Shop categories">
        <Link to="/shop">All pieces <span>Shop</span></Link>
        <Link to="/shop">T-shirts & shirts <span>Shop</span></Link>
        <Link to="/shop">Denim & bottoms <span>Shop</span></Link>
        <Link to="/shop">Layers <span>Shop</span></Link>
      </section>

      <section className="editorial" id="new">
        <div className="editorial-photo"><img src="https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1200&q=90" alt="Fashionably dressed person in a sunlit room" /></div>
        <div className="editorial-copy">
          <p className="eyebrow">The details matter</p>
          <h2>Not just a basic.</h2>
          <p>We obsess over the small things - the weight of a tee, the drape of a trouser, the pocket that sits just right.</p>
          <Link to="/shop" className="text-link">Meet the collection</Link>
        </div>
      </section>

      <section className="values" id="story">
        <p className="eyebrow">Our point of view</p>
        <h2>Less, but <em>better.</em></h2>
        <div className="value-grid">
          <article><span>01</span><h3>Wear it on repeat</h3><p>Timeless essentials made to outlast a trend cycle.</p></article>
          <article><span>02</span><h3>Feel good in it</h3><p>Soft, considered fabrics that get better with every wear.</p></article>
          <article><span>03</span><h3>For every body</h3><p>Modern fits for anyone who makes them their own.</p></article>
        </div>
      </section>

      <section className="newsletter">
        <p className="eyebrow">A note from us, occasionally</p>
        <h2>Keep it <em>interesting.</em></h2>
        <form id="newsletter-form" onSubmit={(e) => e.preventDefault()}>
          <label className="sr-only" htmlFor="email">Email address</label>
          <input id="email" type="email" placeholder="Your email address" required />
          <button aria-label="Subscribe">Join</button>
        </form>
        <p className="form-message" id="form-message"></p>
      </section>
    </>
  );
}
