import type { ReactNode } from 'react';
import './globals.css';
export const metadata = { title: 'TodoFlow | 7기' };
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="ko"><body>{children}</body></html>;
}
