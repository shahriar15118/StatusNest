import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export default function Logo({ className = '', size = 36 }: LogoProps) {
  return (
    <img
      src="/statusnest_logo.png"
      alt="StatusNest Logo"
      width={size}
      height={size}
      className={`inline-block object-contain rounded-lg ${className}`}
      referrerPolicy="no-referrer"
      style={{ width: size, height: size }}
    />
  );
}
