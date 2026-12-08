export type Todo = { id: string; text: string; isDone: boolean };
export type Filter = 'all' | 'active' | 'completed';
export const sampleTodos: Todo[] = [
  { id: 'sample-1', text: '메뉴 사진 찍기', isDone: false },
  { id: 'sample-2', text: '테스트 주문 만들기', isDone: true },
];
