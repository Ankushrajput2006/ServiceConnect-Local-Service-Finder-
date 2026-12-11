import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, CalendarDays, Check,
  Clock3, Heart, House, MapPin, Menu, Search,
  ShieldCheck, SlidersHorizontal, Sparkles, Star, Wrench, X
} from 'lucide-react';
import { api, jsonRequest } from './api.js';

const categories = [
  { name: 'Home cleaning', icon: '✦', tone: 'mint' },
  { name: 'Plumbing', icon: '⌁', tone: 'peach' },
  { name: 'Electrical', icon: 'ϟ', tone: 'yellow' },
  { name: 'Home repair', icon: '⌘', tone: 'blue' },
  { name: 'Beauty & wellness', icon: '✿', tone: 'pink' },
  { name: 'Moving', icon: '↗', tone: 'lavender' }
];

const imagePool = [
  'https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=900&q=85'
];

const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value || 0);
const dateLabel = (value) => value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

function App() {
  const [user, setUser] = useState(null);
  const [services, setServices] = useState([]);
  const [filters, setFilters] = useState({ city: '', category: '', rating: '', q: '' });
  const [searchDraft, setSearchDraft] = useState({ city: '', category: '' });
  const [loadingServices, setLoadingServices] = useState(true);
  const [modal, setModal] = useState('');
  const [selectedService, setSelectedService] = useState(null);
  const [notice, setNotice] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [dashboardRefresh, setDashboardRefresh] = useState(0);

  const loadServices = useCallback(async (nextFilters = filters) => {
    setLoadingServices(true);
    try {
      const params = new URLSearchParams();
      Object.entries(nextFilters).forEach(([key, value]) => value && params.set(key, value));
      const result = await api(`/services?${params.toString()}`);
      setServices(result.services || []);
    } catch (error) {
      setNotice(error.message);
    } finally {
      setLoadingServices(false);
    }
  }, [filters]);

  useEffect(() => {
    const token = localStorage.getItem('serviceconnect_token');
    if (token) api('/auth/me').then(({ user: current }) => setUser(current)).catch(() => {
      localStorage.removeItem('serviceconnect_token');
    });
    loadServices();
  }, []); // Initial session and service load.

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = setTimeout(() => setNotice(''), 4500);
    return () => clearTimeout(timeout);
  }, [notice]);

  const applySearch = (event) => {
    event?.preventDefault();
    const next = { ...filters, city: searchDraft.city, category: searchDraft.category };
    setFilters(next);
    loadServices(next);
  };
  const updateFilter = (key, value) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    setSearchDraft({ city: next.city, category: next.category });
    loadServices(next);
  };
  const openBooking = (service) => {
    if (!user) {
      setNotice('Sign in as a customer to book a service.');
      setModal('login');
      return;
    }
    if (user.role !== 'user') {
      setNotice('Bookings are available to customer accounts.');
      return;
    }
    setSelectedService(service);
    setModal('booking');
  };
  const signOut = () => {
    localStorage.removeItem('serviceconnect_token');
    setUser(null);
    setModal('');
    setNotice('You have been signed out.');
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#" onClick={() => setModal('')} aria-label="ServiceConnect home">
            <span className="brand-mark"><Wrench size={18} strokeWidth={2.5} /></span>
            <span>service<span className="brand-light">connect</span></span>
          </a>
          <nav className={`main-nav ${mobileMenu ? 'nav-open' : ''}`}>
            <a href="#explore" onClick={() => setMobileMenu(false)}>Explore services</a>
            <a href="#how-it-works" onClick={() => setMobileMenu(false)}>How it works</a>
            <a href="#for-pros" onClick={() => setMobileMenu(false)}>For professionals</a>
          </nav>
          <div className="header-actions">
            {user ? (
              <>
                <button className="dashboard-link" onClick={() => { setModal('dashboard'); setDashboardRefresh((n) => n + 1); }}>
                  <span className="avatar">{user.name?.slice(0, 1).toUpperCase()}</span><span className="header-user">{user.name?.split(' ')[0]}</span>
                </button>
                <button className="button button-outline button-small" onClick={signOut}>Sign out</button>
              </>
            ) : (
              <>
                <button className="text-button login-link" onClick={() => setModal('login')}>Log in</button>
                <button className="button button-dark button-small" onClick={() => setModal('register')}>Get started <ArrowUpRight size={15} /></button>
              </>
            )}
          </div>
          <button className="menu-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation">{mobileMenu ? <X /> : <Menu />}</button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR NEIGHBORHOOD, TAKEN CARE OF</div>
            <h1>Good help.<br /><span>Right around</span><br />the corner.</h1>
            <p className="hero-description">Find trusted local pros for all the little things that make a house feel like home.</p>
            <form className="search-panel" onSubmit={applySearch}>
              <label className="search-field">
                <MapPin size={19} />
                <span><small>Where</small><input value={searchDraft.city} onChange={(e) => setSearchDraft({ ...searchDraft, city: e.target.value })} placeholder="Your city" aria-label="City" /></span>
              </label>
              <span className="search-divider" />
              <label className="search-field category-field">
                <Sparkles size={18} />
                <span><small>What do you need?</small>
                  <select value={searchDraft.category} onChange={(e) => setSearchDraft({ ...searchDraft, category: e.target.value })} aria-label="Service category">
                    <option value="">All services</option>
                    {categories.map((category) => <option key={category.name}>{category.name}</option>)}
                  </select>
                </span>
              </label>
              <button className="search-submit" type="submit" aria-label="Search services"><Search size={20} /></button>
            </form>
            <div className="hero-trust"><div className="trust-avatars"><span>J</span><span>M</span><span>A</span><span>+</span></div><div><strong>Good people, great work.</strong><small>Local pros, recommended by neighbors</small></div></div>
          </div>
          <div className="hero-visual">
            <div className="hero-image-wrap"><img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=90" alt="Sunlit modern home with welcoming garden" /></div>
            <div className="floating-note"><span className="note-icon"><BadgeCheck size={21} /></span><span><strong>Good work gets noticed</strong><small>Real reviews from your neighbors</small></span><span className="note-stars">★★★★★</span></div>
            <div className="hero-sticker"><span>Good things</span><strong>live<br />nearby.</strong><ArrowDown size={20} /></div>
            <div className="hero-caption">LOCAL KNOW-HOW. GOOD OLD-FASHIONED CARE.</div>
          </div>
        </section>

        <section className="category-section section-wrap">
          <div className="section-heading">
            <div><div className="eyebrow muted-eyebrow">A LITTLE HELP GOES A LONG WAY</div><h2>What can we help with?</h2></div>
            <a className="inline-link" href="#explore">Explore all services <ArrowRight size={17} /></a>
          </div>
          <div className="category-grid">
            {categories.map((category) => (
              <button className={`category-tile ${category.tone}`} key={category.name} onClick={() => updateFilter('category', filters.category === category.name ? '' : category.name)}>
                <span className="category-icon">{category.icon}</span><span>{category.name}</span><ArrowUpRight className="category-arrow" size={16} />
              </button>
            ))}
          </div>
        </section>

        <section className="services-section section-wrap" id="explore">
          <div className="section-heading services-heading">
            <div><div className="eyebrow muted-eyebrow">THE GOOD FOLKS NEXT DOOR</div><h2>{filters.category ? `${filters.category} near you` : 'Local favorites'}</h2><p>Real pros. Neighbor-approved. Ready when you are.</p></div>
            <div className="filter-control">
              <label><MapPin size={15} /><input value={filters.city} onChange={(e) => { const next = { ...filters, city: e.target.value }; setFilters(next); }} onKeyDown={(e) => e.key === 'Enter' && loadServices(filters)} placeholder="Filter by city" /></label>
              <select aria-label="Minimum rating" value={filters.rating} onChange={(e) => updateFilter('rating', e.target.value)}><option value="">Any rating</option><option value="4">4+ stars</option><option value="4.5">4.5+ stars</option></select>
              <button className="filter-button" onClick={() => loadServices(filters)}><SlidersHorizontal size={17} /><span>Filter</span></button>
            </div>
          </div>
          {loadingServices ? <div className="loading-state"><span className="spinner" /> Finding your local favorites…</div> : services.length ? (
            <div className="service-grid">
              {services.map((service, index) => <ServiceCard key={service._id} service={service} index={index} onBook={openBooking} />)}
            </div>
          ) : (
            <div className="empty-services"><span className="empty-icon"><Search /></span><h3>No services found just yet</h3><p>Try another city or category, or check back soon as our local community grows.</p><button className="button button-dark" onClick={() => { const next = { city: '', category: '', rating: '', q: '' }; setFilters(next); setSearchDraft({ city: '', category: '' }); loadServices(next); }}>Clear filters</button></div>
          )}
          {services.length > 0 && <p className="results-note"><ShieldCheck size={15} /> Every pro is independently reviewed by your community.</p>}
        </section>

        <section className="promise-section" id="how-it-works">
          <div className="promise-image"><img src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=85" alt="A professional carefully cleaning a bright home" /><div className="image-caption">A good day's work starts with a good neighbor.</div></div>
          <div className="promise-copy"><div className="eyebrow">THE SERVICECONNECT PROMISE</div><h2>Finding great help<br />should feel <em>easy.</em></h2><p>Skip the guesswork. Meet the independent local professionals your neighbors already count on.</p>
            <div className="promise-list"><div><span className="promise-check"><Check size={16} /></span><span><strong>People you can count on</strong><small>Honest profiles, real reviews, local roots.</small></span></div><div><span className="promise-check"><Check size={16} /></span><span><strong>Simple from hello to done</strong><small>Book directly and keep every detail in one place.</small></span></div><div><span className="promise-check"><Check size={16} /></span><span><strong>Your neighborhood, stronger</strong><small>Every booking supports a local business.</small></span></div></div>
            <a className="promise-link" href="#explore">Find your local pro <ArrowRight size={17} /></a>
          </div>
        </section>

        <section className="pro-cta" id="for-pros"><div className="pro-cta-inner"><div><div className="eyebrow">GOOD AT WHAT YOU DO?</div><h2>Good work deserves<br />good word of mouth.</h2><p>Meet the neighbors who need what you do. Build your local business, one great job at a time.</p><button className="button button-lime" onClick={() => setModal(user?.role === 'provider' ? 'dashboard' : 'register')}>Join as a professional <ArrowUpRight size={17} /></button></div><div className="pro-cta-art"><div className="pro-card"><span className="pro-card-icon"><Sparkles size={25} /></span><strong>Good people.<br />Good work.</strong><span>That’s how it’s done around here.</span>        <div className="pro-card-rating"><span>★★★★★</span> Real neighbor reviews</div></div><span className="art-flower">✳</span></div></div></section>
      </main>

      <footer className="footer"><div className="footer-main"><a className="brand footer-brand" href="#"><span className="brand-mark"><Wrench size={17} /></span><span>service<span className="brand-light">connect</span></span></a><p>Good help, right around the corner.<br />Made for neighbors, by neighbors.</p><div className="footer-links"><a href="#explore">Explore</a><a href="#how-it-works">How it works</a><a href="#for-pros">For professionals</a><button onClick={() => setModal('register')}>Create an account</button></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} ServiceConnect. Made for the neighborhood.</span><span><ShieldCheck size={14} /> Local. Trusted. Connected.</span></div></footer>

      {notice && <div className="toast" role="status"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16} /></button></div>}
      {modal && <Modal onClose={() => setModal('')}>
        {modal === 'login' && <AuthForm mode="login" onSwitch={() => setModal('register')} onSuccess={(nextUser) => { setUser(nextUser); setModal(''); setNotice(`Welcome back, ${nextUser.name.split(' ')[0]}!`); }} />}
        {modal === 'register' && <AuthForm mode="register" onSwitch={() => setModal('login')} onSuccess={(nextUser) => { setUser(nextUser); setModal(''); setNotice('Your account is ready. Welcome to the neighborhood!'); }} />}
        {modal === 'booking' && selectedService && <BookingForm service={selectedService} onClose={() => setModal('')} onSuccess={() => { setModal(''); setNotice('Booking request sent! You can follow its status in your dashboard.'); }} />}
        {modal === 'dashboard' && user && <Dashboard user={user} refresh={dashboardRefresh} onNotice={setNotice} onRefresh={() => setDashboardRefresh((n) => n + 1)} onClose={() => setModal('')} />}
      </Modal>}
    </div>
  );
}

