export function ModuleSkeleton({ label = 'Generating 4-stage interview module...' }) {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true">
      <div className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-2 w-2/3">
            <div className="h-5 w-48 rounded bg-[#E4E9E5] dark:bg-[#222C26]" />
            <div className="h-3.5 w-80 max-w-full rounded bg-[#F3F6F4] dark:bg-[#1B241F]" />
          </div>
          <div className="h-6 w-14 rounded bg-[#ECFDF5] dark:bg-[#112419]" />
        </div>
        <p className="text-xs font-medium text-[#15803D] dark:text-[#34D399]">{label}</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-9 rounded-lg bg-[#F3F6F4] dark:bg-[#1B241F]" />
          ))}
        </div>
      </div>

      {[1, 2].map((card) => (
        <div
          key={card}
          className="rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] p-6 space-y-4"
        >
          <div className="h-4 w-24 rounded bg-[#ECFDF5] dark:bg-[#112419]" />
          <div className="h-5 w-2/3 rounded bg-[#E4E9E5] dark:bg-[#222C26]" />
          <div className="space-y-2">
            <div className="h-3.5 w-full rounded bg-[#F3F6F4] dark:bg-[#1B241F]" />
            <div className="h-3.5 w-11/12 rounded bg-[#F3F6F4] dark:bg-[#1B241F]" />
            <div className="h-3.5 w-4/5 rounded bg-[#F3F6F4] dark:bg-[#1B241F]" />
          </div>
          <div className="h-24 w-full rounded-lg bg-[#141A16]/90 dark:bg-[#0B0F0D]" />
        </div>
      ))}
    </div>
  );
}
