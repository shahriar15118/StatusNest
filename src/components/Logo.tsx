import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export default function Logo({ className = '', size = 36 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block ${className}`}
    >
      {/* Outer Glow Halo for Status Bulb */}
      <circle
        cx="50"
        cy="40"
        r="22"
        fill="url(#statusGlow)"
        opacity="0.6"
        className="animate-pulse"
      />

      {/* Bird Nest Structures (Modern, Geometric Arcs representing network nodes) */}
      
      {/* Twig Arc 1: Wide Nest Bottom */}
      <path
        d="M 15 55 C 20 85, 80 85, 85 55"
        stroke="#4f46e5"
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.2"
      />
      
      {/* Twig Arc 2: Sharp Supportive Base */}
      <path
        d="M 28 68 C 35 84, 65 84, 72 68"
        stroke="#4f46e5"
        strokeWidth="6.5"
        strokeLinecap="round"
        opacity="0.45"
      />
      
      {/* Twig Arc 3: Tight Inner Support */}
      <path
        d="M 37 74 C 42 82, 58 82, 63 74"
        stroke="#4f46e5"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Tech Twig Overlap Accents */}
      <line
        x1="30"
        y1="72"
        x2="20"
        y2="83"
        stroke="#4f46e5"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <line
        x1="70"
        y1="72"
        x2="80"
        y2="83"
        stroke="#4f46e5"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <line
        x1="50"
        y1="78"
        x2="50"
        y2="90"
        stroke="#6366f1"
        strokeWidth="6.5"
        strokeLinecap="round"
      />

      {/* Centerpiece: Glowing Status Egg & Bulb (Active Green) */}
      <circle
        cx="50"
        cy="40"
        r="14"
        fill="#10b981"
        className="animate-pulse"
        opacity="0.25"
      />
      <circle
        cx="50"
        cy="40"
        r="9"
        fill="#10b981"
      />
      
      {/* Small light reflection on the status bulb to add depth */}
      <circle
        cx="47"
        cy="37"
        r="2.5"
        fill="#ffffff"
        opacity="0.65"
      />

      {/* Gradients declaration */}
      <defs>
        <radialGradient id="statusGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}
