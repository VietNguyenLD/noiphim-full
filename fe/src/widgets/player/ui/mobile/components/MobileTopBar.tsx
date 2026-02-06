"use client";

interface MobileTopBarProps {
  showTitle: string;
  episodeTitle: string;
  onBack: () => void;
}

export function MobileTopBar({ onBack }: MobileTopBarProps) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-6">
      <div className="pointer-events-auto flex w-full items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center justify-center rounded-full bg-black/20 p-2 transition-colors hover:bg-black/40"
          >
            <span className="material-symbols-outlined text-white">arrow_back</span>
          </button>
          {/* <div className="flex flex-col">
            <h1 className="text-lg font-bold leading-none tracking-tight">{showTitle}</h1>
            <p className="text-sm font-medium text-gray-300">{episodeTitle}</p>
          </div> */}
        </div>
      </div>
    </div>
  );
}