function ServiceCard({ service, index, onBook }) {
  const picture = service.image || imagePool[index % imagePool.length];
  return <article className="service-card">
    <div className="service-photo"><img src={picture} alt={service.title} loading="lazy" /><span className="service-category">{service.category}</span><button className="favorite-button" aria-label="Save service" onClick={(e) => { e.currentTarget.classList.toggle('is-saved'); }}><Heart size={17} /></button></div>
    <div className="service-info"><div className="service-provider"><span className="provider-avatar">{service.provider?.name?.slice(0, 1) || 'P'}</span><span>{service.provider?.name || 'Local professional'}{service.provider?.verified && <BadgeCheck size={14} className="verified-icon" />}</span></div>
      <h3>{service.title}</h3><p className="service-description">{service.description}</p>
      <div className="service-meta"><span><Star size={15} fill="currentColor" /> <strong>{Number(service.ratingAvg || 0).toFixed(1)}</strong> <span className="review-count">({service.reviewCount || 0})</span></span><span><MapPin size={14} /> {service.city}</span></div>
      <div className="service-card-bottom"><span className="service-price">{money(service.price)}<small> / {service.priceUnit || 'service'}</small></span><button onClick={() => onBook(service)} className="book-button">Book now <ArrowRight size={15} /></button></div>
    </div>
  </article>;
}

