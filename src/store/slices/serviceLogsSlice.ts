import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ServiceLog } from '@/types/serviceLog';

function sortByCreatedDesc(a: ServiceLog, b: ServiceLog): number {
  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
}

export const serviceLogsSlice = createSlice({
  name: 'serviceLogs',
  initialState: [] as ServiceLog[],
  reducers: {
    addLog: (state, action: PayloadAction<ServiceLog>) => {
      state.push(action.payload);
      state.sort(sortByCreatedDesc);
    },
    updateLog: (
      state,
      action: PayloadAction<{ id: string; changes: Partial<ServiceLog> }>
    ) => {
      const i = state.findIndex((log) => log.id === action.payload.id);
      if (i !== -1) {
        state[i] = { ...state[i], ...action.payload.changes };
      }
    },
    removeLog: (state, action: PayloadAction<string>) => {
      return state.filter((log) => log.id !== action.payload);
    },
    setLogs: (_state, action: PayloadAction<ServiceLog[]>) => {
      return action.payload.slice().sort(sortByCreatedDesc);
    },
  },
});

export const { addLog, updateLog, removeLog, setLogs } = serviceLogsSlice.actions;

export const serviceLogsSelectors = {
  selectAll: (state: { serviceLogs: ServiceLog[] }) => state.serviceLogs,
  selectById: (state: { serviceLogs: ServiceLog[] }, id: string) =>
    state.serviceLogs.find((log) => log.id === id),
};

export default serviceLogsSlice.reducer;
