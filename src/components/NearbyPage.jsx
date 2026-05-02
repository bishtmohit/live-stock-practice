import React, { useState } from 'react';
import {
  MapPin, Navigation, Clock, Star, Truck,
  CheckCircle, XCircle, AlertTriangle, X,
  Package, Home, CalendarClock, ChevronDown, ArrowRight
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import './NearbyPage.css';

const STATUS_ICON = {
  'Available': <CheckCircle size={14} />,
  'Limited Stock': <AlertTriangle size={14} />,
  'Out of Stock': <XCircle size={14} />,
};
const STATUS_CLASS = {
  'Available': 'available',
  'Limited Stock': 'limited',
  'Out of Stock': 'out-of-stock',
};
const SLOTS = [
  '9:00 AM – 11:00 AM',
  '11:00 AM – 1:00 PM',
  '2:00 PM – 4:00 PM',
  '4:00 PM – 6:00 PM',
  '6:00 PM – 8:00 PM',
];

const EMPTY_DELIVERY = {
  medicineId: '',
  quantity: 1,
  address: '',
  landmark: '',
  slot: '',
};

export default function NearbyPage() {
  const { pharmacies, inventory, medicines, requestDelivery } = useAppContext();
  const [filter, setFilter] = useState('all');

  // Delivery modal state
  const [deliveryModal, setDeliveryModal] = useState({ open: false, pharmacy: null });
  const [form, setForm] = useState(EMPTY_DELIVERY);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(1); // 1 = form, 2 = confirmation
  const [submittedOrder, setSubmittedOrder] = useState(null);

  const filtered = pharmacies.filter(p => {
    if (filter === 'open') return p.isOpen;
    if (filter === 'delivery') return p.delivery;
    return true;
  });

  const getInventoryForPharmacy = (pharmacyId) =>
    inventory
      .filter(i => i.pharmacyId === pharmacyId)
      .map(i => ({ ...i, medicine: medicines.find(m => m.id === i.medicineId) }));

  const availableStock = (pharmacyId) =>
    getInventoryForPharmacy(pharmacyId).filter(i => i.stock > 0);

  const openDelivery = (pharmacy) => {
    setDeliveryModal({ open: true, pharmacy });
    setForm(EMPTY_DELIVERY);
    setErrors({});
    setStep(1);
    setSubmittedOrder(null);
  };

  const closeDelivery = () => {
    setDeliveryModal({ open: false, pharmacy: null });
  };

  const validate = () => {
    const e = {};
    if (!form.medicineId) e.medicineId = 'Please select a medicine.';
    if (!form.quantity || form.quantity < 1) e.quantity = 'Quantity must be at least 1.';
    if (!form.address.trim()) e.address = 'Delivery address is required.';
    if (!form.slot) e.slot = 'Please pick a delivery time slot.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const order = requestDelivery({
      pharmacyId: deliveryModal.pharmacy.id,
      medicineId: form.medicineId,
      quantity: form.quantity,
      address: form.address + (form.landmark ? `, ${form.landmark}` : ''),
      slot: form.slot,
    });
    setSubmittedOrder(order);
    setStep(2);
  };

  const selectedMedInv = deliveryModal.pharmacy
    ? availableStock(deliveryModal.pharmacy.id).find(i => i.medicineId === form.medicineId)
    : null;

  return (
    <div className="nearby-page animate-slide-up">

      {/* Hero */}
      <div className="nearby-hero glass">
        <div className="nearby-hero-text">
          <h1>Nearby Pharmacies</h1>
          <p className="subtitle">Live availability of all pharmacies in your area.</p>
        </div>
        <div className="location-badge">
          <MapPin size={18} />
          <span>Using your current location</span>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
        <button className={`filter-btn ${filter === 'open' ? 'active' : ''}`} onClick={() => setFilter('open')}>Open Now</button>
        <button className={`filter-btn ${filter === 'delivery' ? 'active' : ''}`} onClick={() => setFilter('delivery')}>Home Delivery</button>
      </div>

      {/* Pharmacy cards */}
      <div className="pharmacy-list">
        {filtered.map(pharmacy => {
          const pharmInventory = getInventoryForPharmacy(pharmacy.id);
          return (
            <div key={pharmacy.id} className={`pharmacy-list-card glass ${!pharmacy.isOpen ? 'closed' : ''}`}>
              <div className="plc-header">
                <div className="plc-name-block">
                  <h2>{pharmacy.name}</h2>
                  <span className={`open-badge ${pharmacy.isOpen ? 'open' : 'closed-badge'}`}>
                    {pharmacy.isOpen ? 'Open' : 'Closed'}
                  </span>
                </div>
                <div className="plc-meta">
                  <span className="rating"><Star size={14} fill="currentColor" /> {pharmacy.rating}</span>
                  <span className="distance-badge"><Navigation size={14} /> {pharmacy.distance}</span>
                </div>
              </div>

              <div className="plc-body">
                <p className="plc-address"><MapPin size={14} /> {pharmacy.address}</p>
                <p className="plc-hours"><Clock size={14} /> {pharmacy.hours}</p>
                {pharmacy.delivery && <p className="plc-delivery"><Truck size={14} /> Home Delivery Available</p>}
              </div>

              <div className="plc-inventory">
                <h4>Current Stock:</h4>
                <div className="inventory-chips">
                  {pharmInventory.map(inv => (
                    <div key={inv.id} className={`inventory-chip ${STATUS_CLASS[inv.status] || ''}`}>
                      {STATUS_ICON[inv.status]}
                      <span>{inv.medicine?.brandName}</span>
                      {inv.stock > 0 && <span className="chip-qty">{inv.stock}</span>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="plc-actions">
                <button
                  className="btn-primary"
                  onClick={() => window.open(`https://www.google.com/maps/search/${encodeURIComponent(pharmacy.address)}`, '_blank')}
                >
                  <Navigation size={18} /> Get Directions
                </button>
                {pharmacy.delivery && (
                  <button
                    className={`btn-delivery ${!pharmacy.isOpen ? 'disabled' : ''}`}
                    onClick={() => pharmacy.isOpen && openDelivery(pharmacy)}
                    title={!pharmacy.isOpen ? 'Pharmacy is currently closed' : ''}
                  >
                    <Truck size={18} />
                    Request Delivery
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Delivery Modal ── */}
      {deliveryModal.open && (
        <div className="modal-overlay" onClick={closeDelivery}>
          <div className="delivery-modal glass animate-slide-up" onClick={e => e.stopPropagation()}>

            {/* Modal header */}
            <div className="delivery-modal-header">
              <div className="delivery-header-left">
                <div className="delivery-icon-ring"><Truck size={20} /></div>
                <div>
                  <h2>Request Home Delivery</h2>
                  <p className="delivery-pharmacy-name">{deliveryModal.pharmacy?.name}</p>
                </div>
              </div>
              <button className="close-btn" onClick={closeDelivery}><X size={20} /></button>
            </div>

            {/* ── Step 1: Form ── */}
            {step === 1 && (
              <>
                <div className="delivery-modal-body">

                  {/* Medicine select */}
                  <div className="form-group">
                    <label><Package size={15} /> Medicine <span className="req">*</span></label>
                    <div className="select-wrapper">
                      <select
                        value={form.medicineId}
                        onChange={e => setForm({ ...form, medicineId: e.target.value })}
                        className={errors.medicineId ? 'input-error' : ''}
                      >
                        <option value="">-- Select medicine --</option>
                        {availableStock(deliveryModal.pharmacy.id).map(inv => (
                          <option key={inv.medicineId} value={inv.medicineId}>
                            {inv.medicine?.brandName} ({inv.stock} in stock) — ${inv.price.toFixed(2)}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={15} className="select-chevron" />
                    </div>
                    {errors.medicineId && <p className="field-error">{errors.medicineId}</p>}
                    {availableStock(deliveryModal.pharmacy.id).length === 0 && (
                      <p className="field-hint">No medicines currently in stock at this pharmacy.</p>
                    )}
                  </div>

                  {/* Price preview */}
                  {selectedMedInv && (
                    <div className="price-preview">
                      <span>Unit Price</span>
                      <span className="price-val">${selectedMedInv.price.toFixed(2)}</span>
                      <span className="price-sep">×</span>
                      <span>{form.quantity} unit(s)</span>
                      <span className="price-sep">=</span>
                      <span className="price-total">${(selectedMedInv.price * form.quantity).toFixed(2)}</span>
                    </div>
                  )}

                  {/* Quantity */}
                  <div className="form-group">
                    <label>Quantity <span className="req">*</span></label>
                    <div className="qty-stepper">
                      <button className="qty-btn" onClick={() => setForm(f => ({ ...f, quantity: Math.max(1, f.quantity - 1) }))}>−</button>
                      <span className="qty-val">{form.quantity}</span>
                      <button className="qty-btn" onClick={() => setForm(f => ({ ...f, quantity: Math.min(20, f.quantity + 1) }))}>+</button>
                    </div>
                    {errors.quantity && <p className="field-error">{errors.quantity}</p>}
                  </div>

                  {/* Address */}
                  <div className="form-group">
                    <label><Home size={15} /> Delivery Address <span className="req">*</span></label>
                    <input
                      type="text"
                      placeholder="House/Flat No., Street, Area"
                      value={form.address}
                      onChange={e => setForm({ ...form, address: e.target.value })}
                      className={errors.address ? 'input-error' : ''}
                    />
                    {errors.address && <p className="field-error">{errors.address}</p>}
                  </div>

                  <div className="form-group">
                    <label>Landmark <span className="optional">(optional)</span></label>
                    <input
                      type="text"
                      placeholder="e.g. Near City Hospital"
                      value={form.landmark}
                      onChange={e => setForm({ ...form, landmark: e.target.value })}
                    />
                  </div>

                  {/* Time slot */}
                  <div className="form-group">
                    <label><CalendarClock size={15} /> Preferred Delivery Slot <span className="req">*</span></label>
                    <div className="slot-grid">
                      {SLOTS.map(slot => (
                        <button
                          key={slot}
                          className={`slot-btn ${form.slot === slot ? 'active' : ''}`}
                          onClick={() => setForm({ ...form, slot })}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                    {errors.slot && <p className="field-error">{errors.slot}</p>}
                  </div>
                </div>

                <div className="delivery-modal-footer">
                  <button className="btn-outline" onClick={closeDelivery}>Cancel</button>
                  <button
                    className="btn-primary"
                    onClick={handleSubmit}
                    disabled={availableStock(deliveryModal.pharmacy.id).length === 0}
                  >
                    Confirm Delivery <ArrowRight size={18} />
                  </button>
                </div>
              </>
            )}

            {/* ── Step 2: Confirmation ── */}
            {step === 2 && submittedOrder && (
              <div className="delivery-confirmation animate-slide-up">
                <div className="confirm-icon">
                  <CheckCircle size={52} />
                </div>
                <h2>Delivery Requested!</h2>
                <p className="confirm-subtitle">Your order has been sent to <strong>{deliveryModal.pharmacy?.name}</strong>. They'll confirm shortly.</p>

                <div className="confirm-summary">
                  <div className="confirm-row">
                    <span>Order ID</span>
                    <span className="confirm-val mono">{submittedOrder.id}</span>
                  </div>
                  <div className="confirm-row">
                    <span>Medicine</span>
                    <span className="confirm-val">{medicines.find(m => m.id === submittedOrder.medicineId)?.brandName}</span>
                  </div>
                  <div className="confirm-row">
                    <span>Quantity</span>
                    <span className="confirm-val">{submittedOrder.quantity} unit(s)</span>
                  </div>
                  <div className="confirm-row">
                    <span>Deliver to</span>
                    <span className="confirm-val">{submittedOrder.address}</span>
                  </div>
                  <div className="confirm-row">
                    <span>Time Slot</span>
                    <span className="confirm-val">{submittedOrder.slot}</span>
                  </div>
                  <div className="confirm-row">
                    <span>Status</span>
                    <span className="badge limited">{submittedOrder.status}</span>
                  </div>
                </div>

                <button className="btn-primary confirm-done-btn" onClick={closeDelivery}>
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
