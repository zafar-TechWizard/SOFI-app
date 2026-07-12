import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit';
import type { RootState } from './store';

export type ThemeType = 'default' | 'sage-light' | 'sage-dark';

export interface ThemeState {
  mode: 'light' | 'dark';
  themeType: ThemeType;
}

const initialState: ThemeState = {
  mode: 'dark', // Defaults to dark mode for premium aesthetics
  themeType: 'default', // Defaults to default (mode-based) theme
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
  },
});

export const { toggleTheme, setTheme, setThemeType } = themeSlice.actions;

const selectThemeState = (state: RootState) => state.theme;

export const selectThemeMode = createSelector(
  [selectThemeState],
  (theme) => theme?.mode || 'dark'
);

export const selectThemeType = createSelector(
  [selectThemeState],
  (theme) => theme?.themeType || 'default'
);


export default themeSlice.reducer;

