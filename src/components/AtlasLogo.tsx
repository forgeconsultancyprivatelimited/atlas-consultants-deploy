import React from 'react';

export const OFFICIAL_ATLAS_LOGO_SRC = '/assets/aistudio/WhatsApp_Image_2026-10-28_at_16.14.14_bf7630b5.jpeg';

interface AtlasLogoProps {
  variant?: 'horizontal' | 'stacked' | 'symbol' | 'emblem' | 'monochrome' | 'gold-accent' | 'compact';
  colorScheme?: 'dark' | 'light' | 'blue' | 'gold';
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
}

export const AtlasSymbol: React.FC<{
  className?: string;
  size?: number;
  colorScheme?: 'dark' | 'light' | 'blue' | 'gold';
}> = ({ className = '', size = 32, colorScheme = 'dark' }) => {
  const isLight = colorScheme === 'light';

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 overflow-hidden rounded-md border ${
        isLight
          ? 'bg-[#08090C] border-[#08090C] shadow-sm'
          : 'bg-[#08090C] border-[#C7A45A]/30 shadow-[0_0_20px_rgba(199,164,90,0.08)]'
      } select-none ${className}`}
      aria-label="Atlas Consultants Official Emblem"
    >
      <img
        src={OFFICIAL_ATLAS_LOGO_SRC}
        alt="Atlas Consultants Logo"
        className="w-full h-full object-cover object-[50%_28%] scale-[2.15] mix-blend-lighten"
        loading="eager"
      />
      <span
        className="pointer-events-none absolute inset-0 border border-white/5 rounded-md"
        aria-hidden="true"
      />
    </div>
  );
};

export const AtlasLogo: React.FC<AtlasLogoProps> = ({
  variant = 'horizontal',
  colorScheme = 'dark',
  className = '',
  size = 'md',
  showTagline = false,
}) => {
  const symbolSizes = {
    sm: 28,
    md: 36,
    lg: 48,
    xl: 64,
  };

  const emblemWidths = {
    sm: 'w-28',
    md: 'w-40',
    lg: 'w-52',
    xl: 'w-64',
  };

  const textSizes = {
    sm: 'text-base tracking-[0.22em]',
    md: 'text-xl tracking-[0.24em]',
    lg: 'text-2xl tracking-[0.26em]',
    xl: 'text-4xl tracking-[0.28em]',
  };

  const descriptorSizes = {
    sm: 'text-[9px] tracking-[0.3em]',
    md: 'text-[10px] tracking-[0.34em]',
    lg: 'text-xs tracking-[0.36em]',
    xl: 'text-sm tracking-[0.38em]',
  };

  const isLight = colorScheme === 'light';
  const textColor = isLight ? 'text-[#08090C]' : 'text-white';
  const subtextColor = isLight ? 'text-[#303744]' : 'text-slate-400';

  if (variant === 'symbol') {
    return <AtlasSymbol size={symbolSizes[size]} colorScheme={colorScheme} className={className} />;
  }

  if (variant === 'emblem') {
    return (
      <div
        className={`relative overflow-hidden rounded-xl bg-[#050608] border border-[#303744]/70 p-2 select-none ${emblemWidths[size]} ${className}`}
      >
        <img
          src={OFFICIAL_ATLAS_LOGO_SRC}
          alt="Atlas Consultants Official Crest"
          className="w-full h-auto aspect-square object-contain mix-blend-lighten"
          loading="eager"
        />
      </div>
    );
  }

  if (variant === 'stacked') {
    return (
      <div className={`flex flex-col items-center text-center gap-2.5 select-none ${className}`}>
        <div className="relative overflow-hidden rounded-xl bg-[#050608] border border-[#C7A45A]/25 p-2 shadow-xl">
          <img
            src={OFFICIAL_ATLAS_LOGO_SRC}
            alt="Atlas Consultants Crest"
            className={`${emblemWidths[size]} aspect-square object-contain mix-blend-lighten`}
            loading="eager"
          />
        </div>
        {showTagline && (
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#C7A45A] font-semibold">
            Strategy · Creativity · Transformation
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3.5 select-none ${className}`}>
      <AtlasSymbol size={symbolSizes[size]} colorScheme={colorScheme} />
      <div className="flex flex-col justify-center leading-none">
        <span className={`font-extrabold font-heading ${textColor} ${textSizes[size]} leading-none`}>
          ATLAS
        </span>
        <span className={`font-semibold uppercase ${subtextColor} ${descriptorSizes[size]} mt-1 leading-none`}>
          CONSULTANTS
        </span>
      </div>
    </div>
  );
};
