import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type VendorType = 'Industrial Scrap Generator' | 'Local Yard Dealer' | 'Melting Mill' | 'Foundry';
export type ContractType = 'Spot' | 'Index';

export interface Vendor {
  id: string;
  name: string;
  type: VendorType;
  gstNumber: string;
  kycVerified: boolean;
  rcmEligible: boolean;
  contactPerson: string;
  phone: string;
}

export interface Contract {
  id: string;
  vendorId: string;
  material: string;
  type: ContractType;
  baseRate: number; // For Spot
  indexMargin?: number; // +/- margin for Index
}

interface CrmStore {
  vendors: Vendor[];
  contracts: Contract[];
  addVendor: (vendor: Omit<Vendor, 'id'>) => void;
  updateVendor: (id: string, updates: Partial<Vendor>) => void;
  addContract: (contract: Omit<Contract, 'id'>) => void;
}

const initialVendors: Vendor[] = [
  { id: 'v1', name: 'Tata Steel Mills', type: 'Melting Mill', gstNumber: '27AADCT0386Q1Z2', kycVerified: true, rcmEligible: false, contactPerson: 'Rahul Sharma', phone: '+91 9876543210' },
  { id: 'v2', name: 'AutoScrap Traders', type: 'Local Yard Dealer', gstNumber: '27BBDCT0386Q1Z3', kycVerified: true, rcmEligible: true, contactPerson: 'Amit Patel', phone: '+91 8765432109' },
  { id: 'v3', name: 'Heavy Industries Pvt Ltd', type: 'Industrial Scrap Generator', gstNumber: '27CCDCT0386Q1Z4', kycVerified: true, rcmEligible: true, contactPerson: 'Vikram Singh', phone: '+91 7654321098' },
];

const initialContracts: Contract[] = [
  { id: 'c1', vendorId: 'v1', material: 'HMS 1', type: 'Spot', baseRate: 38.5 },
  { id: 'c2', vendorId: 'v2', material: 'Mixed Auto Scrap', type: 'Index', baseRate: 35.0, indexMargin: -1.5 },
];

export const useCrmStore = create<CrmStore>()(
  persist(
    (set) => ({
      vendors: initialVendors,
      contracts: initialContracts,
      addVendor: (vendor) => set((state) => ({ vendors: [...state.vendors, { ...vendor, id: `v${Date.now()}` }] })),
      updateVendor: (id, updates) => set((state) => ({ vendors: state.vendors.map((v) => v.id === id ? { ...v, ...updates } : v) })),
      addContract: (contract) => set((state) => ({ contracts: [...state.contracts, { ...contract, id: `c${Date.now()}` }] })),
    }),
    {
      name: 'scrappulse-crm-storage',
    }
  )
);
