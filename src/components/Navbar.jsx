import React from 'react';
import { NavLink } from 'react-router-dom';
import { Pill, LayoutDashboard, UserRound, Bell, MapPin } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import './Navbar.css';

export default function Navbar() {
  const { 
    userRole, setUserRole, 
    notifications, 
    currentPharmacyId, setCurrentPharmacyId, 
    pharmacies 
  } = useAppContext();

  
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav className="navbar glass">
      <div className="nav-brand">
        <Pill className="brand-icon" size={28} />
        <span className="brand-text">MediLive</span>
      </div>
      
      <div className="nav-links">
        {userRole === 'patient' && (
          <>
            <NavLink to="/" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              Search
            </NavLink>
            <NavLink to="/nearby" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <MapPin size={18} /> Nearby
            </NavLink>
            <NavLink to="/prescriptions" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              Prescriptions
            </NavLink>
          </>
        )}
        
        {userRole === 'pharmacist' && (
          <>
            <NavLink to="/pharmacy" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              <LayoutDashboard size={18} /> Dashboard
            </NavLink>
            <NavLink to="/pharmacy/inventory" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              Live Inventory
            </NavLink>
            <NavLink to="/pharmacy/reservations" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              Reservations
            </NavLink>
            <NavLink to="/pharmacy/analytics" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
              Analytics
            </NavLink>
          </>
        )}
      </div>

      <div className="nav-actions">
        {userRole === 'pharmacist' && (
          <select 
            className="pharmacy-switcher"
            value={currentPharmacyId}
            onChange={(e) => setCurrentPharmacyId(e.target.value)}
          >
            {pharmacies.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        )}
        
        <div className="notification-bell">
          <Bell size={20} />
          {unreadCount > 0 && <span className="badge-count">{unreadCount}</span>}
        </div>
        
        <select 
          className="role-selector"
          value={userRole} 
          onChange={(e) => setUserRole(e.target.value)}
        >
          <option value="patient">Patient View</option>
          <option value="pharmacist">Pharmacist View</option>
        </select>

        
        <div className="user-avatar">
          <UserRound size={20} />
        </div>
      </div>
    </nav>
  );
}