function Modal({ children, onClose }) {
  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div className="modal-panel">{children}</div></div>;
}

function AuthForm({ mode, onSwitch, onSuccess }) {
  const [kind, setKind] = useState(mode);
  const [role, setRole] = useState('user');
  const [form, setForm] = useState({ name: '', email: '', password: '', city: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => setKind(mode), [mode]);
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const endpoint = kind === 'login' ? '/auth/login' : '/auth/register';
      const result = await api(endpoint, jsonRequest('POST', kind === 'login' ? { email: form.email, password: form.password } : { ...form, role }));
      localStorage.setItem('serviceconnect_token', result.token);
      onSuccess(result.user);
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  };
  return <div className="auth-content"><div className="modal-topline"><span className="eyebrow">WELCOME TO THE NEIGHBORHOOD</span></div><h2>{kind === 'login' ? 'Good to see you again.' : 'Let’s get you connected.'}</h2><p>{kind === 'login' ? 'Sign in and pick up right where you left off.' : 'One account for finding (or offering) great local help.'}</p>
    <form className="form-stack" onSubmit={submit}>
      {kind === 'register' && <><label>Your name<input required minLength="2" maxLength="80" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jamie Parker" /></label><label className="select-label">I’m here as<select value={role} onChange={(e) => setRole(e.target.value)}><option value="user">A customer — I need local help</option><option value="provider">A professional — I offer services</option></select></label>{role === 'provider' && <><label>City<input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Portland" /></label><label>Phone (optional)<input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="(555) 123-4567" /></label></>}</>}
      <label>Email address<input required type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
      <label>Password<input required type="password" minLength="8" autoComplete={kind === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" /></label>
      {error && <div className="form-error" role="alert">{error}</div>}
      <button className="button button-dark form-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : kind === 'login' ? 'Log in' : 'Create my account'} <ArrowRight size={17} /></button>
    </form>
    <div className="auth-switch">{kind === 'login' ? 'New around here?' : 'Already have an account?'} <button onClick={() => { onSwitch(); setKind(kind === 'login' ? 'register' : 'login'); }}> {kind === 'login' ? 'Create an account' : 'Log in'}</button></div>
    <div className="secure-note"><ShieldCheck size={15} /> Your information is protected and never sold.</div>
  </div>;
}

