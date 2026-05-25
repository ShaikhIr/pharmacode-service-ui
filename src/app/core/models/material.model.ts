export interface MaterialRef {
  id: number;
  code: string;
  name: string;
}

export interface Material {
  id: number;
  materialCode: string;
  materialGroup: string;
  description: string;
  plant: MaterialRef;
  isActive: boolean;
  decommissioned: boolean;
  pharmaCode: number | null;
  pharmaCodeGroup: string | null;
  barcodeImage: string | null;
  createdAt: string;
  updatedAt: string;
}
