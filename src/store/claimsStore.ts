import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface QualityTest {
  id: string;
  ticketId: string;
  fePercent: number;
  carbonPercent: number;
  moisturePercent: number;
  impuritiesPercent: number;
  passed: boolean;
}

export interface WarrantyClaim {
  id: string;
  ticketId: string;
  vendorId: string;
  reason: string;
  status: 'Pending' | 'Renegotiated' | 'Rejected' | 'Settled';
  debitAmount: number;
}

interface ClaimsStore {
  tests: QualityTest[];
  claims: WarrantyClaim[];
  addTest: (test: Omit<QualityTest, 'id'>) => void;
  addClaim: (claim: Omit<WarrantyClaim, 'id'>) => void;
  updateClaimStatus: (id: string, status: WarrantyClaim['status']) => void;
}

const initialTests: QualityTest[] = [
  { id: 'test-1', ticketId: 'wt-1001', fePercent: 98.5, carbonPercent: 0.2, moisturePercent: 1.0, impuritiesPercent: 0.3, passed: true },
];

const initialClaims: WarrantyClaim[] = [
  { id: 'claim-1', ticketId: 'wt-1002', vendorId: 'v2', reason: 'High Slag Content (Fail Chemistry)', status: 'Pending', debitAmount: 15000 },
];

export const useClaimsStore = create<ClaimsStore>()(
  persist(
    (set) => ({
      tests: initialTests,
      claims: initialClaims,
      addTest: (test) => set((state) => ({ tests: [...state.tests, { ...test, id: `test-${Date.now()}` }] })),
      addClaim: (claim) => set((state) => ({ claims: [...state.claims, { ...claim, id: `claim-${Date.now()}` }] })),
      updateClaimStatus: (id, status) => set((state) => ({
        claims: state.claims.map(c => c.id === id ? { ...c, status } : c)
      }))
    }),
    {
      name: 'scrappulse-claims-storage',
    }
  )
);
