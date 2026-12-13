import {
  Menu,
  Search,
  Sun,
  Moon,
  X,
  Settings,
  Languages,
  LogIn,
  LogOut,
  UserCheck,
} from 'lucide-react';

export function TopBar({
  searchQuery,
  onSearchChange,
  unmasteredOnly,
  onToggleUnmastered,
  mustKnowOnly,
  onToggleMustKnow,
  languageMode,
  onToggleLanguageMode,
  darkMode,
  onToggleDarkMode,
  onOpenMobileMenu,
  onOpenSettings,
  user,
  onOpenAuth,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-30 bg-[#FAFBF9]/95 dark:bg-[#0B0F0D]/95 backdrop-blur-sm border-b border-[#E4E9E5] dark:border-[#222C26] px-4 sm:px-6 py-3">
      <div className="max-w-5xl mx-auto flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2.5 flex-1">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] cursor-pointer"
            aria-label="Open navigation"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#526056] dark:text-[#96A59B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search concepts (HashMap, JWT, ACID, Docker...)"
              className="w-full pl-9 pr-8 py-2 rounded-lg text-sm bg-white dark:bg-[#131916] border border-[#E4E9E5] dark:border-[#222C26] text-[#141A16] dark:text-[#E6ECE8] placeholder:text-[#526056]/60 focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 focus:border-[#15803D]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-[#526056] hover:text-[#141A16] dark:hover:text-[#E6ECE8] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleLanguageMode}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              languageMode === 'hinglish'
                ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#15803D] dark:bg-[#112419] dark:border-[#1E3A2B] dark:text-[#34D399]'
                : 'bg-white dark:bg-[#131916] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D]'
            }`}
            title="Switch explanations between English and Romanized Hinglish"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{languageMode === 'hinglish' ? 'Hinglish' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleUnmastered}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              unmasteredOnly
                ? 'bg-[#15803D] border-[#15803D] text-white'
                : 'bg-white dark:bg-[#131916] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D]'
            }`}
          >
            Unmastered Only
          </button>

          <button
            type="button"
            onClick={onToggleMustKnow}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              mustKnowOnly
                ? 'bg-[#15803D] border-[#15803D] text-white'
                : 'bg-white dark:bg-[#131916] border-[#E4E9E5] dark:border-[#222C26] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D]'
            }`}
          >
            Must-Know Only
          </button>

          {user ? (
            <div className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg border border-[#BBF7D0] dark:border-[#1E3A2B] bg-[#ECFDF5] dark:bg-[#112419] text-xs">
              <UserCheck className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
              <span className="font-medium text-[#141A16] dark:text-[#E6ECE8] max-w-[110px] truncate">
                {user.name}
              </span>
              <button
                type="button"
                onClick={onLogout}
                title="Sign out"
                aria-label="Sign out"
                className="p-1 rounded hover:bg-[#BBF7D0]/50 dark:hover:bg-[#1E3A2B] text-[#526056] dark:text-[#96A59B] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#15803D] hover:bg-[#166534] text-white transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            className="p-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] transition-colors cursor-pointer"
            title="Export / Import JSON Backup"
            aria-label="Open Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="p-2 rounded-lg border border-[#E4E9E5] dark:border-[#222C26] bg-white dark:bg-[#131916] text-[#526056] dark:text-[#96A59B] hover:border-[#15803D] transition-colors cursor-pointer"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-[#141A16]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
