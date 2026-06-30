import { useState, useEffect } from 'react';
import axios from 'axios';
import heroImg from './assets/real_estate_hero.png';
import './App.css';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDbConnected, setIsDbConnected] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    owner_id: 1, // Default owner ID matching seed data
    title: '',
    description: '',
    property_type: 'Apartment',
    price: '',
    location: '',
    city: 'Addis Ababa',
    image_url: ''
  });

  // Fetch properties and check DB status on load
  useEffect(() => {
    fetchProperties();
    checkConnection();
  }, []);

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const checkConnection = async () => {
    try {
      await axios.get('http://localhost:5000/');
      setIsDbConnected(true);
    } catch (err) {
      setIsDbConnected(false);
      console.error('Failed to connect to server:', err.message);
    }
  };

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/properties`);
      setProperties(response.data);
      setIsDbConnected(true);
    } catch (err) {
      console.error('Error fetching properties:', err.message);
      showToast('Could not fetch properties from server. Please check your DB connection.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.target.style.pointerEvents = 'none';
    e.preventDefault();

    // Input Validation
    if (!formData.title || !formData.price || !formData.location) {
      showToast('Please fill in all required fields.', 'error');
      e.target.style.pointerEvents = 'auto';
      return;
    }

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price)
      };

      await axios.post(`${API_BASE_URL}/properties`, payload);
      showToast('Property listing created successfully!');
      setIsModalOpen(false);
      
      // Reset form (keeping owner_id & city)
      setFormData({
        owner_id: 1,
        title: '',
        description: '',
        property_type: 'Apartment',
        price: '',
        location: '',
        city: 'Addis Ababa',
        image_url: ''
      });
      
      // Refresh properties list
      fetchProperties();
    } catch (err) {
      console.error('Error creating property:', err.message);
      const errorMsg = err.response?.data?.error || 'Failed to create property.';
      showToast(errorMsg, 'error');
    } finally {
      e.target.style.pointerEvents = 'auto';
    }
  };

  // Filter & Search Logic
  const filteredProperties = properties.filter((property) => {
    const matchesType = selectedType === 'All' || property.property_type === selectedType;
    const matchesSearch = 
      property.title.toLowerCase().includes(search.toLowerCase()) ||
      property.location.toLowerCase().includes(search.toLowerCase()) ||
      property.city.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  // Get fallback images based on property type
  const getPropertyImage = (property) => {
    if (property.image_url) return property.image_url;
    switch (property.property_type) {
      case 'Office':
        return 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80';
      case 'Apartment':
        return 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80';
      case 'Villa':
        return 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80';
      default:
        return 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80';
    }
  };

  return (
    <>
      {/* Header */}
      <header className="app-header">
        <div className="logo-container">
          <div className="logo-icon">V</div>
          <span className="logo-text">Vita Real Estate</span>
        </div>
        <div className="nav-actions">
          <div className="connection-badge">
            <span className={`connection-dot ${isDbConnected ? 'connected' : 'disconnected'}`}></span>
            <span>{isDbConnected ? 'DB Connected' : 'DB Disconnected'}</span>
          </div>
          <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            List Property
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background" style={{ backgroundImage: `url(${heroImg})` }}></div>
        <div className="hero-content animate-fade">
          <h1 className="hero-title">Find & Manage <span>Premium</span> Real Estate</h1>
          <p className="hero-subtitle">
            A secure, modern database-backed portal for managing commercial office spaces, residential apartments, and luxury villas.
          </p>
          <div className="stats-container">
            <div className="stat-item">
              <span className="stat-val">{properties.length}</span>
              <span className="stat-lbl">Total Listings</span>
            </div>
            <div className="stat-item">
              <span className="stat-val">1</span>
              <span className="stat-lbl">Verified Owner</span>
            </div>
            <div className="stat-item">
              <span className="stat-val">1</span>
              <span className="stat-lbl">Active City</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="app-container">
        {/* Filters and Search */}
        <div className="filter-bar animate-fade">
          <div className="filter-tabs">
            {['All', 'Apartment', 'Office', 'Villa'].map((type) => (
              <button
                key={type}
                className={`filter-tab ${selectedType === type ? 'active' : ''}`}
                onClick={() => setSelectedType(type)}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="search-input-wrapper">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              placeholder="Search by location or city..."
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-secondary)' }}>
            <span style={{ fontSize: '1.2rem', fontWeight: 500 }}>Loading listings...</span>
          </div>
        ) : filteredProperties.length > 0 ? (
          <div className="properties-grid animate-fade">
            {filteredProperties.map((property) => (
              <article key={property.id} className="property-card">
                <div className="card-image-wrapper">
                  <img
                    src={getPropertyImage(property)}
                    alt={property.title}
                    className="card-image"
                  />
                  <div className="card-badge-type">{property.property_type}</div>
                  <div className={`card-badge-status ${property.status ? property.status.toLowerCase() : 'available'}`}>
                    {property.status || 'available'}
                  </div>
                </div>
                <div className="card-body">
                  <div className="card-price-row">
                    <span className="card-price">
                      {parseFloat(property.price).toLocaleString()} <span>ETB / mo</span>
                    </span>
                  </div>
                  <h3 className="card-title">{property.title}</h3>
                  <p className="card-desc">{property.description}</p>
                  
                  <div className="card-meta">
                    <div className="meta-item">
                      <svg className="meta-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        <circle cx="12" cy="10" r="3"></circle>
                      </svg>
                      <span>{property.location}, {property.city}</span>
                    </div>
                    <div className="meta-item">
                      <svg className="meta-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      <span>Owner: User ID {property.owner_id}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state animate-scale">
            <div className="empty-icon">📂</div>
            <h3 className="empty-title">No listings found</h3>
            <p className="empty-text">No properties match your filter criteria or search terms.</p>
          </div>
        )}
      </main>

      {/* Add Property Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card animate-scale" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">List a New Property</h2>
              <button className="btn-close" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Property Title *</label>
                  <input
                    type="text"
                    name="title"
                    className="form-control"
                    placeholder="e.g. Modern Bole Luxury Penthouse"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    name="description"
                    className="form-control"
                    placeholder="Provide details about the space, amenities, etc."
                    value={formData.description}
                    onChange={handleInputChange}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Property Type *</label>
                    <select
                      name="property_type"
                      className="form-control"
                      value={formData.property_type}
                      onChange={handleInputChange}
                    >
                      <option value="Apartment">Apartment</option>
                      <option value="Office">Office</option>
                      <option value="Villa">Villa</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price (ETB / month) *</label>
                    <input
                      type="number"
                      name="price"
                      className="form-control"
                      placeholder="e.g. 45000"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Location (Sub-city/Area) *</label>
                    <input
                      type="text"
                      name="location"
                      className="form-control"
                      placeholder="e.g. Bole"
                      value={formData.location}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City *</label>
                    <input
                      type="text"
                      name="city"
                      className="form-control"
                      value={formData.city}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Owner ID *</label>
                    <input
                      type="number"
                      name="owner_id"
                      className="form-control"
                      value={formData.owner_id}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Custom Image URL (Optional)</label>
                    <input
                      type="url"
                      name="image_url"
                      className="form-control"
                      placeholder="https://example.com/image.jpg"
                      value={formData.image_url}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Publish Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notifications */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            {toast.type === 'success' ? '✅' : '❌'} {toast.message}
          </div>
        ))}
      </div>
    </>
  );
}

export default App;
