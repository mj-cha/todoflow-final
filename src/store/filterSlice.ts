import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Filter } from '../types/todo';

const initialState: { value: Filter } = { value: 'all' };
const filterSlice = createSlice({
  name: 'filter',
  initialState,
  reducers: {
    setFilter(state, action: PayloadAction<Filter>) {
      // [TODO 3-1] [필터 스위치] 누른 탭 값을 Redux 상태에 저장
      state.value = action.payload;
    },
  },
});
export const { setFilter } = filterSlice.actions;
export default filterSlice.reducer;
