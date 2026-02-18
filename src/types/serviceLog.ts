export type ServiceType = 'planned' | 'unplanned' | 'emergency';

export interface ServiceLogFormValues {
  providerId: string;
  serviceOrder: string;
  carId: string;
  odometer: number;
  engineHours: number;
  startDate: string;
  endDate: string;
  type: ServiceType;
  serviceDescription: string;
}

export interface ServiceLog extends ServiceLogFormValues {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceLogDraft extends ServiceLogFormValues {
  id: string;
  savedAt: string | null;
  isSaving?: boolean;
}

export const SERVICE_TYPES: ServiceType[] = ['planned', 'unplanned', 'emergency'];
