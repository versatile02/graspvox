export function GraspvoxLogo({ className = 'w-8 h-8' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="7.5"
        className="fill-[#ECFDF5] stroke-[#15803D] dark:fill-[#112419] dark:stroke-[#34D399]"
        strokeWidth="1.5"
      />
      {/* Geometric structured-thinking half */}
      <path
        d="M11.5 9.5C9.2 9.5 7.5 11.3 7.5 13.6C7.5 14.9 8 15.9 8.9 16.6C8.2 17.4 7.9 18.5 8.2 19.7C8.7 21.4 10.1 22.5 11.8 22.5H13.5V9.5H11.5Z"
        className="stroke-[#15803D] dark:stroke-[#34D399]"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="11" cy="13.8" r="1" className="fill-[#15803D] dark:fill-[#34D399]" />
      <circle cx="11" cy="18.3" r="1" className="fill-[#15803D] dark:fill-[#34D399]" />
      {/* Crisp sound-wave / speech clarity bars */}
      <path
        d="M17.5 13V19"
        className="stroke-[#15803D] dark:stroke-[#34D399]"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M21 10.5V21.5"
        className="stroke-[#15803D] dark:stroke-[#34D399]"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M24.5 14V18"
        className="stroke-[#15803D] dark:stroke-[#34D399]"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}
