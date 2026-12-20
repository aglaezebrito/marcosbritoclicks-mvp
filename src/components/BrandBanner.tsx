"use client";

import { useState } from "react";

export function BrandBanner() {
  const [hasCustomLogo, setHasCustomLogo] = useState(true);

  return (
    <div className="flex flex-col items-center justify-center text-center">
      {hasCustomLogo ? (
        <div className="relative w-full max-w-[290px] sm:max-w-[330px] mx-auto mb-4">
          <img
            src="/logo.png"
            alt="Marcos Brito Clicks - Fotografias e Vídeos"
            onError={() => setHasCustomLogo(false)}
            className="w-full h-auto rounded-2xl object-contain mix-blend-lighten drop-shadow-[0_0_35px_rgba(212,175,55,0.22)]"
          />
        </div>
      ) : (
        <div className="flex flex-col items-center space-y-3 mb-5">
          {/* Monograma MB dourado com arco fino inspirado na marca */}
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg
              viewBox="0 0 180 180"
              className="w-full h-full drop-shadow-[0_0_24px_rgba(212,175,55,0.28)]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F5E1A4" />
                  <stop offset="45%" stopColor="#D4AF37" />
                  <stop offset="100%" stopColor="#9A7426" />
                </linearGradient>
              </defs>
              <path
                d="M 102 18 A 72 72 0 1 0 156 126"
                stroke="url(#goldGrad)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <text
                x="88"
                y="112"
                textAnchor="middle"
                fill="url(#goldGrad)"
                style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                fontSize="74"
                fontWeight="600"
                letterSpacing="-6"
              >
                MB
              </text>
            </svg>
          </div>

          <div className="space-y-1.5">
            <p className="text-xl sm:text-2xl font-light tracking-[0.35em] text-[#E6C97A] uppercase">
              Marcos Brito
            </p>
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#D4AF37]/70" />
              <span className="text-xs font-medium tracking-[0.42em] text-[#D4AF37] uppercase">
                Clicks
              </span>
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#D4AF37]/70" />
            </div>
            <p className="text-[11px] tracking-[0.26em] text-zinc-400 uppercase pt-1">
              📷 Fotografias &nbsp;|&nbsp; 🎥 Vídeos
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