function BookingForm({ service, onClose, onSuccess }) {
  const [form, setForm] = useState({ date: '', time: '', notes: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      await api('/bookings', jsonRequest('POST', { serviceId: service._id, date: form.date, time: form.time, notes: form.notes }));
      onSuccess();
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  };
  return <div className="booking-content"><button className="back-button" onClick={onClose}><ArrowLeft size={17} /> Back to services</button><div className="eyebrow muted-eyebrow">MAKE IT HAPPEN</div><h2>Book a good one.</h2><p>Send a request to <strong>{service.provider?.name || 'your local pro'}</strong>. They’ll confirm the details with you.</p>
    <div className="booking-summary"><div><small>YOUR SERVICE</small><strong>{service.title}</strong><span>{service.city} · {money(service.price)} / {service.priceUnit || 'service'}</span></div><CalendarDays size={21} /></div>
    <form className="form-stack" onSubmit={submit}><div className="form-row"><label>Preferred date<input type="date" required min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label><label>Preferred time<select required value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })}><option value="">Choose a time</option><option>Morning (8am–12pm)</option><option>Afternoon (12pm–4pm)</option><option>Evening (4pm–7pm)</option></select></label></div><label>Anything they should know? <span className="optional-label">Optional</span><textarea rows="3" maxLength="500" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Share a few details about what you need…" /></label>{error && <div className="form-error" role="alert">{error}</div>}<button className="button button-dark form-submit" disabled={busy}>{busy ? 'Sending request…' : 'Request this service'} <ArrowRight size={17} /></button></form>
  </div>;
}

