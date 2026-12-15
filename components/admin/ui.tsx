import type { ReactNode } from 'react';

export const inputClass =
  'w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-text-primary focus:border-accent-drones focus:outline-none transition-all duration-300 font-light';

export const labelClass =
  'text-xs font-bold text-text-secondary mb-2 uppercase tracking-wider';

export const thClass =
  'px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider';

export const tdClass = 'px-6 py-4 text-text-secondary font-light';

export function AdminHeader({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-4 tracking-tighter">
        {title}
      </h1>
      <p className="text-text-secondary font-light">{description}</p>
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-light"
    >
      {message}
    </div>
  );
}

export function SuccessBanner({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="p-4 rounded-2xl bg-accent-robotics/10 border border-accent-robotics/20 text-accent-robotics text-sm font-light"
    >
      {message}
    </div>
  );
}

export function EmptyRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-6 py-12 text-text-secondary text-center font-light">
        {children}
      </td>
    </tr>
  );
}
