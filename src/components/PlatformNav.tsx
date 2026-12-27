import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PLATFORMS } from '@/lib/platforms';
import { PlatformIcon } from '@/components/PlatformIcon';
import type { PlatformId } from '@/types';
import type { AccountRow } from '@/context/AuthContext';

interface Props {
  selected: PlatformId;
  onSelect: (id: PlatformId) => void;
  accounts: AccountRow[];
}

export function PlatformNav({ selected, onSelect, accounts }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const updateArrows = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateArrows();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    return () => {
      el.removeEventListener('scroll', updateArrows);
      window.removeEventListener('resize', updateArrows);
    };
  }, []);

  const scrollBy = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };

  const connectedFor = (id: PlatformId) =>
    accounts.filter((a) => a.platform === id && a.status !== 'disconnected').length;

  const selectAndReveal = (id: PlatformId, index: number) => {
    onSelect(id);
    const el = scrollRef.current;
    if (!el) return;
    const child = el.children[index] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({
        left: child.offsetLeft - el.clientWidth / 2 + child.clientWidth / 2,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="sticky top-0 z-30 border-b border-gray-200/80 bg-white/90 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/90">
      <div className="mx-auto flex max-w-7xl items-center gap-1 px-2 sm:px-4">
        {canLeft && (
          <button
            onClick={() => scrollBy(-1)}
            className="hidden flex-shrink-0 items-center justify-center rounded-full p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 sm:flex dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
            aria-label="Scroll platforms left"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        <div
          ref={scrollRef}
          className="flex flex-1 gap-1 overflow-x-auto scroll-smooth py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ touchAction: 'pan-x' }}
        >
          {PLATFORMS.map((p, index) => {
            const isSelected = p.id === selected;
            const connected = connectedFor(p.id) > 0;
            return (
              <button
                key={p.id}
                onClick={() => selectAndReveal(p.id, index)}
                className={`group relative flex min-w-[76px] flex-shrink-0 flex-col items-center gap-1 rounded-xl px-3 py-2 transition-all duration-200 ${
                  isSelected
                    ? 'bg-gray-100 shadow-sm dark:bg-gray-800'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                }`}
                aria-pressed={isSelected}
              >
                <span
                  className={`absolute inset-x-3 top-0.5 h-0.5 rounded-full transition-all duration-300 ${
                    isSelected ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{ backgroundColor: p.color }}
                />
                <span
                  className={`transition-transform duration-200 group-hover:scale-110 ${isSelected ? 'scale-110' : ''}`}
                  style={{ color: isSelected ? p.color : undefined }}
                >
                  <PlatformIcon platform={p.id} className={`h-6 w-6 ${!isSelected ? 'text-gray-500 dark:text-gray-400' : ''}`} />
                </span>
                <span
                  className={`text-[11px] font-medium leading-tight ${
                    isSelected ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {p.name}
                </span>
                {connected && (
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-emerald-500" title="Account connected" />
                )}
              </button>
            );
          })}
        </div>
        {canRight && (
          <button
            onClick={() => scrollBy(1)}
            className="hidden flex-shrink-0 items-center justify-center rounded-full p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 sm:flex dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
            aria-label="Scroll platforms right"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}