function Dashboard({ user, refresh, onNotice, onRefresh, onClose }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [reviewing, setReviewing] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [busyId, setBusyId] = useState('');
  const [newService, setNewService] = useState(false);
  const [serviceForm, setServiceForm] = useState({ title: '', category: 'Home cleaning', description: '', city: user.city || '', price: '', priceUnit: 'service' });
  const [isSaving, setIsSaving] = useState(false);
  const load = useCallback(async () => {
    try {
      const endpoint = user.role === 'admin' ? '/admin/dashboard' : user.role === 'provider' ? '/provider/dashboard' : '/bookings/mine';
      setData(await api(endpoint));
      setError('');
    } catch (requestError) { setError(requestError.message); }
  }, [user.role]);
  useEffect(() => { load(); }, [load, refresh]);
  const mutateBooking = async (id, status) => {
    setBusyId(id);
    try { await api(`/bookings/${id}/status`, jsonRequest('PATCH', { status })); await load(); onRefresh(); onNotice(`Booking ${status}.`); }
    catch (requestError) { onNotice(requestError.message); }
    finally { setBusyId(''); }
  };
  const submitReview = async (event) => {
    event.preventDefault();
    setBusyId(reviewing._id);
    try { await api('/reviews', jsonRequest('POST', { bookingId: reviewing._id, ...reviewForm })); setReviewing(null); await load(); onNotice('Thanks for sharing your experience!'); }
    catch (requestError) { onNotice(requestError.message); }
    finally { setBusyId(''); }
  };
  const createService = async (event) => {
    event.preventDefault(); setIsSaving(true);
    try {
      await api('/provider/services', jsonRequest('POST', { ...serviceForm, price: Number(serviceForm.price) }));
      setNewService(false); setServiceForm({ title: '', category: 'Home cleaning', description: '', city: user.city || '', price: '', priceUnit: 'service' }); await load(); onNotice('Your service is now listed.');
    } catch (requestError) { onNotice(requestError.message); }
    finally { setIsSaving(false); }
  };
  const adminAction = async (id, active) => {
    try { await api(`/admin/users/${id}/status`, jsonRequest('PATCH', { active: !active })); await load(); onNotice(`Account ${active ? 'suspended' : 'reactivated'}.`); }
    catch (requestError) { onNotice(requestError.message); }
  };
  return <div className="dashboard-content"><div className="dashboard-top"><div><div className="eyebrow muted-eyebrow">{user.role === 'admin' ? 'KEEP THE NEIGHBORHOOD THRIVING' : 'YOUR SERVICECONNECT'}</div><h2>{user.role === 'admin' ? 'A view of it all.' : `Hey, ${user.name?.split(' ')[0]}.`}</h2><p>{user.role === 'admin' ? 'Community health, all in one place.' : user.role === 'provider' ? 'Your work, your neighbors, your impact.' : 'Your local help, all in one place.'}</p></div><button className="modal-close" onClick={onClose} aria-label="Close dashboard"><X /></button></div>
    {error ? <div className="form-error dashboard-error">{error}</div> : !data ? <div className="loading-state"><span className="spinner" /> Loading your dashboard…</div> :
      user.role === 'admin' ? <AdminDashboard data={data} onAction={adminAction} /> :
      user.role === 'provider' ? <ProviderDashboard data={data} user={user} onMutate={mutateBooking} busyId={busyId} onAdd={() => setNewService(!newService)} /> :
      <CustomerDashboard data={data.bookings || []} onMutate={mutateBooking} onReview={setReviewing} busyId={busyId} />}
    {user.role === 'provider' && newService && <form className="inline-service-form" onSubmit={createService}><div className="eyebrow muted-eyebrow">ADD TO THE NEIGHBORHOOD</div><h3>List a service</h3><div className="form-row"><label>Service name<input required minLength="3" maxLength="100" value={serviceForm.title} onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })} placeholder="e.g. Thoughtful home cleaning" /></label><label>Category<select value={serviceForm.category} onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}>{categories.map((category) => <option key={category.name}>{category.name}</option>)}</select></label></div><label>Description<textarea required minLength="15" maxLength="1000" rows="3" value={serviceForm.description} onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })} /></label><div className="form-row"><label>City<input required value={serviceForm.city} onChange={(e) => setServiceForm({ ...serviceForm, city: e.target.value })} /></label><label>Price (USD)<input required type="number" min="1" max="100000" value={serviceForm.price} onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })} /></label><label>Price unit<input required maxLength="30" value={serviceForm.priceUnit} onChange={(e) => setServiceForm({ ...serviceForm, priceUnit: e.target.value })} /></label></div><button className="button button-dark" disabled={isSaving}>{isSaving ? 'Publishing…' : 'Publish service'} <ArrowRight size={16} /></button></form>}
    {reviewing && <div className="review-form-wrap"><button className="modal-close review-close" onClick={() => setReviewing(null)}><X size={18} /></button><div className="eyebrow muted-eyebrow">TELL YOUR NEIGHBORS</div><h3>How did it go?</h3><p>{reviewing.service?.title || 'Your service'}</p><form className="form-stack" onSubmit={submitReview}><label>Your rating<select value={reviewForm.rating} onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{'★'.repeat(rating)} ({rating} stars)</option>)}</select></label><label>Your review<textarea required minLength="5" maxLength="1000" rows="3" value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} placeholder="What should others know?" /></label><button className="button button-dark" disabled={busyId === reviewing._id}>Post review</button></form></div>}
    <div className="dashboard-footnote"><ShieldCheck size={15} /> Your account is safe and your details stay private.</div>
  </div>;
}

