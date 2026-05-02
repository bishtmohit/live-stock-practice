import React, { useState } from 'react';
import { Search, MapPin, Navigation, Clock, CheckCircle, AlertTriangle, XCircle, Beaker } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import './SearchPage.css';

export default function SearchPage() {
  const { searchMedicine, getPharmacyInventory, getSubstitutes, reserveMedicine } = useAppContext();
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [pharmacyResults, setPharmacyResults] = useState([]);
  const [reservationModal, setReservationModal] = useState({ isOpen: false, pharmacy: null, medicine: null, qty: 1, type: 'reserve' });

  const [filters, setFilters] = useState({ maxDistance: 5, maxPrice: 50, onlyAvailable: false });

  const handleSearch = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (val.length > 2) {
      setSearchResults(searchMedicine(val));
    } else {
      setSearchResults([]);
    }
  };

  const selectMedicine = (med) => {
    setSelectedMedicine(med);
    setSearchResults([]);
    setQuery(med.brandName);
    
    // Fetch nearby pharmacies having this medicine
    const results = getPharmacyInventory(med.id);
    setPharmacyResults(results);
  };

  const filteredPharmacies = pharmacyResults.filter(inv => {
    const dist = parseFloat(inv.pharmacy.distance);
    if (dist > filters.maxDistance) return false;
    if (inv.price > filters.maxPrice) return false;
    if (filters.onlyAvailable && inv.stock === 0) return false;
    return true;
  });


  const openAction = (pharmacy, medicine, type) => {
    setReservationModal({ isOpen: true, pharmacy, medicine, qty: 1, type });
  };

  const handleConfirmAction = () => {
    if (reservationModal.type === 'reserve') {
      reserveMedicine(reservationModal.pharmacy.id, reservationModal.medicine.id, reservationModal.qty);
      alert('Reservation request sent! Pharmacist will confirm shortly.');
    } else {
      // For demo, just alert delivery
      alert('Delivery request placed! The pharmacy will contact you for confirmation.');
    }
    setReservationModal({ isOpen: false, pharmacy: null, medicine: null, qty: 1, type: 'reserve' });
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Available': return <CheckCircle size={16} />;
      case 'Limited Stock': return <AlertTriangle size={16} />;
      case 'Out of Stock': return <XCircle size={16} />;
      default: return null;
    }
  };

  return (
    <div className="search-page animate-slide-up">
      <div className="search-hero">
        <div className="hero-content">
           <span className="hero-tag">Real-Time Medicine Network</span>
           <h1>Find Your Medicine <span className="text-gradient">Instantly</span></h1>
           <p className="subtitle">Search across hundreds of partner pharmacies to check live stock, compare prices, and reserve medicines for pickup or delivery.</p>
        </div>
        
        <div className="search-bar-container">
          <div className="search-input-wrapper glass">
            <Search className="search-icon" />
            <input 
              type="text" 
              placeholder="Search brand, generic name, or composition..." 
              value={query}
              onChange={handleSearch}
              className="search-input"
            />
          </div>
          
          {searchResults.length > 0 && (
            <div className="search-dropdown glass">
              {searchResults.map(med => (
                <div key={med.id} className="search-result-item" onClick={() => selectMedicine(med)}>
                  <div className="res-icon"><Beaker size={18} /></div>
                  <div className="med-info">
                    <span className="med-brand">{med.brandName}</span>
                    <span className="med-generic">{med.genericName} • {med.composition}</span>
                  </div>
                  <span className="med-cat">{med.category}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedMedicine && (
        <div className="results-container animate-slide-up">
          <div className="selection-summary glass">
             <div className="summary-left">
                <h2>{selectedMedicine.brandName}</h2>
                <div className="summary-tags">
                   <span className="s-tag">{selectedMedicine.genericName}</span>
                   <span className="s-tag">{selectedMedicine.category}</span>
                </div>
             </div>
             
             {getSubstitutes(selectedMedicine.id).length > 0 && (
              <div className="substitutes-section">
                <p className="sub-label">Recommended Substitutes:</p>
                <div className="substitutes-list">
                  {getSubstitutes(selectedMedicine.id).map(sub => (
                    <button key={sub.id} className="sub-tag-btn" onClick={() => selectMedicine(sub)}>{sub.brandName}</button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="main-results-layout">
             <div className="filters-sidebar glass">
                <h3>Refine Search</h3>
                <div className="filter-group">
                  <div className="f-header">
                     <label>Distance</label>
                     <span>{filters.maxDistance} km</span>
                  </div>
                  <input 
                    type="range" min="1" max="20" step="1" 
                    value={filters.maxDistance} 
                    onChange={(e) => setFilters({...filters, maxDistance: parseInt(e.target.value)})}
                  />
                </div>

                <div className="filter-group">
                  <div className="f-header">
                     <label>Max Price</label>
                     <span>${filters.maxPrice}</span>
                  </div>
                  <input 
                    type="range" min="1" max="100" step="5" 
                    value={filters.maxPrice} 
                    onChange={(e) => setFilters({...filters, maxPrice: parseInt(e.target.value)})}
                  />
                </div>

                <div className="filter-group checkbox">
                  <input 
                    type="checkbox" id="avail-only" 
                    checked={filters.onlyAvailable} 
                    onChange={(e) => setFilters({...filters, onlyAvailable: e.target.checked})}
                  />
                  <label htmlFor="avail-only">In Stock Only</label>
                </div>
             </div>

             <div className="pharmacy-results">
                <div className="results-header">
                   <h3>{filteredPharmacies.length} Pharmacies Found</h3>
                   <div className="sort-by">
                      <span>Sort by:</span>
                      <select><option>Nearest First</option><option>Lowest Price</option></select>
                   </div>
                </div>

                <div className="pharmacy-grid">
                  {filteredPharmacies.length === 0 ? (
                    <div className="no-results glass">
                      <MapPin size={48} className="text-muted" />
                      <p>No pharmacies match your filters. Try adjusting your search range.</p>
                    </div>
                  ) : (
                    filteredPharmacies.map(inv => (
                      <div key={inv.id} className="pharmacy-card glass">
                        <div className="card-top">
                           <div className="p-info">
                              <h4>{inv.pharmacy.name}</h4>
                              <p><MapPin size={12}/> {inv.pharmacy.address}</p>
                           </div>
                           <div className="p-meta">
                              <span className="dist"><Navigation size={12}/> {inv.pharmacy.distance}</span>
                              <span className="rating">⭐ {inv.pharmacy.rating}</span>
                           </div>
                        </div>

                        <div className="stock-strip">
                           <div className="price-info">
                              <span className="price-label">Price</span>
                              <span className="price-val">${inv.price.toFixed(2)}</span>
                           </div>
                           <div className={`status-badge ${inv.status.toLowerCase().replace(' ', '-')}`}>
                              {getStatusIcon(inv.status)} {inv.status}
                           </div>
                        </div>

                        <div className="card-actions">
                           <button 
                             className="btn-primary" 
                             disabled={inv.stock === 0}
                             onClick={() => openAction(inv.pharmacy, selectedMedicine, 'reserve')}
                           >
                             Reserve for Pickup
                           </button>
                           {inv.pharmacy.delivery && (
                              <button 
                                className="btn-outline btn-sm" 
                                onClick={() => openAction(inv.pharmacy, selectedMedicine, 'delivery')}
                              >
                                Home Delivery
                              </button>
                           )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Action Modal */}
      {reservationModal.isOpen && (
        <div className="modal-overlay" onClick={() => setReservationModal({ ...reservationModal, isOpen: false })}>
          <div className="modal-content glass animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
               <h2>{reservationModal.type === 'reserve' ? 'Reserve Medicine' : 'Request Home Delivery'}</h2>
               <p className="subtitle">{reservationModal.medicine?.brandName} • {reservationModal.pharmacy?.name}</p>
            </div>
            
            <div className="modal-body">
              <div className="input-group">
                 <label>Quantity:</label>
                 <input 
                   type="number" 
                   min="1" 
                   max="10" 
                   value={reservationModal.qty}
                   onChange={(e) => setReservationModal({...reservationModal, qty: parseInt(e.target.value)})}
                 />
              </div>
              
              {reservationModal.type === 'delivery' && (
                 <div className="input-group">
                    <label>Delivery Address:</label>
                    <textarea placeholder="Enter your full address..." rows="3"></textarea>
                 </div>
              )}

              <p className="notice">
                 {reservationModal.type === 'reserve' 
                   ? 'Stock will be held for 2 hours. Please show your reservation ID at the counter.' 
                   : 'Delivery charges may apply depending on your location.'}
              </p>
            </div>
            
            <div className="modal-footer">
              <button className="btn-outline" onClick={() => setReservationModal({ ...reservationModal, isOpen: false })}>Cancel</button>
              <button className="btn-primary" onClick={handleConfirmAction}>
                 {reservationModal.type === 'reserve' ? 'Confirm Reservation' : 'Place Delivery Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
