import { configureStore } from '@reduxjs/toolkit';
import filter from './filterSlice';
export const makeStore = () => configureStore({ reducer: { filter } });
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
