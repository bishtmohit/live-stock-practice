import React from 'react';
import { Package, ClipboardList, TrendingUp, AlertCircle, CheckCircle, PackageMinus } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import './PharmacyDashboard.css';

export default function PharmacyDashboard() {
  const { inventory, reservations, currentPharmacyId, medicines } = useAppContext();


  // Analytics
  const pharmacyInventory = inventory.filter(i => i.pharmacyId === currentPharmacyId);
  const totalStock = pharmacyInventory.reduce((acc, curr) => acc + curr.stock, 0);
  const outOfStockItems = pharmacyInventory.filter(i => i.stock === 0).length;
  
  const pharmacyReservations = reservations.filter(r => r.pharmacyId === currentPharmacyId);
  const pendingReservations = pharmacyReservations.filter(r => r.status === 'Pending').length;
  const fulfilledReservations = pharmacyReservations.filter(r => r.status === 'Fulfilled').length;

  return (
    <div className="dashboard-container animate-slide-up">
      <div className="dashboard-header">
        <h1>Pharmacy Overview</h1>
        <p className="subtitle">Real-time metrics for your store.</p>
      </div>

      <div className="metrics-grid">
        <div className="metric-card glass">
          <div className="metric-icon bg-blue"><Package size={24} /></div>
          <div className="metric-info">
            <h3>Total Items in Stock</h3>
            <p className="metric-value">{totalStock}</p>
          </div>
        </div>
        
        <div className="metric-card glass">
          <div className="metric-icon bg-red"><AlertCircle size={24} /></div>
          <div className="metric-info">
            <h3>Out of Stock</h3>
            <p className="metric-value">{outOfStockItems}</p>
          </div>
        </div>

        <div className="metric-card glass">
          <div className="metric-icon bg-yellow"><ClipboardList size={24} /></div>
          <div className="metric-info">
            <h3>Pending Reservations</h3>
            <p className="metric-value">{pendingReservations}</p>
          </div>
        </div>

        <div className="metric-card glass">
          <div className="metric-icon bg-green"><TrendingUp size={24} /></div>
          <div className="metric-info">
            <h3>Fulfilled Today</h3>
            <p className="metric-value">{fulfilledReservations}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section glass">
          <div className="section-header">
            <h2>Recent Reservations</h2>
          </div>
          {pharmacyReservations.length === 0 ? (
            <p className="empty-state">No recent reservations.</p>
          ) : (
            <ul className="reservation-list">
              {pharmacyReservations.slice(-5).reverse().map(res => {
                const med = medicines.find(m => m.id === res.medicineId);
                return (
                  <li key={res.id} className="reservation-item">
                    <div>
                      <span className="res-id">{med?.brandName || 'Medicine'}</span>
                      <span className="res-qty">{res.quantity}x Units</span>
                    </div>
                    <span className={`badge ${res.status.toLowerCase()}`}>{res.status}</span>
                  </li>
                );
              })}

            </ul>
          )}
        </div>

        <div className="dashboard-section glass">
          <div className="section-header">
            <h2>Inventory Alerts</h2>
          </div>
          <ul className="alert-list">
            {pharmacyInventory.filter(i => i.stock < 20).map(inv => {
              const med = medicines.find(m => m.id === inv.medicineId);
              return (
                <li key={inv.id} className="alert-item">
                  <PackageMinus className="alert-icon" size={20} />
                  <div className="alert-details">
                    <p className="alert-med-id">{med?.brandName || inv.medicineId}</p>
                    <p className="alert-text">
                      {inv.stock === 0 ? 'Out of stock' : `Low stock: Only ${inv.stock} left`}
                    </p>
                  </div>
                </li>
              );
            })}

            {pharmacyInventory.filter(i => i.stock < 20).length === 0 && (
              <p className="empty-state">No inventory alerts.</p>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
