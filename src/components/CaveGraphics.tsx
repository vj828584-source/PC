import React from 'react';

interface DividerProps {
  topColor?: string;
  bottomColor?: string;
  variant?: 'wave' | 'cave-arch' | 'paint-drip';
  flip?: boolean;
  className?: string;
}

export const CaveDivider: React.FC<DividerProps> = ({
  topColor = 'transparent',
  bottomColor = '#F6F0E5',
  variant = 'wave',
  flip = false,
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none pointer-events-none select-none ${
        flip ? 'rotate-180' : ''
      } ${className}`}
      style={{ backgroundColor: topColor }}
    >
      {variant === 'wave' && (
        <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="w-full h-12 sm:h-16 md:h-20 block">
          <path
            d="M0,45 C180,95 360,0 560,38 C760,76 920,8 1120,44 C1260,68 1360,55 1440,32 L1440,90 L0,90 Z"
            fill={bottomColor}
          />
        </svg>
      )}
      {variant === 'cave-arch' && (
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none" className="w-full h-14 sm:h-20 block">
          <path
            d="M0,100 L0,30 Q360,-10 720,42 Q1080,94 1440,22 L1440,100 Z"
            fill={bottomColor}
          />
        </svg>
      )}
      {variant === 'paint-drip' && (
        <svg viewBox="0 0 1440 96" preserveAspectRatio="none" className="w-full h-12 sm:h-16 block">
          <path
            d="M0,18 C110,64 180,22 250,46 C310,66 360,12 430,28 C520,50 610,76 700,26 C790,-2 860,64 960,40 C1080,12 1170,72 1280,34 C1350,12 1400,24 1440,42 L1440,96 L0,96 Z"
            fill={bottomColor}
          />
        </svg>
      )}
    </div>
  );
};

export const LivingPaintRibbon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 1200 180"
    fill="none"
    preserveAspectRatio="none"
    className={`pointer-events-none select-none animate-living-ribbon ${className}`}
  >
    <path
      d="M-60 90 C 120 15, 280 165, 480 80 C 660 5, 860 160, 1060 72 C 1140 36, 1210 55, 1260 40"
      stroke="#FF6655"
      strokeWidth="12"
      strokeLinecap="round"
      opacity="0.72"
    />
    <path
      d="M-40 128 C 160 48, 340 180, 560 96 C 780 12, 920 150, 1240 100"
      stroke="#465BEA"
      strokeWidth="8"
      strokeLinecap="round"
      opacity="0.65"
    />
    <path
      d="M-20 56 C 210 142, 420 18, 650 112 C 840 186, 1040 28, 1260 76"
      stroke="#D5F16A"
      strokeWidth="6"
      strokeLinecap="round"
      opacity="0.62"
    />
  </svg>
);

export const CaveStarMark: React.FC<{
  color?: string;
  size?: number;
  className?: string;
}> = ({ color = '#D5F16A', size = 40, className = '' }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M32 4 C34 22, 42 30, 60 32 C42 34, 34 42, 32 60 C30 42, 22 34, 4 32 C22 30, 30 22, 32 4 Z"
      fill={color}
    />
  </svg>
);

export const BrushMarkStroke: React.FC<{
  color?: string;
  className?: string;
}> = ({ color = '#FF6655', className = '' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 260 22"
    fill="none"
    preserveAspectRatio="none"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M4 14 C62 6, 134 19, 196 10 C222 6, 240 11, 256 8"
      stroke={color}
      strokeWidth="7"
      strokeLinecap="round"
    />
  </svg>
);
