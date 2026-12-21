import { createSlice } from "@reduxjs/toolkit";

export const settingsSlice = createSlice({
  name: "settings",
  initialState: {
    colorScheme: "dark",
    showPoints: true,
    showSpecialRules: true,
    showPageNumbers: false,
    showVictoryPoints: true,
    showCustomNotes: false,
    showGeneratedSpells: true,
    listSorting: "manual",
    showStats: true,
    lastChanged: null,
    lastSynced: null,
    syncRevision: null,
    autoSync: true,
    favorites: [],
    factionIcons: "fantasy",
    gameWakeLock: true,
    gameVibration: true,
  },
  reducers: {
    setSettings: (_, { payload }) => {
      return payload
        ? { ...settingsSlice.getInitialState(), ...payload }
        : settingsSlice.getInitialState();
    },
    updateSetting: (state, { payload }) => {
      return {
        ...state,
        ...payload,
      };
    },
  },
});

export const { updateSetting, setSettings } = settingsSlice.actions;

export default settingsSlice.reducer;
