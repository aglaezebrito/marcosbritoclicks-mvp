"use client";

import { useState } from "react";

export function BrandBanner() {
  const [hasCustomLogo, setHasCustomLogo] = useState(true);

  return (
    <div className="flex flex-col items-center justify-center text-center">
      {hasCustomLogo ? (
        <div className="relative w-full max-w-[300px] sm:max-w-[340px] mx-auto mb-6">
          <img
            src="/logo.png"
            alt="Marcos Brito Clicks - Fotografias e Vídeos"
            onError={() => setHasCustomLogo(false)}
            className="w-full h-auto object-contain mix-blend-lighten drop-shadow-[0_0_25px_rgba(247,220,136,0.22)]"
          />
        </div>
      ) : (
        <div className="flex flex-col items-center space-y-4 mb-6">
          <div className="relative w-40 h-40 flex items-center justify-center">
            <svg
              viewBox="0 0 180 180"
              className="w-full h-full drop-shadow-[0_0_14px_rgba(247,220,136,0.35)]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="luxuryGold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7A5618" />
                  <stop offset="35%" stopColor="#C9973E" />
                  <stop offset="55%" stopColor="#F7DC88" />
                  <stop offset="75%" stopColor="#C9973E" />
                  <stop offset="100%" stopColor="#7A5618" />
                </linearGradient>
              </defs>
              <path
                d="M 102 16 A 74 74 0 1 0 158 128"
                stroke="url(#luxuryGold)"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <text
                x="88"
                y="114"
                textAnchor="middle"
                fill="url(#luxuryGold)"
                style={{ fontFamily: "var(--font-cinzel), Georgia, serif" }}
                fontSize="74"
                fontWeight="400"
                letterSpacing="-6"
              >
                MB
              </text>
            </svg>
          </div>

          <div className="space-y-3 w-full max-w-sm">
            <p className="text-xl sm:text-2xl font-light tracking-[0.38em] text-gold-metallic uppercase">
              Marcos Brito
            </p>

            <div className="flex items-center justify-center gap-4">
              <span className="divider-gold max-w-[80px]" />
              <span className="text-xs font-light tracking-[0.42em] text-[#F7DC88] uppercase">
                Clicks
              </span>
              <span className="divider-gold max-w-[80px]" />
            </div>

            <div className="flex items-center justify-center gap-4 pt-1 text-[10px] sm:text-[11px] font-light tracking-[0.2em] text-[#EAEAEA]/85 uppercase">
              <span className="inline-flex items-center gap-2">
                <svg className="w-4 h-4 text-[#C9973E]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                Fotografias
              </span>
              <span className="h-3 w-px bg-[#C9973E]/50" />
              <span className="inline-flex items-center gap-2">
                <svg className="w-4 h-4 text-[#C9973E]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
                  <polygon points="23 7 16 12 23 17 23 7" />
                  <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                </svg>
                Vídeos
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