function CustomerDashboard({ data, onMutate, onReview, busyId }) {
  const [tab, setTab] = useState('all');
  const bookings = data.filter((booking) => tab === 'all' || booking.status === tab);
  const statuses = ['all', 'pending', 'accepted', 'completed', 'cancelled'];
  return <div><div className="dashboard-stats"><Stat label="Total bookings" value={data.length} icon={<CalendarDays />} /><Stat label="Coming up" value={data.filter((b) => ['pending', 'accepted'].includes(b.status)).length} icon={<Clock3 />} /><Stat label="Completed" value={data.filter((b) => b.status === 'completed').length} icon={<Check />} /></div>
    <div className="dashboard-subhead"><h3>Your bookings</h3><span>{data.length} total</span></div><div className="dashboard-tabs">{statuses.map((status) => <button key={status} className={tab === status ? 'active' : ''} onClick={() => setTab(status)}>{status[0].toUpperCase() + status.slice(1)}</button>)}</div>
    {bookings.length ? <div className="booking-list">{bookings.map((booking) => <BookingRow key={booking._id} booking={booking} role="user" onMutate={onMutate} onReview={onReview} busy={busyId === booking._id} />)}</div> : <DashboardEmpty title="No bookings here" description={tab === 'all' ? 'When you book a local pro, the details will show up right here.' : `You don’t have any ${tab} bookings right now.`} />}
  </div>;
}

