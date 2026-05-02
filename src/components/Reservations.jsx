import React from 'react';
import { useAppContext } from '../context/AppContext';
import { CheckCircle, XCircle, Clock, User } from 'lucide-react';
import './Reservations.css';

export default function Reservations() {
  const { reservations, medicines, updateReservationStatus, currentPharmacyId } = useAppContext();

  const pharmacyReservations = reservations.filter(r => r.pharmacyId === currentPharmacyId);

  const getMedicineName = (medId) => {
    const med = medicines.find(m => m.id === medId);
    return med ? med.brandName : medId;
  };

  const formatTime = (iso) => {
    const d = new Date(iso);
    return d.toLocaleString();
  };

  const getStatusClass = (status) => {
    if (status === 'Pending') return 'limited';
    if (status === 'Fulfilled') return 'available';
    return 'out-of-stock';
  };

  return (
    <div className="reservations-page animate-slide-up">
      <div className="page-header">
        <h1>Reservation Requests</h1>
        <p className="subtitle">Accept or decline patient medicine reservations.</p>
      </div>

      {pharmacyReservations.length === 0 ? (
        <div className="empty-state glass">
          <Clock size={48} />
          <h3>No reservations yet</h3>
          <p>When patients reserve medicines, they'll appear here.</p>
        </div>
      ) : (
        <div className="reservations-list">
          {[...pharmacyReservations].reverse().map(res => (
            <div key={res.id} className="reservation-card glass">
              <div className="res-card-header">
                <div className="res-patient">
                  <div className="patient-avatar"><User size={20} /></div>
                  <div>
                    <p className="res-medicine">{getMedicineName(res.medicineId)}</p>
                    <p className="res-time"><Clock size={12} /> {formatTime(res.timestamp)}</p>
                  </div>
                </div>
                <span className={`badge ${getStatusClass(res.status)}`}>{res.status}</span>
              </div>

              <div className="res-card-body">
                <div className="res-detail">
                  <span className="res-label">Quantity</span>
                  <span className="res-value">{res.quantity} unit(s)</span>
                </div>
                <div className="res-detail">
                  <span className="res-label">Hold Expires</span>
                  <span className="res-value">{formatTime(res.expiresAt)}</span>
                </div>
              </div>

              {res.status === 'Pending' && (
                <div className="res-card-actions">
                  <button
                    className="btn-fulfill"
                    onClick={() => updateReservationStatus(res.id, 'Fulfilled')}
                  >
                    <CheckCircle size={18} /> Fulfill
                  </button>
                  <button
                    className="btn-cancel"
                    onClick={() => updateReservationStatus(res.id, 'Cancelled')}
                  >
                    <XCircle size={18} /> Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
