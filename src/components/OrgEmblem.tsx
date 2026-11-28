import React from 'react';

interface OrgEmblemProps {
  logoUrl?: string;
  orgName?: string;
  sizeClass?: string;
}

export const OrgEmblem: React.FC<OrgEmblemProps> = ({
  logoUrl,
  orgName = 'আদর্শ সমাজ বাস্তবায়ন পরিষদ',
  sizeClass = 'w-11 h-11',
}) => {
  if (logoUrl) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-white ring-2 ring-amber-400/90 overflow-hidden shrink-0 flex items-center justify-center shadow-sm`}
      >
        <img
          src={logoUrl}
          alt={orgName}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-white ring-2 ring-amber-400/90 shrink-0 flex items-center justify-center shadow-sm p-1`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
        <circle cx="32" cy="32" r="29" stroke="#065F46" strokeWidth="2.5" fill="#F8FAFC" />
        {/* Crescent / Arch dome inspired by organization emblem */}
        <path
          d="M16 41C16 29 22 18 32 13C42 18 48 29 48 41"
          stroke="#065F46"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M22 39C22 30 26 22 32 18C38 22 42 30 42 39"
          stroke="#059669"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Pen nib symbolizing knowledge & integrity */}
        <path
          d="M32 19L36 31L32 37L28 31L32 19Z"
          fill="#D97706"
          stroke="#064E3B"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="29" r="1.4" fill="#FFFFFF" />
        {/* Open book base */}
        <path
          d="M17 42C22 40 27 40.5 32 43.5C37 40.5 42 40 47 42L45 48C40 46 36 46.5 32 49C28 46.5 24 46 19 48L17 42Z"
          fill="#065F46"
        />
        <path d="M32 43.5V49" stroke="#FBBF24" strokeWidth="1.6" />
      </svg>
    </div>
  );
};
