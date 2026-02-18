import { useMemo, useState } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  InputAdornment,
  MenuItem,
  Typography,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ClearIcon from '@mui/icons-material/Clear';
import { useAppSelector } from '@/store/hooks';
import { serviceLogsSelectors } from '@/store/slices/serviceLogsSlice';
import { removeLog } from '@/store/slices/serviceLogsSlice';
import { useAppDispatch } from '@/store/hooks';
import type { ServiceType } from '@/types/serviceLog';
import { SERVICE_TYPES } from '@/types/serviceLog';

/**
 * Normalize date to YYYY-MM-DD (handles ISO strings, date inputs, numbers).
 * Returns null if invalid or missing.
 */
function normalizeToDateOnly(
  dateStr: string | number | undefined | null
): string | null {
  if (dateStr == null) return null;
  let trimmed: string;
  if (typeof dateStr === 'number') {
    if (!Number.isFinite(dateStr)) return null;
    trimmed = new Date(dateStr).toISOString().slice(0, 10);
  } else if (typeof dateStr !== 'string') {
    return null;
  } else {
    trimmed = dateStr.trim();
  }
  if (!trimmed) return null;
  // Already YYYY-MM-DD (10 chars)
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  // ISO or datetime: take first 10 chars
  if (trimmed.length >= 10 && /^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    return trimmed.slice(0, 10);
  }
  return null;
}

/** Parse date to local midnight timestamp for comparison. */
function parseDateToLocalMs(
  dateStr: string | number | undefined | null
): number | null {
  const dateOnly = normalizeToDateOnly(dateStr);
  if (!dateOnly) return null;
  const [y, m, d] = dateOnly.split('-').map((n) => parseInt(n, 10));
  if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return null;
  const date = new Date(y, m - 1, d);
  const ms = date.getTime();
  return Number.isNaN(ms) ? null : ms;
}

interface ServiceLogsTableProps {
  onEdit: (id: string) => void;
}

export function ServiceLogsTable({ onEdit }: ServiceLogsTableProps) {
  const dispatch = useAppDispatch();
  const allLogs = useAppSelector(serviceLogsSelectors.selectAll);

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<ServiceType | ''>('');
  const [filterStart, setFilterStart] = useState('');
  const [filterEnd, setFilterEnd] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [logToDelete, setLogToDelete] = useState<string | null>(null);

  const filteredLogs = useMemo(() => {
    return allLogs.filter((log) => {
      const searchLower = search.toLowerCase();
      const matchesSearch =
        !search ||
        log.providerId.toLowerCase().includes(searchLower) ||
        log.serviceOrder.toLowerCase().includes(searchLower) ||
        log.carId.toLowerCase().includes(searchLower) ||
        log.serviceDescription.toLowerCase().includes(searchLower);
      const matchesType = !filterType || log.type === filterType;

      const logStartMs = parseDateToLocalMs(log.startDate);
      const logEndMs = parseDateToLocalMs(log.endDate);
      const rangeStartMs = parseDateToLocalMs(filterStart);
      const rangeEndMs = parseDateToLocalMs(filterEnd);

      // "Start from": show logs that start on or after this date
      const matchesStartFrom =
        rangeStartMs === null ||
        (logStartMs !== null && logStartMs >= rangeStartMs);
      // "End by": show logs that end on or before this date
      const matchesEndBy =
        rangeEndMs === null ||
        (logEndMs !== null && logEndMs <= rangeEndMs);

      return matchesSearch && matchesType && matchesStartFrom && matchesEndBy;
    });
  }, [allLogs, search, filterType, filterStart, filterEnd]);

  const handleDeleteClick = (id: string) => {
    setLogToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (logToDelete) {
      dispatch(removeLog(logToDelete));
      setDeleteDialogOpen(false);
      setLogToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setLogToDelete(null);
  };

  const handleClearFilters = () => {
    setSearch('');
    setFilterType('');
    setFilterStart('');
    setFilterEnd('');
  };

  const hasActiveFilters = search || filterType || filterStart || filterEnd;

  const logToDeleteData = logToDelete
    ? allLogs.find((log) => log.id === logToDelete)
    : null;

  return (
    <Paper
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        overflow: 'hidden',
      }}
    >
      <Box sx={{ p: 2 }}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          Service logs
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 2,
            alignItems: 'center',
          }}
        >
          <TextField
            size="small"
            placeholder="Search by provider, order, car, description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 260 }}
          />
          <TextField
            select
            size="small"
            label="Type"
            value={filterType}
            onChange={(e) => setFilterType((e.target.value || '') as ServiceType | '')}
            sx={{ minWidth: 140 }}
          >
            <MenuItem value="">All</MenuItem>
            {SERVICE_TYPES.map((t) => (
              <MenuItem key={t} value={t}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            size="small"
            type="date"
            label="Start from"
            value={filterStart}
            onChange={(e) => setFilterStart(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 150 }}
          />
          <TextField
            size="small"
            type="date"
            label="End by"
            value={filterEnd}
            onChange={(e) => setFilterEnd(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 150 }}
          />
          <Button
            size="small"
            variant="outlined"
            startIcon={<ClearIcon />}
            onClick={handleClearFilters}
            disabled={!hasActiveFilters}
            sx={{ minWidth: 120 }}
          >
            Clear Filters
          </Button>
        </Box>
      </Box>
      <TableContainer>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>Provider ID</TableCell>
              <TableCell>Order</TableCell>
              <TableCell>Car ID</TableCell>
              <TableCell align="right">Odometer</TableCell>
              <TableCell align="right">Engine hours</TableCell>
              <TableCell>Start</TableCell>
              <TableCell>End</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Description</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredLogs.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">
                    {allLogs.length === 0
                      ? 'No service logs yet. Create one from a draft.'
                      : 'No logs match the current filters.'}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
            {filteredLogs.map((log) => (
              <TableRow key={log.id} hover>
                <TableCell>{log.providerId}</TableCell>
                <TableCell>{log.serviceOrder}</TableCell>
                <TableCell>{log.carId}</TableCell>
                <TableCell align="right">{log.odometer} mi</TableCell>
                <TableCell align="right">{log.engineHours}</TableCell>
                <TableCell>{log.startDate}</TableCell>
                <TableCell>{log.endDate}</TableCell>
                <TableCell>
                  <Chip
                    label={log.type}
                    size="small"
                    color={
                      log.type === 'emergency'
                        ? 'error'
                        : log.type === 'unplanned'
                          ? 'warning'
                          : 'default'
                    }
                    variant="outlined"
                  />
                </TableCell>
                <TableCell sx={{ maxWidth: 200 }}>{log.serviceDescription}</TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => onEdit(log.id)} aria-label="Edit">
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleDeleteClick(log.id)}
                    aria-label="Delete"
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">Delete Service Log?</DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete this service log? This action cannot be undone.
          </DialogContentText>
          {logToDeleteData && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="body2" fontWeight={600} gutterBottom>
                Service Log Details:
              </Typography>
              <Typography variant="body2">
                <strong>Provider:</strong> {logToDeleteData.providerId}
              </Typography>
              <Typography variant="body2">
                <strong>Order:</strong> {logToDeleteData.serviceOrder}
              </Typography>
              <Typography variant="body2">
                <strong>Car ID:</strong> {logToDeleteData.carId}
              </Typography>
              <Typography variant="body2">
                <strong>Type:</strong> {logToDeleteData.type}
              </Typography>
              <Typography variant="body2">
                <strong>Date Range:</strong> {logToDeleteData.startDate} to{' '}
                {logToDeleteData.endDate}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel} color="inherit">
            Cancel
          </Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
