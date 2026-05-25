export interface PharmaCodeGroup {
  id: number;
  name: string;
  displayName: string;
  isActive: boolean;
  digitOptions: PharmaCodeDigitOption[];
  createdAt: string;
  updatedAt: string;
}

export interface PharmaCodeDigitOption {
  id: number;
  digits: number;
  rangeStart: number;
  rangeEnd: number;
  nextPointer: number;
  isActive: boolean;
}

export type PharmaCodeStatus = 'AVAILABLE' | 'ALLOCATED' | 'BLOCKED';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type AllocationType = 'SEQUENTIAL' | 'CUSTOM';

export interface PharmaCodeAllocation {
  id: number;
  pharmaCode: number;
  barcodeImage: string | null;
  group: { id: number; name: string; displayName: string };
  digitOption: { id: number; digits: number; rangeStart: number; rangeEnd: number };
  status: PharmaCodeStatus;
  approvalStatus: ApprovalStatus;
  allocationType: AllocationType | null;
  material: { id: number; materialCode: string; description: string } | null;
  productName: string | null;
  sapMaterialCode: string | null;
  remarks: string | null;
  assignedBy: { id: number; username: string; firstName: string; lastName: string } | null;
  approvedBy: { id: number; username: string; firstName: string; lastName: string } | null;
  assignedAt: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
