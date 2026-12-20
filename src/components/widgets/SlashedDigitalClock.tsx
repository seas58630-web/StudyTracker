import React from 'react';

interface SlashedDigitalClockProps {
  time: string; // e.g. "00:00:00"
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'giant';
  color?: string;
  glow?: boolean;
}

/**
 * Custom vector digit renderer matching the exact modern slashed-zero
 * oval aesthetic shown in the user's reference image.
 */
export const SlashedDigit: React.FC<{ char: string; strokeWidth?: number }> = ({ 
  char, 
  strokeWidth = 4.6 
}) => {
  if (char === ':') {
    return (
      <svg 
        viewBox="0 0 16 64" 
        className="h-full w-auto aspect-[16/64] shrink-0 overflow-visible" 
        fill="currentColor"
      >
        <circle cx="8" cy="22" r="3.2" />
        <circle cx="8" cy="42" r="3.2" />
      </svg>
    );
  }

  // Common stroke style
  const strokeProps = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <svg 
      viewBox="0 0 34 64" 
      className="h-full w-auto aspect-[34/64] shrink-0 overflow-visible select-none"
    >
      {char === '0' && (
        <g>
          {/* Slashed Zero Outer Oval Capsule */}
          <ellipse 
            cx="17" 
            cy="32" 
            rx="13.8" 
            ry="27" 
            {...strokeProps} 
          />
          {/* Diagonal Slash from bottom-left to top-right */}
          <line 
            x1="8" 
            y1="47.5" 
            x2="26" 
            y2="16.5" 
            {...strokeProps} 
          />
        </g>
      )}

      {char === '1' && (
        <g>
          <path 
            d="M 11 18 L 17 10 L 17 56" 
            {...strokeProps} 
          />
        </g>
      )}

      {char === '2' && (
        <g>
          <path 
            d="M 6.5 20 C 6.5 8, 27.5 8, 27.5 20 C 27.5 32, 6.5 43, 6.5 56 L 27.5 56" 
            {...strokeProps} 
          />
        </g>
      )}

      {char === '3' && (
        <g>
          <path 
            d="M 7 14 C 8 7, 27.5 7, 27.5 21 C 27.5 30.5, 18 31.5, 15 31.5 M 17 31.5 C 22 31.5, 27.5 33.5, 27.5 45 C 27.5 58, 8 58, 6.5 50" 
            {...strokeProps} 
          />
        </g>
      )}

      {char === '4' && (
        <g>
          <path 
            d="M 23 56 L 23 8 L 6 39 L 28 39" 
            {...strokeProps} 
          />
        </g>
      )}

      {char === '5' && (
        <g>
          <path 
            d="M 27 10 L 8 10 L 7.5 27 C 10.5 25.5, 27 24.5, 27 41 C 27 57, 9 58, 6.5 51" 
            {...strokeProps} 
          />
        </g>
      )}

      {char === '6' && (
        <g>
          <path 
            d="M 25 15 C 17 7, 7 18, 7 36 C 7 51, 27 54, 27 41 C 27 28, 7 28, 7 36" 
            {...strokeProps} 
          />
        </g>
      )}

      {char === '7' && (
        <g>
          <path 
            d="M 6.5 10 L 27.5 10 L 14 56" 
            {...strokeProps} 
          />
        </g>
      )}

      {char === '8' && (
        <g>
          <ellipse cx="17" cy="20.5" rx="10" ry="11.5" {...strokeProps} />
          <ellipse cx="17" cy="43.5" rx="12" ry="13.5" {...strokeProps} />
        </g>
      )}

      {char === '9' && (
        <g>
          <path 
            d="M 9 49 C 17 57, 27 46, 27 28 C 27 13, 7 10, 7 23 C 7 36, 27 36, 27 28" 
            {...strokeProps} 
          />
        </g>
      )}
    </svg>
  );
};

export const SlashedDigitalClock: React.FC<SlashedDigitalClockProps> = ({
  time,
  className = '',
  size = 'md',
  color,
  glow = true,
}) => {
  // Ensure formatted strictly as HH:MM:SS (6 digits, e.g. "00:00:00")
  const parts = time.split(':');
  let formattedTime = time;
  if (parts.length === 1) {
    formattedTime = `00:00:${parts[0].padStart(2, '0')}`;
  } else if (parts.length === 2) {
    formattedTime = `00:${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
  } else if (parts.length === 3) {
    formattedTime = `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}:${parts[2].padStart(2, '0')}`;
  }

  const sizeClasses = {
    sm: 'h-7 sm:h-8 gap-0.5 sm:gap-1',
    md: 'h-10 sm:h-12 md:h-14 gap-1 sm:gap-1.5',
    lg: 'h-14 sm:h-18 md:h-20 gap-1.5 sm:gap-2',
    xl: 'h-16 sm:h-24 md:h-28 gap-2 sm:gap-3',
    giant: 'h-20 sm:h-28 md:h-36 lg:h-44 gap-2.5 sm:gap-4',
  }[size];

  return (
    <div 
      className={`inline-flex items-center justify-center select-none font-mono ${sizeClasses} ${className}`}
      style={{ color: color || undefined }}
    >
      {formattedTime.split('').map((ch, idx) => (
        <div 
          key={idx} 
          className="h-full flex items-center justify-center relative"
          style={{
            filter: glow ? 'drop-shadow(0 0 14px rgba(255, 255, 255, 0.22))' : undefined,
          }}
        >
          <SlashedDigit char={ch} strokeWidth={4.6} />
        </div>
      ))}
    </div>
  );
};

export default SlashedDigitalClock;
