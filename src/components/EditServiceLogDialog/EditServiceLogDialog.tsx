import { useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
} from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { serviceLogsSelectors } from '@/store/slices/serviceLogsSlice';
import { updateLog } from '@/store/slices/serviceLogsSlice';
import type { ServiceLogFormValues } from '@/types/serviceLog';
import { ServiceLogForm } from '@/components/ServiceLogForm/ServiceLogForm';

interface EditServiceLogDialogProps {
  logId: string | null;
  onClose: () => void;
}

export function EditServiceLogDialog({ logId, onClose }: EditServiceLogDialogProps) {
  const dispatch = useAppDispatch();
  const log = useAppSelector((s) =>
    logId ? serviceLogsSelectors.selectById(s, logId) : null
  );

  const handleSubmit = useCallback(
    (values: ServiceLogFormValues) => {
      if (!logId) return;
      dispatch(
        updateLog({
          id: logId,
          changes: {
            ...values,
            updatedAt: new Date().toISOString(),
          },
        })
      );
      onClose();
    },
    [dispatch, logId, onClose]
  );

  const open = Boolean(logId && log);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Edit service log</DialogTitle>
      <DialogContent>
        {log && (
          <Box sx={{ pt: 1 }}>
            <ServiceLogForm
              formId="edit-service-log-form"
              key={log.id}
              initialValues={{
                providerId: log.providerId,
                serviceOrder: log.serviceOrder,
                carId: log.carId,
                odometer: log.odometer,
                engineHours: log.engineHours,
                startDate: log.startDate,
                endDate: log.endDate,
                type: log.type,
                serviceDescription: log.serviceDescription,
              }}
              onSubmit={handleSubmit}
            />
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          type="submit"
          form="edit-service-log-form"
          variant="contained"
          onClick={(e) => {
            e.preventDefault();
            const form = document.getElementById('edit-service-log-form') as HTMLFormElement;
            form?.requestSubmit();
          }}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
