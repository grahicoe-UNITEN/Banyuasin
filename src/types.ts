export interface Village {
  id: number;
  name: string;
  sub_district: string;
  lat: number;
  lng: number;
  cluster: number;
  iks19: number; ike19: number; ikl19: number; idm19: number;
  iks20: number; ike20: number; ikl20: number; idm20: number;
  iks21: number; ike21: number; ikl21: number; idm21: number;
  iks22: number; ike22: number; ikl22: number; idm22: number;
  clinics: number;
  markets: number;
  schools: number;
  electricity_coverage: number;
  area: number;
  population: number;
  intervention?: string;
  cost?: number;
}

export interface PrioritizationResult {
  allocated: Village[];
  remainingBudget: number;
}
