import * as yup from 'yup';
import type { ServiceType } from '@/types/serviceLog';

const serviceTypes: ServiceType[] = ['planned', 'unplanned', 'emergency'];

export const serviceLogSchema = yup.object({
  providerId: yup.string().required('Provider ID is required').trim(),
  serviceOrder: yup.string().required('Service order is required').trim(),
  carId: yup.string().required('Car ID is required').trim(),
  odometer: yup
    .number()
    .required('Odometer is required')
    .min(0, 'Odometer must be ≥ 0')
    .transform((v, o) => (o === '' || o === null || o === undefined ? undefined : Number(v))),
  engineHours: yup
    .number()
    .required('Engine hours are required')
    .min(0, 'Engine hours must be ≥ 0')
    .transform((v, o) => (o === '' || o === null || o === undefined ? undefined : Number(v))),
  startDate: yup.string().required('Start date is required'),
  endDate: yup.string().required('End date is required'),
  type: yup
    .string()
    .oneOf(serviceTypes, 'Invalid service type')
    .required('Service type is required') as yup.StringSchema<ServiceType>,
  serviceDescription: yup.string().required('Service description is required').trim(),
});

export type ServiceLogSchemaValues = yup.InferType<typeof serviceLogSchema>;
