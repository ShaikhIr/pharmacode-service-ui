export interface PlantCompanyCode {
  id: number;
  code: string;
  name: string;
}

export interface Plant {
  id: number;
  code: string;
  name: string;
  companyCode: PlantCompanyCode | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
