import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 1. Employee Types
export type WorkforceType = 'YARD_LABOUR' | 'OFFICE_STAFF';
export type WageModel = 'DAILY_WAGE' | 'PIECE_RATE_MT' | 'MONTHLY_SALARY';
export type ShiftStatus = 'FULL_DAY' | 'HALF_DAY' | 'OVERTIME' | 'ABSENT';

export interface EmployeeProfile {
  id: string;
  code: string;
  name: string;
  department: string;
  workforceType: WorkforceType;
  wageModel: WageModel;
  baseRate: number; // Base daily wage, piece rate per MT, or monthly salary
  role: string;
  isActive: boolean;
}

// 2. Yard Labour Attendance Record
export interface YardLabourAttendanceRecord {
  id: string;
  date: string;
  employeeId: string;
  status: ShiftStatus;
  tonnageHandledMT: number;
  cashAdvanceDeduction: number;
  sortingBatchId?: string; // Linked Reverse BOM batch
  computedEarnings: number;
  supervisorNotes?: string;
}

// 3. Office Staff Session Record
export interface OfficeStaffSessionRecord {
  id: string;
  date: string;
  employeeId: string;
  clockInTime: string;
  clockOutTime?: string;
  totalActiveMinutes: number;
  totalIdleMinutes: number;
  transactionsCompleted: {
    weighbridgeTickets: number;
    invoicesCreated: number;
    crmUpdates: number;
  };
  eodSummaryNote?: string;
  isClockedIn: boolean;
}

interface HrmsStore {
  employees: EmployeeProfile[];
  yardAttendances: YardLabourAttendanceRecord[];
  officeSessions: OfficeStaffSessionRecord[];
  
  // Yard Actions
  markYardAttendance: (record: Omit<YardLabourAttendanceRecord, 'id'>) => void;
  updateYardAttendance: (id: string, updates: Partial<YardLabourAttendanceRecord>) => void;
  
  // Office Actions
  clockInOffice: (employeeId: string) => void;
  clockOutOffice: (sessionId: string, eodSummaryNote: string) => void;
  incrementTransactionCount: (employeeId: string, type: keyof OfficeStaffSessionRecord['transactionsCompleted']) => void;
  updateIdleTime: (sessionId: string, activeMinutes: number, idleMinutes: number) => void;
}

const initialEmployees: EmployeeProfile[] = [
  { id: 'emp-101', code: 'EMP-101', name: 'Ramesh Singh', department: 'Yard Operations', workforceType: 'YARD_LABOUR', wageModel: 'PIECE_RATE_MT', baseRate: 220, role: 'Sorter', isActive: true },
  { id: 'emp-102', code: 'EMP-102', name: 'Bhima', department: 'Yard Operations', workforceType: 'YARD_LABOUR', wageModel: 'PIECE_RATE_MT', baseRate: 220, role: 'Sorter', isActive: true },
  { id: 'emp-103', code: 'EMP-103', name: 'Kishan', department: 'Yard Operations', workforceType: 'YARD_LABOUR', wageModel: 'DAILY_WAGE', baseRate: 600, role: 'Gas Cutter', isActive: true },
  { id: 'emp-201', code: 'EMP-201', name: 'Suresh Kumar', department: 'Finance', workforceType: 'OFFICE_STAFF', wageModel: 'MONTHLY_SALARY', baseRate: 45000, role: 'Accountant', isActive: true },
  { id: 'emp-202', code: 'EMP-202', name: 'Priya Patel', department: 'Operations', workforceType: 'OFFICE_STAFF', wageModel: 'MONTHLY_SALARY', baseRate: 55000, role: 'Ops Manager', isActive: true },
];

export const useHrmsStore = create<HrmsStore>()(
  persist(
    (set, get) => ({
      employees: initialEmployees,
      yardAttendances: [],
      officeSessions: [],
      
      markYardAttendance: (record) => set((state) => ({
        yardAttendances: [...state.yardAttendances, { ...record, id: `ya-${Date.now()}` }]
      })),
      
      updateYardAttendance: (id, updates) => set((state) => ({
        yardAttendances: state.yardAttendances.map(a => a.id === id ? { ...a, ...updates } : a)
      })),
      
      clockInOffice: (employeeId) => set((state) => {
        const activeSession = state.officeSessions.find(s => s.employeeId === employeeId && s.isClockedIn);
        if (activeSession) return state; // Already clocked in
        
        return {
          officeSessions: [...state.officeSessions, {
            id: `os-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            employeeId,
            clockInTime: new Date().toISOString(),
            totalActiveMinutes: 0,
            totalIdleMinutes: 0,
            transactionsCompleted: { weighbridgeTickets: 0, invoicesCreated: 0, crmUpdates: 0 },
            isClockedIn: true
          }]
        };
      }),
      
      clockOutOffice: (sessionId, eodSummaryNote) => set((state) => ({
        officeSessions: state.officeSessions.map(s => s.id === sessionId ? { 
          ...s, 
          isClockedIn: false, 
          clockOutTime: new Date().toISOString(),
          eodSummaryNote
        } : s)
      })),
      
      incrementTransactionCount: (employeeId, type) => set((state) => ({
        officeSessions: state.officeSessions.map(s => 
          (s.employeeId === employeeId && s.isClockedIn)
            ? { ...s, transactionsCompleted: { ...s.transactionsCompleted, [type]: s.transactionsCompleted[type] + 1 } }
            : s
        )
      })),
      
      updateIdleTime: (sessionId, activeMinutes, idleMinutes) => set((state) => ({
        officeSessions: state.officeSessions.map(s => 
          s.id === sessionId ? { ...s, totalActiveMinutes: activeMinutes, totalIdleMinutes: idleMinutes } : s
        )
      })),
      
    }),
    {
      name: 'scrappulse-hrms-storage-v2', // Changed storage key to avoid conflicts with previous state
    }
  )
);
