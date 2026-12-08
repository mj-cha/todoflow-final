'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setFilter } from '../store/filterSlice';
import type { RootState } from '../store/store';
import { sampleTodos, type Filter, type Todo } from '../types/todo';

// [브라우저 보관함 키] 새로고침·다중 탭에서도 목록·다크모드 유지 (선택 과제)
const TODOS_STORAGE_KEY = 'todoflow_todos';
const THEME_STORAGE_KEY = 'todoflow_dark';

const tabs: { value: Filter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'active', label: '진행 중' },
  { value: 'completed', label: '완료' },
];

// [식별자 발급기] 기존 목록과 절대 충돌하지 않는 고유 id 생성
function createUniqueTodoId(existing: readonly Todo[]): string {
  const used = new Set(existing.map(item => item.id));
  for (let attempt = 0; attempt < 8; attempt += 1) {
    let candidate = '';
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      candidate = crypto.randomUUID();
    } else if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
      candidate = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    } else {
      candidate = `todo-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }
    if (!used.has(candidate)) return candidate;
  }
  let suffix = existing.length + 1;
  let fallback = `todo-${Date.now()}-${suffix}`;
  while (used.has(fallback)) {
    suffix += 1;
    fallback = `todo-${Date.now()}-${suffix}`;
  }
  return fallback;
}

// [저장본 검증] 각 항목의 타입과 id 유일성까지 확인
function isValidTodoList(value: unknown): value is Todo[] {
  if (!Array.isArray(value)) return false;
  const seenIds = new Set<string>();
  for (const item of value) {
    if (
      typeof item !== 'object' ||
      item === null ||
      typeof (item as Todo).id !== 'string' ||
      !(item as Todo).id.trim() ||
      typeof (item as Todo).text !== 'string' ||
      typeof (item as Todo).isDone !== 'boolean'
    ) {
      return false;
    }
    if (seenIds.has((item as Todo).id)) return false;
    seenIds.add((item as Todo).id);
  }
  return true;
}

// [최신 보관함 읽기] 저장본이 없으면 기본 샘플, 손상됐으면 현재 화면 목록을 반환
function readLatestTodos(fallback: Todo[]): Todo[] {
  try {
    const raw = localStorage.getItem(TODOS_STORAGE_KEY);
    if (raw === null) return sampleTodos;
    const parsed: unknown = JSON.parse(raw);
    if (isValidTodoList(parsed)) return parsed;
  } catch {
    // 읽기 실패 시 현재 메모리 상태 사용
  }
  return fallback;
}

function persistTodos(nextTodos: Todo[]) {
  try {
    localStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify(nextTodos));
  } catch {
    // 저장소 용량·권한 예외 무시
  }
}

export default function TodoBoard() {
  // [할 일 수첩] 처음엔 기본 샘플 2개(메뉴 사진 찍기·테스트 주문 만들기)로 시작
  const [todos, setTodos] = useState<Todo[]>(sampleTodos);
  const [text, setText] = useState('');
  const [isDark, setIsDark] = useState(false);
  const dispatch = useDispatch();
  const filter = useSelector((state: RootState) => state.filter.value);

  // [선택 과제: 저장] 첫 마운트 복원 + 다른 탭 변경(storage 이벤트) 실시간 동기화
  useEffect(() => {
    function syncTodosFromStorage() {
      try {
        const savedTodos = localStorage.getItem(TODOS_STORAGE_KEY);
        if (savedTodos === null) {
          setTodos(sampleTodos);
          return;
        }
        const parsed: unknown = JSON.parse(savedTodos);
        if (isValidTodoList(parsed)) {
          setTodos(parsed);
        }
      } catch {
        // 파싱 오류 시 기존 저장본 보존, 화면 상태 유지
      }
    }

    function syncThemeFromStorage() {
      try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
        setIsDark(savedTheme === 'true');
      } catch {
        // 테마 읽기 오류 시 현재 상태 유지
      }
    }

    syncTodosFromStorage();
    syncThemeFromStorage();

    function handleStorage(event: StorageEvent) {
      if (event.key === null) {
        syncTodosFromStorage();
        syncThemeFromStorage();
        return;
      }
      if (event.key === TODOS_STORAGE_KEY) {
        syncTodosFromStorage();
      } else if (event.key === THEME_STORAGE_KEY) {
        syncThemeFromStorage();
      }
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  }, [isDark]);

  // 이벤트 핸들러 바깥(setState 업데이터 외부)에서 순수하게 계산·저장해 StrictMode 중복 호출 차단
  function toggleTheme() {
    const next = !isDark;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, String(next));
    } catch {
      // 무시
    }
    setIsDark(next);
  }

  function addTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = text.trim();
    if (!title) return;
    // [TODO 1] [새 줄 적기] 고유 id + 진행 중(isDone: false)으로 추가 후 입력칸 비움
    const base = readLatestTodos(todos);
    const newTodo: Todo = {
      id: createUniqueTodoId(base),
      text: title,
      isDone: false,
    };
    const next = [...base, newTodo];
    persistTodos(next);
    setTodos(next);
    setText('');
  }

  function toggleTodo(id: string) {
    // [TODO 2] [체크 도장] 클릭한 id와 같은 줄만 isDone을 반대로 뒤집음
    const base = readLatestTodos(todos);
    const next = base.map(todo =>
      todo.id === id ? { ...todo, isDone: !todo.isDone } : todo,
    );
    persistTodos(next);
    setTodos(next);
  }

  function deleteTodo(id: string) {
    // [선택 과제: 삭제 버튼] 클릭한 id를 제외한 나머지 항목만 남김
    const base = readLatestTodos(todos);
    const next = base.filter(todo => todo.id !== id);
    persistTodos(next);
    setTodos(next);
  }

  // [TODO 3-2] [필터 안경] 원본 todos는 지우지 않고 화면에 보여 줄 목록만 골라냄
  const visibleTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.isDone;
    if (filter === 'completed') return todo.isDone;
    return true;
  });

  return (
    <main>
      <header className="board-header">
        <div>
          <p>창업가 7기 · 프론트엔드 최종과제</p>
          <h1>TodoFlow</h1>
        </div>
        <button
          type="button"
          className="theme-toggle"
          aria-pressed={isDark}
          onClick={toggleTheme}
        >
          {isDark && <span aria-hidden="true">✓ </span>}
          다크모드
        </button>
      </header>
      <form onSubmit={addTodo}>
        <label htmlFor="todo-text">새 할 일</label>
        <div className="row">
          <input
            id="todo-text"
            value={text}
            onChange={event => setText(event.target.value)}
            placeholder="예: 메뉴 사진 추가"
          />
          <button type="submit">추가</button>
        </div>
      </form>
      <div className="row filters" role="group" aria-label="할 일 필터">
        {tabs.map(tab => (
          <button
            type="button"
            key={tab.value}
            aria-pressed={filter === tab.value}
            onClick={() => dispatch(setFilter(tab.value))}
          >
            {filter === tab.value && <span aria-hidden="true">✓ </span>}
            {tab.label}
          </button>
        ))}
      </div>
      {visibleTodos.length === 0 ? (
        <p>표시할 할 일이 없어요.</p>
      ) : (
        <ul>
          {visibleTodos.map(todo => (
            <li key={todo.id}>
              <label className="todo-item-label">
                <input
                  type="checkbox"
                  checked={todo.isDone}
                  onChange={() => toggleTodo(todo.id)}
                />
                <span className={todo.isDone ? 'todo-text done-text' : 'todo-text'}>
                  {todo.text}
                </span>
              </label>
              <div className="todo-actions">
                <span className="status-text">
                  {todo.isDone ? '완료' : '진행 중'}
                </span>
                <button
                  type="button"
                  className="delete-btn"
                  aria-label={`${todo.text} 삭제`}
                  onClick={() => deleteTodo(todo.id)}
                >
                  삭제
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
