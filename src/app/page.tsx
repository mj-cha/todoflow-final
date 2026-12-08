'use client';
import { useState } from 'react';
import { Provider } from 'react-redux';
import { makeStore } from '../store/store';
import TodoBoard from '../components/TodoBoard';

export default function Page() {
  const [store] = useState(makeStore);
  return <Provider store={store}><TodoBoard /></Provider>;
}
