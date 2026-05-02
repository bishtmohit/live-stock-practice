import React, { createContext, useState, useContext } from 'react';
import { mockMedicines, mockPharmacies, initialInventory, mockSubstitutes } from '../data/mockData';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [medicines, setMedicines] = useState(mockMedicines);
  const [pharmacies] = useState(mockPharmacies);
  const [inventory, setInventory] = useState(initialInventory);
  const [reservations, setReservations] = useState([]);
  const [deliveryRequests, setDeliveryRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  
  const [userRole, setUserRole] = useState('patient');
  const [currentPharmacyId, setCurrentPharmacyId] = useState('p1');

  // Simulated Analytics Data
  const [analyticsData] = useState({
    fastMoving: [
      { medicineId: 'm1', name: 'Paracetamol 500mg', sales: 450, growth: '+12%' },
      { medicineId: 'm3', name: 'Cetirizine 10mg', sales: 280, growth: '+8%' },
      { medicineId: 'm2', name: 'Amoxil 250mg', sales: 190, growth: '-3%' },
    ],
    searchDemand: [
      { term: 'Insulin', count: 1200, trend: 'up' },
      { term: 'Masks', count: 850, trend: 'down' },
      { term: 'Vitamin C', count: 700, trend: 'up' },
      { term: 'Azithromycin', count: 450, trend: 'stable' },
    ],
    stockouts: [
      { medicineId: 'm3', pharmacyId: 'p1', frequency: 4 },
      { medicineId: 'm4', pharmacyId: 'p3', frequency: 2 },
    ]
  });

  const toggleRole = () => {
    setUserRole(prev => prev === 'patient' ? 'pharmacist' : 'patient');
  };

  const switchPharmacy = (id) => {
    setCurrentPharmacyId(id);
  };

  const searchMedicine = (query) => {
    if (!query) return [];
    const lowerQuery = query.toLowerCase();
    return medicines.filter(m => 
      m.brandName.toLowerCase().includes(lowerQuery) ||
      m.genericName.toLowerCase().includes(lowerQuery) ||
      m.composition.toLowerCase().includes(lowerQuery)
    );
  };

  const getPharmacyInventory = (medicineId) => {
    const relevantInventory = inventory.filter(i => i.medicineId === medicineId);
    return relevantInventory.map(inv => {
      const pharmacy = pharmacies.find(p => p.id === inv.pharmacyId);
      return { ...inv, pharmacy };
    }).sort((a, b) => parseFloat(a.pharmacy.distance) - parseFloat(b.pharmacy.distance));
  };

  const reserveMedicine = (pharmacyId, medicineId, quantity) => {
    const newReservation = {
      id: `res-${Date.now()}`,
      pharmacyId,
      medicineId,
      quantity,
      status: 'Pending',
      timestamp: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString() // 2 hours hold
    };
    setReservations(prev => [...prev, newReservation]);
    
    // Notify pharmacy
    setNotifications(prev => [{
      id: `notif-${Date.now()}`,
      userId: pharmacyId, // Send to pharmacy
      message: `New reservation request for ${quantity} unit(s).`,
      read: false
    }, ...prev]);

    return newReservation;
  };

  const updateInventoryStock = (inventoryId, newStock) => {
    setInventory(prev => prev.map(inv => {
      if (inv.id === inventoryId) {
        let status = 'Available';
        if (newStock === 0) status = 'Out of Stock';
        else if (newStock < 20) status = 'Limited Stock';
        return { ...inv, stock: newStock, status };
      }
      return inv;
    }));
  };

  const updateReservationStatus = (reservationId, status) => {
    setReservations(prev => prev.map(res => 
      res.id === reservationId ? { ...res, status } : res
    ));
  };

  const getSubstitutes = (medicineId) => {
    return mockSubstitutes[medicineId] || [];
  };

  // Request home delivery from a pharmacy
  const requestDelivery = ({ pharmacyId, medicineId, quantity, address, slot }) => {
    const order = {
      id: `del-${Date.now()}`,
      pharmacyId,
      medicineId,
      quantity: parseInt(quantity),
      address,
      slot,
      status: 'Pending',
      timestamp: new Date().toISOString(),
    };
    setDeliveryRequests(prev => [order, ...prev]);
    // Notify the pharmacy
    setNotifications(prev => [{
      id: `notif-del-${Date.now()}`,
      userId: pharmacyId,
      message: `New delivery request to: ${address}`,
      read: false
    }, ...prev]);
    return order;
  };

  const updateDeliveryStatus = (id, status) => {
    setDeliveryRequests(prev =>
      prev.map(r => r.id === id ? { ...r, status } : r)
    );
  };

  // Add a brand-new medicine to the global catalog
  const addMedicine = (medData) => {
    const newMed = {
      id: `m-${Date.now()}`,
      brandName: medData.brandName,
      genericName: medData.genericName,
      composition: medData.composition,
      category: medData.category,
      defaultPrice: parseFloat(medData.price)
    };
    setMedicines(prev => [...prev, newMed]);
    return newMed;
  };

  // Add an inventory entry for the current pharmacy
  const addInventoryItem = (medicineId, stock, price, batchNumber, expiryDate) => {
    const parsedStock = parseInt(stock);
    let status = 'Available';
    if (parsedStock === 0) status = 'Out of Stock';
    else if (parsedStock < 20) status = 'Limited Stock';
    const newItem = {
      id: `inv-${Date.now()}`,
      pharmacyId: currentPharmacyId,
      medicineId,
      stock: parsedStock,
      status,
      price: parseFloat(price),
      batchNumber: batchNumber || `BAT-${Math.floor(Math.random() * 1000)}`,
      expiryDate: expiryDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };
    setInventory(prev => [...prev, newItem]);
    return newItem;
  };


  return (
    <AppContext.Provider value={{
      medicines,
      pharmacies,
      inventory,
      reservations,
      deliveryRequests,
      notifications,
      userRole,
      setUserRole,
      toggleRole,
      currentPharmacyId,
      setCurrentPharmacyId,
      switchPharmacy,
      analyticsData,
      searchMedicine,
      getPharmacyInventory,
      reserveMedicine,
      updateInventoryStock,
      updateReservationStatus,
      getSubstitutes,
      addMedicine,
      addInventoryItem,
      requestDelivery,
      updateDeliveryStatus
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
