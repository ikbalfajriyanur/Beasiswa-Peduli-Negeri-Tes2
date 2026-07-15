import React from 'react';
import logoImage from "../assets/images/logo_bpn.png";
interface LogoProps {
  className?: string;
  showText?: boolean;
  variant?: 'light' | 'dark';
}

export function LogoIcon({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1000 1000"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* 1. TOGA CAP (Golden Orange: #FDB72B) */}
      {/* Toga Cap Top (Diamond) */}
      <path
        d="M500 0 L725 108 L500 216 L275 108 Z"
        fill="#FDB72B"
      />
      {/* Toga Cap Base */}
      <path
        d="M420 170 V236 H580 V170 Z"
        fill="#FDB72B"
      />
      {/* Toga Cap Tassel */}
      <path
        d="M670 130 V225"
        stroke="#FDB72B"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <circle cx="670" cy="235" r="11" fill="#FDB72B" />

      {/* 2. PEN NIB upper sleeve (Golden Orange) */}
      <path
        d="M420 256 H580 V336 H545 V368 H455 V336 H420 Z"
        fill="#FDB72B"
      />

      {/* 3. OPEN BOOK (Navy Blue: #10377E) */}
      {/* Left Back Cover Page */}
      <path
        d="M206 340 H262 V580 C262 595 250 605 206 672 Z"
        fill="#10377E"
      />
      {/* Right Back Cover Page */}
      <path
        d="M794 340 H738 V580 C738 595 750 605 794 672 Z"
        fill="#10377E"
      />

      {/* Left Main Page */}
      <path
        d="M278 275 C278 275 390 275 488 382 V682 C390 582 278 582 278 582 Z"
        fill="#10377E"
      />
      {/* Right Main Page */}
      <path
        d="M722 275 C722 275 610 275 512 382 V682 C610 582 722 582 722 582 Z"
        fill="#10377E"
      />

      {/* 4. PEN NIB OVERLAY (Golden Orange #FDB72B and White #FFFFFF) */}
      {/* White backing for contrast/border */}
      <path
        d="M500 340 L588 510 L507 622 H493 L412 510 Z"
        fill="#FFFFFF"
      />
      {/* Inner Orange Nib */}
      <path
        d="M500 360 L572 500 L505 595 H495 L428 500 Z"
        fill="#FDB72B"
      />
      {/* White/Negative Nib Detail (Slit and Hole) */}
      <circle cx="500" cy="455" r="16" fill="#FFFFFF" />
      <path
        d="M495 455 V605 H505 V455 Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export default function Logo({ className = "", showText = true, variant = 'dark' }: LogoProps) {
  const textColorClass = variant === 'dark' ? 'text-[#10377E]' : 'text-white';
  const subColorClass = variant === 'dark' ? 'text-[#10377E]/80' : 'text-[#FDB72B]';

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      {/* Logo Icon */}
      {/* Logo Image */}
<img
  src={logoImage}
  alt="Logo Beasiswa Peduli Negeri"
  className="h-12 w-12 shrink-0"
/>

      
      {/* Logo Text */}
      {showText && (
        <div className="flex flex-col">
          <span className={`font-display text-lg font-extrabold tracking-tight ${textColorClass} leading-none uppercase`}>
            Beasiswa
          </span>
          <span className={`font-display text-sm font-bold tracking-wider ${subColorClass} uppercase`}>
            Peduli Negeri
          </span>
        </div>
      )}
    </div>
  );
}
