import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit';
import type { RootState } from './store';

export type ThemeType = 'default' | 'sage-light' | 'sage-dark';

export interface ThemeState {
  mode: 'light' | 'dark';
  themeType: ThemeType;
  accentPreset: string; // 'default' | 'rose' | 'emerald' | 'cyan' | 'amber'
  customAccent: string | null; // e.g. '#ff0055' or null
}

const initialState: ThemeState = {
  mode: 'dark', // Defaults to dark mode for premium aesthetics
  themeType: 'default', // Defaults to default (mode-based) theme
  accentPreset: 'default',
  customAccent: null,
};

export const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.mode = state.mode === 'light' ? 'dark' : 'light';
    },
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.mode = action.payload;
    },
    setThemeType: (state, action: PayloadAction<ThemeType>) => {
      state.themeType = action.payload;
    },
    setAccentPreset: (state, action: PayloadAction<string>) => {
      state.accentPreset = action.payload;
      state.customAccent = null; // Clear custom hex when switching to preset
    },
    setCustomAccent: (state, action: PayloadAction<string | null>) => {
      state.customAccent = action.payload;
      if (action.payload) {
        state.accentPreset = 'custom';
      }
    },
  },
});

export const { toggleTheme, setTheme, setThemeType, setAccentPreset, setCustomAccent } = themeSlice.actions;

const selectThemeState = (state: RootState) => state.theme;

export const selectThemeMode = createSelector(
  [selectThemeState],
  (theme) => theme?.mode || 'dark'
);

export const selectThemeType = createSelector(
  [selectThemeState],
  (theme) => theme?.themeType || 'default'
);

export const selectAccentPreset = createSelector(
  [selectThemeState],
  (theme) => theme?.accentPreset || 'default'
);

export const selectCustomAccent = createSelector(
  [selectThemeState],
  (theme) => theme?.customAccent || null
);

export default themeSlice.reducer;

