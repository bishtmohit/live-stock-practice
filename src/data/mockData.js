export const mockMedicines = [
  {
    id: 'm1',
    brandName: 'Paracetamol 500mg',
    genericName: 'Paracetamol',
    composition: 'Paracetamol',
    category: 'Pain Relief',
    defaultPrice: 5.00
  },
  {
    id: 'm2',
    brandName: 'Amoxil 250mg',
    genericName: 'Amoxicillin',
    composition: 'Amoxicillin Trihydrate',
    category: 'Antibiotics',
    defaultPrice: 12.50
  },
  {
    id: 'm3',
    brandName: 'Cetirizine 10mg',
    genericName: 'Cetirizine',
    composition: 'Cetirizine Hydrochloride',
    category: 'Allergy',
    defaultPrice: 8.00
  },
  {
    id: 'm4',
    brandName: 'CoughSyrup Plus',
    genericName: 'Dextromethorphan',
    composition: 'Dextromethorphan HBr',
    category: 'Cough & Cold',
    defaultPrice: 15.00
  },
  {
    id: 'm5',
    brandName: 'Metformin 500mg',
    genericName: 'Metformin',
    composition: 'Metformin Hydrochloride',
    category: 'Diabetes',
    defaultPrice: 10.00
  },
  {
    id: 'm6',
    brandName: 'Atorvastatin 20mg',
    genericName: 'Atorvastatin',
    composition: 'Atorvastatin Calcium',
    category: 'Cardiology',
    defaultPrice: 22.00
  }
];

export const mockPharmacies = [
  {
    id: 'p1',
    name: 'City Care Pharmacy',
    address: '123 Main St, Downtown',
    distance: '0.8 km',
    isOpen: true,
    hours: '24/7',
    rating: 4.8,
    delivery: true
  },
  {
    id: 'p2',
    name: 'Wellness Hub',
    address: '45 Oak Avenue, Westside',
    distance: '2.1 km',
    isOpen: true,
    hours: '8 AM - 10 PM',
    rating: 4.5,
    delivery: false
  },
  {
    id: 'p3',
    name: 'Sunrise Meds',
    address: '89 Pine Road, Northville',
    distance: '3.5 km',
    isOpen: false,
    hours: '9 AM - 8 PM',
    rating: 4.2,
    delivery: true
  }
];

export const initialInventory = [
  { id: 'inv1', pharmacyId: 'p1', medicineId: 'm1', stock: 150, status: 'Available', price: 4.50, batchNumber: 'BAT-001', expiryDate: '2027-12-31' },
  { id: 'inv2', pharmacyId: 'p1', medicineId: 'm2', stock: 20, status: 'Limited Stock', price: 13.00, batchNumber: 'BAT-002', expiryDate: '2026-06-15' },
  { id: 'inv3', pharmacyId: 'p1', medicineId: 'm3', stock: 0, status: 'Out of Stock', price: 8.50, batchNumber: 'BAT-003', expiryDate: '2025-11-20' },
  { id: 'inv9', pharmacyId: 'p1', medicineId: 'm5', stock: 45, status: 'Available', price: 9.50, batchNumber: 'BAT-009', expiryDate: '2027-01-10' },
  
  { id: 'inv4', pharmacyId: 'p2', medicineId: 'm1', stock: 50, status: 'Available', price: 5.00, batchNumber: 'BAT-004', expiryDate: '2027-05-22' },
  { id: 'inv5', pharmacyId: 'p2', medicineId: 'm3', stock: 100, status: 'Available', price: 7.50, batchNumber: 'BAT-005', expiryDate: '2028-02-14' },
  { id: 'inv6', pharmacyId: 'p2', medicineId: 'm4', stock: 10, status: 'Limited Stock', price: 16.00, batchNumber: 'BAT-006', expiryDate: '2026-09-30' },
  
  { id: 'inv7', pharmacyId: 'p3', medicineId: 'm2', stock: 80, status: 'Available', price: 12.00, batchNumber: 'BAT-007', expiryDate: '2027-03-11' },
  { id: 'inv8', pharmacyId: 'p3', medicineId: 'm4', stock: 0, status: 'Out of Stock', price: 15.00, batchNumber: 'BAT-008', expiryDate: '2025-08-01' },
  { id: 'inv10', pharmacyId: 'p3', medicineId: 'm6', stock: 25, status: 'Available', price: 21.00, batchNumber: 'BAT-010', expiryDate: '2028-11-15' }
];

export const mockSubstitutes = {
  'm1': [{ id: 's1', brandName: 'Panadol 500mg', genericName: 'Paracetamol' }],
  'm3': [{ id: 's2', brandName: 'Zyrtec 10mg', genericName: 'Cetirizine' }],
  'm5': [{ id: 's3', brandName: 'Glucophage 500mg', genericName: 'Metformin' }]
};

