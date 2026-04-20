export interface Village {
  id: number;
  name: string;
  sub_district: string;
  lat: number;
  lng: number;
  cluster: number;
  iks19: number; ike19: number; ikl19: number; idm19: number; status19: string;
  iks20: number; ike20: number; ikl20: number; idm20: number; status20: string;
  iks21: number; ike21: number; ikl21: number; idm21: number; status21: string;
  iks22: number; ike22: number; ikl22: number; idm22: number; status22: string;
  clinics: number;
  markets: number;
  ikm: number;
  ukm: number;
  koperasi: number;
  schools: number;
  kmeans_cluster: number;
  kmedian_cluster: number;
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
