import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ServiceLogDraft } from '@/types/serviceLog';

export type DraftSaveStatus = 'idle' | 'saving' | 'saved';

export interface DraftsState {
  items: ServiceLogDraft[];
  activeDraftId: string | null;
  saveStatus: Record<string, DraftSaveStatus>;
}

const initialState: DraftsState = {
  items: [],
  activeDraftId: null,
  saveStatus: {},
};

function sortDraftsBySaved(a: ServiceLogDraft, b: ServiceLogDraft): number {
  const aTime = a.savedAt ? new Date(a.savedAt).getTime() : 0;
  const bTime = b.savedAt ? new Date(b.savedAt).getTime() : 0;
  return bTime - aTime;
}

export const draftsSlice = createSlice({
  name: 'drafts',
  initialState,
  reducers: {
    setActiveDraft: (state, action: PayloadAction<string | null>) => {
      state.activeDraftId = action.payload;
    },
    addDraft: (state, action: PayloadAction<ServiceLogDraft>) => {
      state.items.push(action.payload);
      state.items.sort(sortDraftsBySaved);
      state.activeDraftId = action.payload.id;
      state.saveStatus[action.payload.id] = 'saved';
    },
    updateDraft: (
      state,
      action: PayloadAction<{ id: string; changes: Partial<ServiceLogDraft> }>
    ) => {
      const draft = state.items.find((d) => d.id === action.payload.id);
      if (draft) {
        Object.assign(draft, action.payload.changes);
      }
    },
    setDraftSaving: (state, action: PayloadAction<{ id: string }>) => {
      state.saveStatus[action.payload.id] = 'saving';
    },
    setDraftSaved: (
      state,
      action: PayloadAction<{ id: string; savedAt: string }>
    ) => {
      state.saveStatus[action.payload.id] = 'saved';
      const draft = state.items.find((d) => d.id === action.payload.id);
      if (draft) {
        draft.savedAt = action.payload.savedAt;
      }
    },
    removeDraft: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((d) => d.id !== action.payload);
      delete state.saveStatus[action.payload];
      if (state.activeDraftId === action.payload) {
        state.activeDraftId = state.items[0]?.id ?? null;
      }
    },
    clearAllDrafts: (state) => {
      state.items = [];
      state.activeDraftId = null;
      state.saveStatus = {};
    },
  },
});

export const {
  setActiveDraft,
  addDraft,
  updateDraft,
  setDraftSaving,
  setDraftSaved,
  removeDraft,
  clearAllDrafts,
} = draftsSlice.actions;

export const draftsSelectors = {
  selectAll: (state: { drafts: DraftsState }) => state.drafts.items,
  selectById: (state: { drafts: DraftsState }, id: string) =>
    state.drafts.items.find((d) => d.id === id),
};

export default draftsSlice.reducer;
