
export enum UserLevel {
  Iniciante = 'Iniciante',
  Intermediario = 'Intermediário',
  Avancado = 'Avançado'
}

export enum PainType {
  None = 'Nenhuma',
  Knee = 'Joelho',
  Shin = 'Canela',
  Calf = 'Panturrilha',
  Other = 'Outra'
}

export interface User {
  name: string;
  email: string;
}

export interface UserProfile {
  level: UserLevel;
  daysPerWeek: number;
  availableDays: number[]; // 0 for Monday, 6 for Sunday
  currentPace: string; 
  pain: (PainType | string)[];
  goal: string;
}

export interface TrainingDay {
  dayNumber: number;
  dayName: string; 
  title: string; 
  description: string; 
  type: 'run' | 'rest' | 'strength' | 'cross';
  completed?: boolean;
}

export interface TrainingPlan {
  schedule: TrainingDay[];
  warmup: string;
  strengthAdvice: string;
  injuryPrevention: string;
  hydrationAdvice: string;
  generalAdvice: string;
}

export interface Coordinate {
  lat: number;
  lng: number;
  timestamp: number;
  altitude?: number | null;
}

export interface RunLog {
  id: string;
  date: string; 
  startTime?: string; 
  distance: number; 
  duration: number; 
  pace: string; 
  calories: number; 
  heartRate: number; 
  elevationGain?: number;
  cadence?: number;
  route?: Coordinate[]; 
  locationName?: string; 
  aiFeedback?: string;
}

export interface WeeklyEvolution {
  totalKm: number;
  totalRuns: number;
  averagePace: string;
  evolutionStatus: 'Evoluindo' | 'Estável' | 'Recuperando';
  analysis: string;
  nextWeekTip: string;
}

export interface PlacesResult {
  text: string;
  places: { title: string; uri: string }[];
}