function ProviderDashboard({ data, user, onMutate, busyId, onAdd }) {
  const bookings = data.bookings || [];
  const services = data.services || [];
  const avg = services.length ? services.reduce((total, service) => total + (service.ratingAvg || 0), 0) / services.length : 0;
  return <div><div className="dashboard-stats"><Stat label="Your services" value={services.length} icon={<Wrench />} /><Stat label="Requests to review" value={bookings.filter((b) => b.status === 'pending').length} icon={<CalendarDays />} /><Stat label="Average rating" value={avg ? avg.toFixed(1) : '—'} icon={<Star />} /></div>
    <div className="provider-dashboard-line"><div><h3>Your services</h3><p>{user.city ? `Helping out in ${user.city}` : 'Your local services'}</p></div><button className="button button-dark button-small" onClick={onAdd}><span>+</span> Add a service</button></div>
    {services.length ? <div className="provider-service-list">{services.map((service) => <div className="provider-service-row" key={service._id}><span className="mini-service-icon"><Wrench size={17} /></span><div><strong>{service.title}</strong><small>{service.category} · {service.city} · {money(service.price)}</small></div><span className={`status-pill ${service.active ? 'status-accepted' : 'status-cancelled'}`}>{service.active ? 'Listed' : 'Paused'}</span></div>)}</div> : <DashboardEmpty title="Your first good listing starts here" description="Add a service so neighbors can find the skills you bring to the block." />}
    <div className="dashboard-subhead provider-booking-head"><h3>Booking requests</h3><span>{bookings.length} total</span></div>
    {bookings.length ? <div className="booking-list">{bookings.map((booking) => <BookingRow key={booking._id} booking={booking} role="provider" onMutate={onMutate} busy={busyId === booking._id} />)}</div> : <DashboardEmpty title="Nothing on the calendar yet" description="When neighbors request one of your services, you’ll see it here." />}
  </div>;
}

