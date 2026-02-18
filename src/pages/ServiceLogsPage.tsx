import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  Paper,
  Button,
  Typography,
  Stack,
  Chip,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import SaveIcon from '@mui/icons-material/Save';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import EditNoteIcon from '@mui/icons-material/EditNote';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { store } from '@/store';
import {
  addDraft,
  updateDraft,
  setActiveDraft,
  setDraftSaving,
  setDraftSaved,
  removeDraft,
  clearAllDrafts,
  draftsSelectors,
  type DraftSaveStatus,
} from '@/store/slices/draftsSlice';
import { addLog } from '@/store/slices/serviceLogsSlice';
import type { ServiceLogFormValues, ServiceLogDraft } from '@/types/serviceLog';
import { getToday, getTomorrow } from '@/utils/dateUtils';
import { generateId } from '@/utils/id';
import { ServiceLogForm } from '@/components/ServiceLogForm/ServiceLogForm';
import { ServiceLogsTable } from '@/components/ServiceLogsTable/ServiceLogsTable';
import { EditServiceLogDialog } from '@/components/EditServiceLogDialog/EditServiceLogDialog';

const AUTO_SAVE_DELAY_MS = 400;

export function ServiceLogsPage() {
  const dispatch = useAppDispatch();
  const drafts = useAppSelector(draftsSelectors.selectAll);
  const activeDraftId = useAppSelector((state) => state.drafts.activeDraftId);
  const saveStatus = useAppSelector((state) => state.drafts.saveStatus);
  const activeDraft = useAppSelector((state) =>
    state.drafts.activeDraftId ? draftsSelectors.selectById(state, state.drafts.activeDraftId) : null
  );

  const [editLogId, setEditLogId] = useState<string | null>(null);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const formValuesToDraftPayload = useCallback(
    (values: ServiceLogFormValues, id: string, savedAt: string | null): ServiceLogDraft => ({
      ...values,
      id,
      savedAt,
    }),
    []
  );

  const handleFormChange = useCallback(
    (values: ServiceLogFormValues) => {
      let currentDraftId: string;
      
      // Auto-create draft if user starts editing without one
      if (activeDraftId) {
        currentDraftId = activeDraftId;
      } else {
        const newDraftId = generateId();
        const newDraft: ServiceLogDraft = formValuesToDraftPayload(
          values,
          newDraftId,
          new Date().toISOString()
        );
        dispatch(addDraft(newDraft));
        currentDraftId = newDraftId;
      }
      
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      dispatch(setDraftSaving({ id: currentDraftId }));
      dispatch(
        updateDraft({
          id: currentDraftId,
          changes: values,
        })
      );
      autoSaveTimerRef.current = setTimeout(() => {
        dispatch(
          setDraftSaved({
            id: currentDraftId,
            savedAt: new Date().toISOString(),
          })
        );
        autoSaveTimerRef.current = null;
      }, AUTO_SAVE_DELAY_MS);
    },
    [activeDraftId, dispatch, formValuesToDraftPayload]
  );

  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, []);

  const handleCreateDraft = useCallback(() => {
    const id = generateId();
    const draft: ServiceLogDraft = formValuesToDraftPayload(
      {
        providerId: '',
        serviceOrder: '',
        carId: '',
        odometer: 0,
        engineHours: 0,
        startDate: getToday(),
        endDate: getTomorrow(),
        type: 'planned',
        serviceDescription: '',
      },
      id,
      new Date().toISOString()
    );
    dispatch(addDraft(draft));
  }, [dispatch, formValuesToDraftPayload]);

  const handleDeleteDraft = useCallback(() => {
    if (activeDraftId) {
      dispatch(removeDraft(activeDraftId));
    }
  }, [activeDraftId, dispatch]);

  const handleClearAllDrafts = useCallback(() => {
    dispatch(clearAllDrafts());
  }, [dispatch]);

  const handleCreateServiceLog = useCallback(
    (values: ServiceLogFormValues) => {
      // Ensure we have a draft before creating the service log
      // If no draft exists, create one first (shouldn't happen due to auto-creation, but safety check)
      const currentState = store.getState().drafts;
      let currentActiveDraftId = currentState.activeDraftId;
      
      if (!currentActiveDraftId) {
        // Auto-create draft if somehow one doesn't exist
        const newDraftId = generateId();
        const newDraft: ServiceLogDraft = formValuesToDraftPayload(
          values,
          newDraftId,
          new Date().toISOString()
        );
        dispatch(addDraft(newDraft));
        currentActiveDraftId = newDraftId;
      }
      
      const now = new Date().toISOString();
      dispatch(
        addLog({
          ...values,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        })
      );
      
      // Remove the draft after creating the service log
      if (currentActiveDraftId) {
        dispatch(removeDraft(currentActiveDraftId));
      }
    },
    [dispatch, formValuesToDraftPayload]
  );

  const statusLabel: Record<DraftSaveStatus, string> = {
    idle: 'Unsaved',
    saving: 'Saving...',
    saved: 'Draft saved',
  };
  const currentStatus = activeDraftId ? saveStatus[activeDraftId] ?? 'idle' : 'idle';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'grey.50',
        py: 3,
        px: { xs: 2, md: 4 },
      }}
    >
      <Typography variant="h4" fontWeight={700} color="text.primary" gutterBottom>
        Service Logs
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Create drafts, auto-save as you type, and manage service logs. Data persists after reload.
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 3 }}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            flex: { lg: '0 0 340px' },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
            <Typography variant="subtitle1" fontWeight={600}>
              Drafts
            </Typography>
            <Chip
              size="small"
              icon={
                currentStatus === 'saving' ? (
                  <CircularProgress size={14} color="inherit" />
                ) : currentStatus === 'saved' ? (
                  <CheckCircleOutlineIcon sx={{ fontSize: 16 }} />
                ) : undefined
              }
              label={statusLabel[currentStatus]}
              color={currentStatus === 'saved' ? 'success' : currentStatus === 'saving' ? 'default' : 'default'}
              variant="outlined"
            />
          </Stack>
          <List dense sx={{ maxHeight: 200, overflow: 'auto', mb: 2 }}>
            {drafts.length === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ py: 2, px: 1 }}>
                No drafts. Click &quot;Create Draft&quot; to start.
              </Typography>
            )}
            {drafts.map((d) => (
              <ListItemButton
                key={d.id}
                selected={d.id === activeDraftId}
                onClick={() => dispatch(setActiveDraft(d.id))}
                sx={{ borderRadius: 1 }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  {saveStatus[d.id] === 'saved' ? (
                    <CheckCircleOutlineIcon color="success" fontSize="small" />
                  ) : (
                    <EditNoteIcon fontSize="small" color="action" />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={d.serviceOrder || 'Untitled draft'}
                  secondary={d.providerId ? `Provider: ${d.providerId}` : 'No provider'}
                  primaryTypographyProps={{ variant: 'body2' }}
                  secondaryTypographyProps={{ variant: 'caption' }}
                />
              </ListItemButton>
            ))}
          </List>
          <Divider sx={{ my: 2 }} />
          <Stack spacing={1}>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={handleCreateDraft}
              fullWidth
              size="medium"
            >
              Create Draft
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteOutlineIcon />}
              onClick={handleDeleteDraft}
              disabled={!activeDraftId}
              fullWidth
              size="medium"
            >
              Delete Draft
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteSweepIcon />}
              onClick={handleClearAllDrafts}
              disabled={drafts.length === 0}
              fullWidth
              size="medium"
            >
              Clear All Drafts
            </Button>
          </Stack>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            flex: 1,
            p: 3,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
          }}
        >
          <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
            {activeDraft ? 'Edit draft' : 'New service log'}
          </Typography>
          {!activeDraftId && drafts.length > 0 && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Select a draft from the list or start typing to create a new one.
            </Alert>
          )}
          {!activeDraftId && drafts.length === 0 && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Start typing to automatically create a draft. Form data will auto-save as you type.
            </Alert>
          )}
          <ServiceLogForm
            key="service-log-form-main"
            draftId={activeDraftId}
            initialValues={
              activeDraft
                ? {
                    providerId: activeDraft.providerId,
                    serviceOrder: activeDraft.serviceOrder,
                    carId: activeDraft.carId,
                    odometer: activeDraft.odometer,
                    engineHours: activeDraft.engineHours,
                    startDate: activeDraft.startDate,
                    endDate: activeDraft.endDate,
                    type: activeDraft.type,
                    serviceDescription: activeDraft.serviceDescription,
                  }
                : undefined
            }
            onSubmit={handleCreateServiceLog}
            onChange={handleFormChange}
            disabled={false}
          />
          <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
            <Button
              type="submit"
              form="service-log-form"
              variant="contained"
              startIcon={<SaveIcon />}
            >
              Create Service Log
            </Button>
          </Stack>
        </Paper>
      </Box>

      <Box sx={{ mt: 4 }}>
        <ServiceLogsTable onEdit={(id) => setEditLogId(id)} />
      </Box>

      <EditServiceLogDialog
        logId={editLogId}
        onClose={() => setEditLogId(null)}
      />
    </Box>
  );
}
