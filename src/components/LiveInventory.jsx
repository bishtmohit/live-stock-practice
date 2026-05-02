import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import {
  Package, TrendingUp, TrendingDown,
  Edit2, Check, X, Plus, Pill, ChevronDown
} from 'lucide-react';
import './LiveInventory.css';

const CATEGORIES = ['Pain Relief', 'Antibiotics', 'Allergy', 'Cough & Cold', 'Vitamins', 'Diabetes', 'Cardiology', 'Other'];

const EMPTY_FORM = {
  mode: 'existing',         // 'existing' | 'new'
  existingMedId: '',        // selected from catalog
  brandName: '',
  genericName: '',
  composition: '',
  category: 'Pain Relief',
  stock: '',
  price: '',
  batchNumber: '',
  expiryDate: '',
};

export default function LiveInventory() {
  const { inventory, medicines, updateInventoryStock, currentPharmacyId, addMedicine, addInventoryItem } = useAppContext();

  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');

  const pharmacyInventory = inventory.filter(i => i.pharmacyId === currentPharmacyId);

  // Medicines not yet in this pharmacy's inventory
  const availableToAdd = medicines.filter(
    m => !pharmacyInventory.some(inv => inv.medicineId === m.id)
  );

  const getMedicineName = (medId) => {
    const med = medicines.find(m => m.id === medId);
    return med ? med.brandName : medId;
  };

  const startEdit = (inv) => { setEditingId(inv.id); setEditValue(inv.stock); };
  const saveEdit = (id) => { updateInventoryStock(id, parseInt(editValue)); setEditingId(null); };

  const getStatusClass = (status) => {
    if (status === 'Available') return 'available';
    if (status === 'Limited Stock') return 'limited';
    return 'out-of-stock';
  };

  const validate = () => {
    const e = {};
    if (form.mode === 'existing' && !form.existingMedId) e.existingMedId = 'Please select a medicine.';
    if (form.mode === 'new') {
      if (!form.brandName.trim()) e.brandName = 'Brand name is required.';
      if (!form.genericName.trim()) e.genericName = 'Generic name is required.';
      if (!form.composition.trim()) e.composition = 'Composition is required.';
    }
    if (!form.stock || isNaN(form.stock) || parseInt(form.stock) < 0) e.stock = 'Enter a valid stock quantity.';
    if (!form.price || isNaN(form.price) || parseFloat(form.price) <= 0) e.price = 'Enter a valid price.';
    if (!form.batchNumber.trim()) e.batchNumber = 'Batch number is required.';
    if (!form.expiryDate) e.expiryDate = 'Expiry date is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    let medicineId;
    if (form.mode === 'existing') {
      medicineId = form.existingMedId;
    } else {
      const newMed = addMedicine(form);
      medicineId = newMed.id;
    }
    addInventoryItem(medicineId, form.stock, form.price, form.batchNumber, form.expiryDate);

    setSuccessMsg(`Medicine added to inventory successfully!`);
    setTimeout(() => {
      setSuccessMsg('');
      setShowModal(false);
      setForm(EMPTY_FORM);
      setErrors({});
    }, 1800);
  };


  const closeModal = () => {
    setShowModal(false);
    setForm(EMPTY_FORM);
    setErrors({});
    setSuccessMsg('');
  };

  return (
    <div className="inventory-page animate-slide-up">
      <div className="page-header-row">
        <div>
          <h1>Live Inventory</h1>
          <p className="subtitle">Manage stock levels in real-time. Changes reflect instantly to patients.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Add Medicine
        </button>
      </div>

      <div className="inventory-table-wrapper glass">
        {pharmacyInventory.length === 0 ? (
          <div className="empty-inventory">
            <Package size={48} />
            <h3>No medicines in inventory</h3>
            <p>Click "Add Medicine" to get started.</p>
            <button className="btn-primary" onClick={() => setShowModal(true)}><Plus size={18} /> Add Medicine</button>
          </div>
        ) : (
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Category</th>
                <th>Batch</th>
                <th>Expiry</th>
                <th>Stock (Units)</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pharmacyInventory.map(inv => {
                const med = medicines.find(m => m.id === inv.medicineId);
                return (
                  <tr key={inv.id} className="inventory-row">
                    <td>
                      <div className="med-cell">
                        <Package size={18} className="med-icon" />
                        <div>
                          <p className="med-name">{getMedicineName(inv.medicineId)}</p>
                          <p className="med-generic">{med?.genericName}</p>
                        </div>
                      </div>
                    </td>
                    <td><span className="category-tag">{med?.category}</span></td>
                    <td><code className="batch-code">{inv.batchNumber}</code></td>
                    <td><span className="expiry-date">{inv.expiryDate}</span></td>
                    <td>
                      {editingId === inv.id ? (
                        <input
                          type="number"
                          className="stock-edit-input"
                          value={editValue}
                          min="0"
                          onChange={e => setEditValue(e.target.value)}
                        />
                      ) : (
                        <div className="stock-display">
                          {inv.stock > 50
                            ? <TrendingUp size={16} className="trend-up" />
                            : <TrendingDown size={16} className="trend-down" />}
                          <span>{inv.stock}</span>
                        </div>
                      )}
                    </td>
                    <td className="price-cell">${inv.price.toFixed(2)}</td>
                    <td>
                      <span className={`badge ${getStatusClass(inv.status)}`}>{inv.status}</span>
                    </td>
                    <td>
                      {editingId === inv.id ? (
                        <div className="action-btns">
                          <button className="icon-btn save" onClick={() => saveEdit(inv.id)}><Check size={16} /></button>
                          <button className="icon-btn cancel" onClick={() => setEditingId(null)}><X size={16} /></button>
                        </div>
                      ) : (
                        <button className="icon-btn edit" onClick={() => startEdit(inv)}><Edit2 size={16} /></button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Add Medicine Modal ── */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="add-med-modal glass" onClick={e => e.stopPropagation()}>

            {/* Header */}
            <div className="modal-header">
              <div className="modal-title-group">
                <div className="modal-icon-ring"><Pill size={20} /></div>
                <h2>Add Medicine to Inventory</h2>
              </div>
              <button className="icon-btn cancel" onClick={closeModal}><X size={18} /></button>
            </div>

            {successMsg ? (
              <div className="success-banner">
                <Check size={20} /> {successMsg}
              </div>
            ) : (
              <>
                {/* Mode toggle */}
                <div className="mode-toggle">
                  <button
                    className={`mode-btn ${form.mode === 'existing' ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, mode: 'existing' })}
                  >
                    From Catalog
                  </button>
                  <button
                    className={`mode-btn ${form.mode === 'new' ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, mode: 'new' })}
                  >
                    Add New Medicine
                  </button>
                </div>

                <div className="modal-body">
                  {/* Existing medicine picker */}
                  {form.mode === 'existing' && (
                    <div className="form-group">
                      <label>Select Medicine <span className="req">*</span></label>
                      <div className="select-wrapper">
                        <select
                          value={form.existingMedId}
                          onChange={e => setForm({ ...form, existingMedId: e.target.value })}
                          className={errors.existingMedId ? 'input-error' : ''}
                        >
                          <option value="">-- Choose from catalog --</option>
                          {availableToAdd.map(m => (
                            <option key={m.id} value={m.id}>
                              {m.brandName} ({m.genericName})
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={16} className="select-chevron" />
                      </div>
                      {errors.existingMedId && <p className="field-error">{errors.existingMedId}</p>}
                      {availableToAdd.length === 0 && (
                        <p className="field-hint">All catalog medicines are already in your inventory. Switch to "Add New Medicine" to add a custom one.</p>
                      )}
                    </div>
                  )}

                  {/* New medicine fields */}
                  {form.mode === 'new' && (
                    <div className="new-med-fields">
                      <div className="form-row">
                        <div className="form-group">
                          <label>Brand Name <span className="req">*</span></label>
                          <input
                            type="text"
                            placeholder="e.g. Panadol 500mg"
                            value={form.brandName}
                            onChange={e => setForm({ ...form, brandName: e.target.value })}
                            className={errors.brandName ? 'input-error' : ''}
                          />
                          {errors.brandName && <p className="field-error">{errors.brandName}</p>}
                        </div>
                        <div className="form-group">
                          <label>Generic Name <span className="req">*</span></label>
                          <input
                            type="text"
                            placeholder="e.g. Paracetamol"
                            value={form.genericName}
                            onChange={e => setForm({ ...form, genericName: e.target.value })}
                            className={errors.genericName ? 'input-error' : ''}
                          />
                          {errors.genericName && <p className="field-error">{errors.genericName}</p>}
                        </div>
                      </div>
                      <div className="form-group">
                        <label>Composition <span className="req">*</span></label>
                        <input
                          type="text"
                          placeholder="e.g. Paracetamol 500mg"
                          value={form.composition}
                          onChange={e => setForm({ ...form, composition: e.target.value })}
                          className={errors.composition ? 'input-error' : ''}
                        />
                        {errors.composition && <p className="field-error">{errors.composition}</p>}
                      </div>
                      <div className="form-group">
                        <label>Category</label>
                        <div className="select-wrapper">
                          <select
                            value={form.category}
                            onChange={e => setForm({ ...form, category: e.target.value })}
                          >
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                          <ChevronDown size={16} className="select-chevron" />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="form-row">
                    <div className="form-group">
                      <label>Batch Number <span className="req">*</span></label>
                      <input
                        type="text"
                        placeholder="e.g. BAT-123"
                        value={form.batchNumber}
                        onChange={e => setForm({ ...form, batchNumber: e.target.value })}
                        className={errors.batchNumber ? 'input-error' : ''}
                      />
                      {errors.batchNumber && <p className="field-error">{errors.batchNumber}</p>}
                    </div>
                    <div className="form-group">
                      <label>Expiry Date <span className="req">*</span></label>
                      <input
                        type="date"
                        value={form.expiryDate}
                        onChange={e => setForm({ ...form, expiryDate: e.target.value })}
                        className={errors.expiryDate ? 'input-error' : ''}
                      />
                      {errors.expiryDate && <p className="field-error">{errors.expiryDate}</p>}
                    </div>
                  </div>

                  {/* Stock & Price — always shown */}
                  <div className="form-row">
                    <div className="form-group">
                      <label>Initial Stock (Units) <span className="req">*</span></label>
                      <input
                        type="number"
                        min="0"
                        placeholder="e.g. 100"
                        value={form.stock}
                        onChange={e => setForm({ ...form, stock: e.target.value })}
                        className={errors.stock ? 'input-error' : ''}
                      />
                      {errors.stock && <p className="field-error">{errors.stock}</p>}
                    </div>
                    <div className="form-group">
                      <label>Selling Price ($) <span className="req">*</span></label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="e.g. 4.50"
                        value={form.price}
                        onChange={e => setForm({ ...form, price: e.target.value })}
                        className={errors.price ? 'input-error' : ''}
                      />
                      {errors.price && <p className="field-error">{errors.price}</p>}
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="modal-footer">
                  <button className="btn-outline" onClick={closeModal}>Cancel</button>
                  <button className="btn-primary" onClick={handleSubmit}>
                    <Plus size={18} /> Add to Inventory
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