function AdminDashboard({ data, onAction }) {
  const [tab, setTab] = useState('users');
  return <div><div className="dashboard-stats"><Stat label="Total members" value={data.stats?.users || 0} icon={<House />} /><Stat label="Professionals" value={data.stats?.providers || 0} icon={<Wrench />} /><Stat label="Active bookings" value={data.stats?.activeBookings || 0} icon={<CalendarDays />} /><Stat label="Services listed" value={data.stats?.services || 0} icon={<Sparkles />} /></div>
    <div className="dashboard-tabs admin-tabs"><button className={tab === 'users' ? 'active' : ''} onClick={() => setTab('users')}>Community members ({data.users?.length || 0})</button><button className={tab === 'services' ? 'active' : ''} onClick={() => setTab('services')}>Services ({data.serviceList?.length || 0})</button></div>
    {tab === 'users' ? <div className="admin-list">{data.users?.length ? data.users.map((member) => <div className="admin-user-row" key={member._id}><span className="provider-avatar">{member.name?.slice(0, 1)}</span><div><strong>{member.name}</strong><small>{member.email} · {member.role}</small></div><span className={`status-pill ${member.active ? 'status-accepted' : 'status-cancelled'}`}>{member.active ? 'Active' : 'Suspended'}</span><button className="admin-action" onClick={() => onAction(member._id, member.active)}>{member.active ? 'Suspend' : 'Reactivate'}</button></div>) : <DashboardEmpty title="A fresh start" description="Community accounts will appear here as people join." />}</div> :
      <div className="admin-list">{data.serviceList?.length ? data.serviceList.map((service) => <div className="admin-user-row" key={service._id}><span className="mini-service-icon"><Wrench size={17} /></span><div><strong>{service.title}</strong><small>{service.provider?.name || 'Provider'} · {service.category} · {service.city}</small></div><span className={`status-pill ${service.active ? 'status-accepted' : 'status-cancelled'}`}>{service.active ? 'Listed' : 'Paused'}</span></div>) : <DashboardEmpty title="No listings yet" description="Provider service listings will show up here." />}</div>}
  </div>;
}

function BookingRow({ booking, role, onMutate, onReview, busy }) {
  const service = booking.service || {};
  const otherName = role === 'user' ? booking.provider?.name : booking.customer?.name;
  const actions = role === 'user'
    ? booking.status === 'pending' ? [{ label: 'Cancel request', status: 'cancelled', kind: 'quiet' }] : booking.status === 'accepted' ? [{ label: 'Cancel booking', status: 'cancelled', kind: 'quiet' }] : []
    : booking.status === 'pending' ? [{ label: 'Decline', status: 'rejected', kind: 'quiet' }, { label: 'Accept request', status: 'accepted', kind: 'dark' }] : booking.status === 'accepted' ? [{ label: 'Mark complete', status: 'completed', kind: 'dark' }] : [];
  return <article className="booking-row"><div className="booking-icon"><CalendarDays size={19} /></div><div className="booking-details"><strong>{service.title || 'Service booking'}</strong><span>{role === 'user' ? 'With' : 'From'} {otherName || 'local neighbor'} · {service.city || 'Local'}</span><small>{dateLabel(booking.date)} · {booking.time}</small>{booking.notes && <small className="booking-notes">“{booking.notes}”</small>}</div><div className="booking-actions"><span className={`status-pill status-${booking.status}`}>{booking.status}</span><strong className="booking-price">{money(service.price)}</strong><div className="booking-action-buttons">{actions.map((action) => <button key={action.status} className={`action-button ${action.kind}`} onClick={() => onMutate(booking._id, action.status)} disabled={busy}>{busy ? '…' : action.label}</button>)}{role === 'user' && booking.status === 'completed' && !booking.review && <button className="action-button review-action" onClick={() => onReview(booking)}>Leave a review <Star size={13} /></button>}{booking.status === 'completed' && booking.review && <span className="review-done"><Star size={13} fill="currentColor" /> Reviewed</span>}</div></div></article>;
}

function Stat({ label, value, icon }) {
  return <div className="stat-card"><span className="stat-icon">{icon}</span><span className="stat-value">{value}</span><span className="stat-label">{label}</span></div>;
}

function DashboardEmpty({ title, description }) {
  return <div className="dashboard-empty"><span><Sparkles size={20} /></span><strong>{title}</strong><p>{description}</p></div>;
}

export default App;
