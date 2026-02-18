import { useEffect, useCallback, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  Box,
  TextField,
  MenuItem,
  Grid,
  Typography,
  InputAdornment,
} from '@mui/material';
import type { ServiceLogFormValues } from '@/types/serviceLog';
import { SERVICE_TYPES } from '@/types/serviceLog';
import { serviceLogSchema, type ServiceLogSchemaValues } from '@/validation/serviceLogSchema';
import { getToday, getTomorrow, addDays } from '@/utils/dateUtils';

const defaultValues: ServiceLogFormValues = {
  providerId: '',
  serviceOrder: '',
  carId: '',
  odometer: 0,
  engineHours: 0,
  startDate: getToday(),
  endDate: getTomorrow(),
  type: 'planned',
  serviceDescription: '',
};

interface ServiceLogFormProps {
  initialValues?: Partial<ServiceLogFormValues> | null;
  onSubmit: (values: ServiceLogFormValues) => void;
  onChange?: (values: ServiceLogFormValues) => void;
  disabled?: boolean;
  formId?: string;
  draftId?: string | null;
}

export function ServiceLogForm({
  initialValues,
  onSubmit,
  onChange,
  disabled = false,
  formId = 'service-log-form',
  draftId,
}: ServiceLogFormProps) {
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<ServiceLogSchemaValues>({
    resolver: yupResolver(serviceLogSchema),
    defaultValues: { ...defaultValues, ...initialValues },
    mode: 'onChange',
  });

  const startDate = watch('startDate');
  const isUpdatingFromPropsRef = useRef(false);
  const previousDraftIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (!startDate) return;
    setValue('endDate', addDays(startDate, 1), { shouldValidate: true });
  }, [startDate, setValue]);

  useEffect(() => {
    // Only reset form when draftId actually changes (user selects different draft)
    // Not when Redux updates the same draft's values
    // If draftId is undefined (e.g., EditServiceLogDialog), always reset when initialValues change
    const draftIdChanged = draftId !== previousDraftIdRef.current;
    const wasUndefined = previousDraftIdRef.current === undefined;
    const isNowDefined = draftId !== undefined;
    
    if (!draftIdChanged && draftId !== undefined) {
      return; // Same draft, don't reset
    }
    
    previousDraftIdRef.current = draftId;
    
    if (initialValues) {
      // When transitioning from undefined to defined (auto-creation scenario),
      // check if current form values already match initialValues
      // If they match, skip reset to preserve form state and cursor position
      if (wasUndefined && isNowDefined) {
        const currentValues = watch();
        const valuesMatch = Object.keys(initialValues).every(
          (key) => {
            const currentVal = currentValues[key as keyof typeof currentValues];
            const initialVal = initialValues[key as keyof typeof initialValues];
            // Compare values (handle number/string conversion)
            return String(currentVal) === String(initialVal);
          }
        );
        
        // If form already has matching values, skip reset (preserves user input during auto-creation)
        if (valuesMatch) {
          return;
        }
      }
      
      isUpdatingFromPropsRef.current = true;
      reset({ ...defaultValues, ...initialValues });
      // Reset the flag after a short delay to allow the form to settle
      setTimeout(() => {
        isUpdatingFromPropsRef.current = false;
      }, 0);
    }
  }, [draftId, initialValues, reset, watch]);

  const notifyChange = useCallback(() => {
    // Don't trigger onChange when we're updating from props (Redux)
    if (isUpdatingFromPropsRef.current) {
      return;
    }
    const values = watch();
    onChange?.(values as ServiceLogFormValues);
  }, [onChange, watch]);

  useEffect(() => {
    const subscription = watch(notifyChange);
    return () => subscription.unsubscribe();
  }, [watch, notifyChange]);

  return (
    <Box
      id={formId}
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      sx={{
        '& .MuiTextField-root': { minWidth: '100%' },
      }}
    >
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <Controller
            name="providerId"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Provider ID"
                error={!!errors.providerId}
                helperText={errors.providerId?.message}
                disabled={disabled}
                fullWidth
                size="small"
              />
            )}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Controller
            name="serviceOrder"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Service order"
                error={!!errors.serviceOrder}
                helperText={errors.serviceOrder?.message}
                disabled={disabled}
                fullWidth
                size="small"
              />
            )}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Controller
            name="carId"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Car ID"
                error={!!errors.carId}
                helperText={errors.carId?.message}
                disabled={disabled}
                fullWidth
                size="small"
              />
            )}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label="Service type"
                error={!!errors.type}
                helperText={errors.type?.message}
                disabled={disabled}
                fullWidth
                size="small"
              >
                {SERVICE_TYPES.map((t) => (
                  <MenuItem key={t} value={t}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Controller
            name="odometer"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                type="number"
                label="Odometer (mi)"
                error={!!errors.odometer}
                helperText={errors.odometer?.message}
                disabled={disabled}
                fullWidth
                size="small"
                inputProps={{ min: 0, step: 1 }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Typography variant="caption" color="text.secondary">
                        mi
                      </Typography>
                    </InputAdornment>
                  ),
                }}
                onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))}
              />
            )}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Controller
            name="engineHours"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                type="number"
                label="Engine hours"
                error={!!errors.engineHours}
                helperText={errors.engineHours?.message}
                disabled={disabled}
                fullWidth
                size="small"
                inputProps={{ min: 0, step: 0.1 }}
                onChange={(e) =>
                  field.onChange(e.target.value === '' ? '' : Number(e.target.value))
                }
              />
            )}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Controller
            name="startDate"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                type="date"
                label="Start date"
                error={!!errors.startDate}
                helperText={errors.startDate?.message}
                disabled={disabled}
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
              />
            )}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Controller
            name="endDate"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                type="date"
                label="End date"
                error={!!errors.endDate}
                helperText={errors.endDate?.message}
                disabled={disabled}
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
              />
            )}
          />
        </Grid>
        <Grid item xs={12}>
          <Controller
            name="serviceDescription"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Service description"
                error={!!errors.serviceDescription}
                helperText={errors.serviceDescription?.message}
                disabled={disabled}
                fullWidth
                multiline
                rows={3}
                size="small"
              />
            )}
          />
        </Grid>
      </Grid>
    </Box>
  );
}
