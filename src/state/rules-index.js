import { createSlice } from "@reduxjs/toolkit";

export const rulesIndexSlice = createSlice({
  name: "rulesIndex",
  initialState: {
    activeRule: "",
    activeRuleLabel: "",
    open: false,
  },
  reducers: {
    openRulesIndex: (state, { payload }) => {
      return {
        ...state,
        activeRule: payload.activeRule,
        activeRuleLabel: payload.ruleLabel || payload.activeRule,
        open: true,
      };
    },
    closeRulesIndex: (state) => {
      return {
        ...state,
        activeRule: "",
        activeRuleLabel: "",
        open: false,
      };
    },
  },
});

export const { openRulesIndex, closeRulesIndex } = rulesIndexSlice.actions;

export default rulesIndexSlice.reducer;
