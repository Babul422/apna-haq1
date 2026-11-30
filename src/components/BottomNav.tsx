import React from 'react';
import { useApnaHaq } from '../context/ApnaHaqContext';
import { ScreenId } from '../types';

export function WorkerBottomNav({ active }: { active: ScreenId }) {
  const { navigate, copy } = useApnaHaq();

  const items: { id: ScreenId; icon: string; label: string }[] = [
    { id: 'worker-dashboard', icon: 'home', label: copy.navHome },
    { id: 'agreement', icon: 'handshake', label: copy.navAgreements },
    { id: 'work-records', icon: 'event_available', label: copy.navRecords },
    { id: 'payments', icon: 'payments', label: copy.navPayments },
    { id: 'welcome', icon: 'person', label: copy.navProfile },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="sticky bottom-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant/60 px-2 py-1.5 grid grid-cols-5 gap-1"
    >
      {items.map((item) => {
        const isCurrent = active === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.id)}
            aria-current={isCurrent ? 'page' : undefined}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 py-1 rounded-md transition-colors duration-150 cursor-pointer ${
              isCurrent
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[22px] ${
                isCurrent ? 'icon-filled' : ''
              }`}
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <span className="font-label text-[11px] font-bold leading-4 tracking-[0.2px] whitespace-nowrap">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

export function EmployerBottomNav({ active }: { active: ScreenId }) {
  const { navigate, copy } = useApnaHaq();

  const items: { id: ScreenId; icon: string; label: string }[] = [
    { id: 'employer-dashboard', icon: 'dashboard', label: copy.navOverview },
    { id: 'agreement', icon: 'handshake', label: copy.navAgreements },
    { id: 'work-records', icon: 'fact_check', label: copy.navReviews },
    { id: 'payments', icon: 'payments', label: copy.navPayments },
  ];

  return (
    <nav
      aria-label="Employer navigation"
      className="sticky bottom-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant/60 px-2 py-1.5 grid grid-cols-4 gap-1"
    >
      {items.map((item) => {
        const isCurrent = active === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.id)}
            aria-current={isCurrent ? 'page' : undefined}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 py-1 rounded-md transition-colors duration-150 cursor-pointer ${
              isCurrent
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[22px] ${
                isCurrent ? 'icon-filled' : ''
              }`}
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <span className="font-label text-[11px] font-bold leading-4 tracking-[0.2px] whitespace-nowrap">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
