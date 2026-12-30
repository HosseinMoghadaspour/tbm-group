/**
 * Full-bleed cinematic hero scene: a flagship TBM UPS lineup on a glowing
 * gold-and-cyan stage beneath a digital energy globe, with a subtle skyline,
 * solar array and generator in the background.
 *
 * Inline SVG keeps the composition sharp at every viewport and avoids a large
 * raster payload. No text or logos are baked into the artwork.
 */
export function HeroPowerScene({
  className,
  anchor = 'left',
}: {
  className?: string
  anchor?: 'left' | 'right'
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 1600 900"
      preserveAspectRatio={anchor === 'right' ? 'xMaxYMid slice' : 'xMinYMid slice'}
      role="img"
      aria-label="Gold and navy stage with TBM UPS systems, a digital energy globe, solar panels and generators"
    >
      <defs>
        <linearGradient id="hsSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#030d18" />
          <stop offset="0.38" stopColor="#071e31" />
          <stop offset="0.7" stopColor="#0c2f45" />
          <stop offset="1" stopColor="#04111e" />
        </linearGradient>
        <radialGradient id="hsHorizon" cx="0.24" cy="0.62" r="0.62">
          <stop offset="0" stopColor="#f0b45f" stopOpacity="0.38" />
          <stop offset="0.42" stopColor="#b97431" stopOpacity="0.16" />
          <stop offset="1" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hsVignette" cx="0.5" cy="0.5" r="0.72">
          <stop offset="0.55" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#020a13" stopOpacity="0.55" />
        </radialGradient>
        <linearGradient id="hsWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c2b40" />
          <stop offset="1" stopColor="#03101b" />
        </linearGradient>
        <radialGradient id="hsGlobe" cx="0.34" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#245b76" />
          <stop offset="0.55" stopColor="#0b2c43" />
          <stop offset="1" stopColor="#03111d" />
        </radialGradient>
        <radialGradient id="hsGlobeGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.42" stopColor="#f2c171" stopOpacity="0.34" />
          <stop offset="0.75" stopColor="#c58c3c" stopOpacity="0.1" />
          <stop offset="1" stopColor="#f2c171" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hsGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff4d6" />
          <stop offset="0.42" stopColor="#e6bc6e" />
          <stop offset="1" stopColor="#9a6a2d" />
        </linearGradient>
        <linearGradient id="hsGoldSoft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8e3b5" />
          <stop offset="1" stopColor="#c19147" />
        </linearGradient>
        <linearGradient id="hsSteel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dbe5e8" />
          <stop offset="0.42" stopColor="#9db0b9" />
          <stop offset="1" stopColor="#607681" />
        </linearGradient>
        <linearGradient id="hsSteelDark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7d949f" />
          <stop offset="0.5" stopColor="#4c6470" />
          <stop offset="1" stopColor="#2b404c" />
        </linearGradient>
        <linearGradient id="hsGraphite" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#243845" />
          <stop offset="0.45" stopColor="#122431" />
          <stop offset="1" stopColor="#08151f" />
        </linearGradient>
        <linearGradient id="hsSide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a404d" />
          <stop offset="1" stopColor="#0f222e" />
        </linearGradient>
        <linearGradient id="hsTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef4f5" />
          <stop offset="1" stopColor="#8ea2ac" />
        </linearGradient>
        <linearGradient id="hsGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0b3a5e" />
          <stop offset="0.6" stopColor="#041a2b" />
          <stop offset="1" stopColor="#020d16" />
        </linearGradient>
        <linearGradient id="hsGlassShine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hsTeal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c9fffb" />
          <stop offset="0.55" stopColor="#63e4ea" />
          <stop offset="1" stopColor="#2bb3c4" />
        </linearGradient>
        <linearGradient id="hsGreen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c9ffdd" />
          <stop offset="1" stopColor="#31c977" />
        </linearGradient>
        <linearGradient id="hsSolar" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1f77b4" />
          <stop offset="0.5" stopColor="#0d426f" />
          <stop offset="1" stopColor="#062440" />
        </linearGradient>
        <linearGradient id="hsYellow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6cf5d" />
          <stop offset="0.5" stopColor="#dca22c" />
          <stop offset="1" stopColor="#a86f12" />
        </linearGradient>
        <linearGradient id="hsGenerator" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2f5a52" />
          <stop offset="0.5" stopColor="#1c3d3a" />
          <stop offset="1" stopColor="#0e2424" />
        </linearGradient>
        <linearGradient id="hsPlatform" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a4a64" />
          <stop offset="1" stopColor="#061724" />
        </linearGradient>
        <linearGradient id="hsBeam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#7ef7f0" stopOpacity="0.3" />
          <stop offset="0.6" stopColor="#8de7ea" stopOpacity="0.08" />
          <stop offset="1" stopColor="#8de7ea" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="hsUpsAura" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#78f4f1" stopOpacity="0.34" />
          <stop offset="0.5" stopColor="#d5a354" stopOpacity="0.14" />
          <stop offset="1" stopColor="#061729" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hsEnergy" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6ff5f1" stopOpacity="0" />
          <stop offset="0.35" stopColor="#7ef7f0" stopOpacity="0.9" />
          <stop offset="0.7" stopColor="#f5d48b" stopOpacity="0.9" />
          <stop offset="1" stopColor="#f5d48b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hsCircuit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe3a8" />
          <stop offset="0.45" stopColor="#c99d55" />
          <stop offset="1" stopColor="#35c6d6" />
        </linearGradient>
        <linearGradient id="hsReflect" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7ef7f0" stopOpacity="0.22" />
          <stop offset="0.55" stopColor="#e3b968" stopOpacity="0.1" />
          <stop offset="1" stopColor="#e3b968" stopOpacity="0" />
        </linearGradient>
        <pattern id="hsDots" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="2.2" cy="2.2" r="1.5" fill="#f5d48b" />
        </pattern>
        <pattern id="hsVents" width="9" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 4.5h9" stroke="#20333d" strokeWidth="2.2" opacity="0.6" />
        </pattern>
        <pattern id="hsVentDots" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.4" fill="#182a33" opacity="0.85" />
          <circle cx="8" cy="8" r="1.4" fill="#182a33" opacity="0.85" />
        </pattern>
        <clipPath id="hsGlobeClip">
          <circle cx="390" cy="232" r="116" />
        </clipPath>
        <clipPath id="hsPlatformClip">
          <ellipse cx="380" cy="766" rx="420" ry="78" />
        </clipPath>
        <filter id="hsShadow" x="-50%" y="-100%" width="200%" height="300%">
          <feGaussianBlur stdDeviation="11" />
        </filter>
        <filter id="hsGlow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="4.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="hsBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>

      {/* Sky, horizon glow and cinematic vignette */}
      <rect width="1600" height="900" fill="url(#hsSky)" />
      <ellipse cx="390" cy="560" rx="720" ry="330" fill="url(#hsHorizon)" />
      <ellipse cx="390" cy="232" rx="360" ry="330" fill="url(#hsGlobeGlow)" filter="url(#hsBlur)" />

      {/* Far skyline */}
      <path
        d="M0 560 V470 h38 v-34 h26 v52 h22 v-70 h34 v48 h20 v-96 h30 v72 h18 v-40 h42 v58 h24 v-78 h36 v62 h22 v-44 h30 v44 h26 v-86 h34 v58 h20 v-36 h40 v70 h26 v-52 h34 v52 h22 v-64 h30 v40 h20 v-88 h36 v74 h24 v-46 h34 v46 h22 v-62 h38 v54 h20 v-80 h32 v68 h26 v-40 h40 v54 h22 v-72 h34 v58 h20 v-44 h30 v44 h26 v-78 h34 v58 h20 v-36 h40 v70 h26 v-52 h34 v52 h22 v-64 h30 v40 h20 v-88 h36 v74 h24 v-46 h34 v46 h22 v-62 h38 v54 h20 v-80 h32 v68 h26 v-40 h40 v54 h22 v-72 h34 v58 h20 v-44 h30 v44 h26 v-78 h34 v58 h20 v-36 h40 v70 h26 v-52 h34 v52 h22 v-64 h30 v40 h20 v-88 h36 v74 h24 v-46 h34 v46 h22 v-62 h38 v54 h20 v-80 h32 v68 h26 v-40 h40 v54 V560 Z"
        fill="#071b2b"
        opacity="0.85"
      />
      <path
        d="M0 580 V510 h54 v-26 h40 v44 h28 v-58 h46 v38 h24 v-30 h50 v44 h32 v-52 h44 v36 h26 v-24 h54 v42 h34 v-50 h48 v34 h28 v-28 h44 v40 h30 v-46 h52 v34 h26 v-24 h44 v42 h32 v-50 h46 v36 h28 v-26 h50 v40 h34 v-48 h48 v34 h26 v-22 h44 v38 h30 v-46 h52 v34 h26 v-24 h44 v42 h32 v-50 h46 v36 h28 v-26 h50 v40 h34 v-48 h48 v34 h26 v-22 h44 v38 h30 v-46 h52 v34 h26 v-24 h44 v42 h32 v-50 h46 v36 h28 v-26 h50 v40 h34 v-48 h48 v34 h26 v-22 h44 v38 h30 v-46 h52 v34 h26 v-24 h44 v42 h32 v-50 h46 v36 h28 v-26 h50 v40 V580 Z"
        fill="#051421"
      />

      {/* Lit windows */}
      <g fill="#f2c57c" opacity="0.45">
        <rect x="62" y="486" width="5" height="7" />
        <rect x="74" y="486" width="5" height="7" />
        <rect x="62" y="500" width="5" height="7" />
        <rect x="148" y="470" width="5" height="7" />
        <rect x="160" y="470" width="5" height="7" />
        <rect x="148" y="484" width="5" height="7" />
        <rect x="232" y="452" width="5" height="7" />
        <rect x="244" y="452" width="5" height="7" />
        <rect x="318" y="488" width="5" height="7" />
        <rect x="330" y="488" width="5" height="7" />
        <rect x="1118" y="474" width="5" height="7" />
        <rect x="1130" y="474" width="5" height="7" />
        <rect x="1204" y="456" width="5" height="7" />
        <rect x="1216" y="456" width="5" height="7" />
        <rect x="1288" y="490" width="5" height="7" />
        <rect x="1300" y="490" width="5" height="7" />
        <rect x="1374" y="462" width="5" height="7" />
        <rect x="1386" y="462" width="5" height="7" />
        <rect x="1460" y="486" width="5" height="7" />
        <rect x="1472" y="486" width="5" height="7" />
      </g>
      <g fill="#7fd7df" opacity="0.26">
        <rect x="94" y="520" width="4" height="6" />
        <rect x="106" y="520" width="4" height="6" />
        <rect x="188" y="504" width="4" height="6" />
        <rect x="200" y="504" width="4" height="6" />
        <rect x="1150" y="512" width="4" height="6" />
        <rect x="1162" y="512" width="4" height="6" />
        <rect x="1340" y="500" width="4" height="6" />
        <rect x="1352" y="500" width="4" height="6" />
      </g>

      {/* Water and light reflections */}
      <rect y="560" width="1600" height="220" fill="url(#hsWater)" />
      <g stroke="#e2b36c" strokeWidth="2" opacity="0.14">
        <path d="M0 608 H1600" />
        <path d="M0 640 H1600" opacity="0.65" />
        <path d="M0 678 H1600" opacity="0.45" />
        <path d="M0 720 H1600" opacity="0.3" />
      </g>
      <g stroke="#6fcbd4" strokeWidth="1" opacity="0.15">
        <path d="M120 620 H760" />
        <path d="M220 650 H900" />
        <path d="M60 688 H680" />
        <path d="M300 704 H980" />
      </g>

      {/* Subtle background ecosystem on the far right: solar array + generator */}
      <g opacity="0.34">
        <ellipse cx="1210" cy="706" rx="140" ry="18" fill="#000" opacity="0.45" filter="url(#hsShadow)" />
        <g stroke="#d9b26a" strokeWidth="2" fill="none">
          <path d="M1090 660 L1140 706" />
          <path d="M1262 602 L1302 664" />
          <path d="M1170 635 L1190 706" />
        </g>
        <polygon points="1054,604 1214,548 1262,588 1102,644" fill="url(#hsSolar)" stroke="#e3b968" strokeWidth="2.2" />
        <g stroke="#8ac4e2" strokeWidth="1" opacity="0.45">
          <path d="M1080 596 L1128 579" />
          <path d="M1106 587 L1154 570" />
          <path d="M1132 578 L1180 561" />
          <path d="M1158 569 L1206 552" />
          <path d="M1088 612 L1140 595" />
          <path d="M1114 603 L1166 586" />
          <path d="M1140 594 L1192 577" />
          <path d="M1166 585 L1218 568" />
        </g>
        <ellipse cx="1402" cy="708" rx="92" ry="16" fill="#000" opacity="0.5" filter="url(#hsShadow)" />
        <rect x="1322" y="682" width="190" height="20" rx="4" fill="#0d1618" stroke="#3f5459" strokeWidth="2" />
        <rect x="1334" y="622" width="168" height="64" rx="9" fill="url(#hsGenerator)" stroke="#527a70" strokeWidth="2" />
        <rect x="1344" y="612" width="70" height="16" rx="5" fill="#17302e" stroke="#4f7a6f" />
        <rect x="1424" y="614" width="68" height="36" rx="5" fill="#0b1d1c" stroke="#4f7a6f" />
        <rect x="1432" y="621" width="36" height="4" rx="2" fill="url(#hsGreen)" filter="url(#hsGlow)" />
        <rect x="1432" y="630" width="48" height="3" rx="1.5" fill="#8fd7c0" opacity="0.7" />
        <rect x="1334" y="678" width="168" height="5" rx="2.5" fill="url(#hsGold)" opacity="0.8" />
        <circle cx="1348" cy="698" r="9" fill="#0a1113" stroke="#5d7378" strokeWidth="2" />
        <circle cx="1492" cy="698" r="9" fill="#0a1113" stroke="#5d7378" strokeWidth="2" />
      </g>

      {/* Digital energy globe with orbital rings */}
      <g>
        <circle cx="390" cy="232" r="116" fill="url(#hsGlobe)" stroke="url(#hsGold)" strokeWidth="2.4">
          <animate attributeName="opacity" values="1;0.93;1" dur="4.2s" repeatCount="indefinite" />
        </circle>
        <g clipPath="url(#hsGlobeClip)">
          <rect x="274" y="116" width="232" height="232" fill="#071d2c" opacity="0.45" />
          <g fill="url(#hsDots)" opacity="0.9">
            <path d="M286 170 C312 154 342 170 338 200 C354 218 348 250 332 276 C320 298 308 322 292 322 C274 320 278 292 270 270 C256 244 264 202 286 170 Z" />
            <path d="M354 148 C388 136 422 156 420 186 C434 210 428 246 414 274 C402 298 386 316 374 300 C360 280 368 252 358 228 C346 204 338 172 354 148 Z" />
            <path d="M436 158 C474 140 528 158 544 190 C560 222 536 250 512 266 C492 280 468 272 452 250 C436 228 416 202 436 158 Z" />
            <path d="M472 286 C494 276 518 288 516 310 C512 330 490 342 474 330 C458 318 458 296 472 286 Z" />
          </g>
          <g fill="none" stroke="#e9bd70" strokeWidth="1" opacity="0.3" strokeDasharray="8 4">
            <animate attributeName="stroke-dashoffset" from="0" to="12" dur="3s" repeatCount="indefinite" />
            <ellipse cx="390" cy="232" rx="116" ry="38" />
            <ellipse cx="390" cy="232" rx="116" ry="68" />
            <ellipse cx="390" cy="232" rx="116" ry="96" />
            <ellipse cx="390" cy="232" rx="38" ry="116" />
            <ellipse cx="390" cy="232" rx="70" ry="116" />
            <ellipse cx="390" cy="232" rx="98" ry="116" />
          </g>
          <circle cx="390" cy="232" r="116" fill="none" stroke="#ffe3a8" strokeWidth="1" opacity="0.45" />
        </g>
        <circle cx="390" cy="232" r="121" fill="none" stroke="#e3b968" strokeWidth="1" opacity="0.32" />
        <circle cx="330" cy="178" r="38" fill="#ffe7b0" opacity="0.12" filter="url(#hsBlur)" />
      </g>

      {/* Orbital rings — compact, multi-layered and counter-rotating */}
      <g fill="none">
        <ellipse cx="390" cy="232" rx="138" ry="38" stroke="url(#hsGold)" strokeWidth="1.8" opacity="0.62" transform="rotate(-22 390 232)" filter="url(#hsGlow)">
          <animateTransform attributeName="transform" type="rotate" from="-22 390 232" to="338 390 232" dur="16s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="390" cy="232" rx="152" ry="44" stroke="#ffe6b0" strokeWidth="1.1" opacity="0.5" transform="rotate(16 390 232)">
          <animateTransform attributeName="transform" type="rotate" from="16 390 232" to="376 390 232" dur="20s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="390" cy="232" rx="166" ry="50" stroke="#6fd7df" strokeWidth="1" opacity="0.34" transform="rotate(-6 390 232)">
          <animateTransform attributeName="transform" type="rotate" from="-6 390 232" to="-366 390 232" dur="14s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="390" cy="232" rx="178" ry="54" stroke="url(#hsGold)" strokeWidth="1" opacity="0.4" transform="rotate(34 390 232)">
          <animateTransform attributeName="transform" type="rotate" from="34 390 232" to="394 390 232" dur="24s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="390" cy="232" rx="194" ry="58" stroke="#ffe6b0" strokeWidth="0.9" opacity="0.3" strokeDasharray="2 6" transform="rotate(-38 390 232)">
          <animateTransform attributeName="transform" type="rotate" from="-38 390 232" to="-398 390 232" dur="28s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="390" cy="232" rx="208" ry="62" stroke="url(#hsGold)" strokeWidth="1.2" opacity="0.36" strokeDasharray="5 9" transform="rotate(9 390 232)">
          <animateTransform attributeName="transform" type="rotate" from="9 390 232" to="369 390 232" dur="18s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="390" cy="232" rx="122" ry="34" stroke="#6fd7df" strokeWidth="0.9" opacity="0.3" transform="rotate(64 390 232)">
          <animateTransform attributeName="transform" type="rotate" from="64 390 232" to="424 390 232" dur="12s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="390" cy="232" rx="110" ry="30" stroke="#ffe6b0" strokeWidth="0.8" opacity="0.24" strokeDasharray="1 7" transform="rotate(-58 390 232)">
          <animateTransform attributeName="transform" type="rotate" from="-58 390 232" to="-418 390 232" dur="22s" repeatCount="indefinite" />
        </ellipse>
      </g>
      <g fill="#ffe3a8" filter="url(#hsGlow)">
        <circle cx="390" cy="24" r="2.8">
          <animate attributeName="opacity" values="1;0.25;1" dur="2.8s" repeatCount="indefinite" />
        </circle>
        <circle cx="598" cy="232" r="2.2">
          <animate attributeName="opacity" values="0.8;0.2;0.8" dur="3.6s" repeatCount="indefinite" />
        </circle>
        <circle cx="390" cy="440" r="2.4">
          <animate attributeName="opacity" values="0.9;0.2;0.9" dur="3.1s" repeatCount="indefinite" />
        </circle>
        <circle cx="182" cy="232" r="2" opacity="0.7">
          <animate attributeName="opacity" values="0.7;0.2;0.7" dur="4.2s" repeatCount="indefinite" />
        </circle>
      </g>

      {/* Orbiting satellites */}
      <g transform="rotate(-22 390 232)">
        <g transform="scale(1, 0.275)">
          <g>
            <circle cx="528" cy="232" r="3.8" fill="#ffe6b0" filter="url(#hsGlow)" />
            <circle cx="252" cy="232" r="2.2" fill="#ffe6b0" opacity="0.7" />
            <animateTransform attributeName="transform" type="rotate" from="0 390 232" to="360 390 232" dur="16s" repeatCount="indefinite" />
          </g>
        </g>
      </g>
      <g transform="rotate(16 390 232)">
        <g transform="scale(1, 0.29)">
          <g>
            <circle cx="542" cy="232" r="3" fill="#6fd7df" filter="url(#hsGlow)" />
            <animateTransform attributeName="transform" type="rotate" from="0 390 232" to="360 390 232" dur="20s" repeatCount="indefinite" />
          </g>
        </g>
      </g>
      <g transform="rotate(-6 390 232)">
        <g transform="scale(1, 0.301)">
          <g>
            <circle cx="556" cy="232" r="2.8" fill="#ffe6b0" filter="url(#hsGlow)" />
            <circle cx="224" cy="232" r="2" fill="#6fd7df" opacity="0.7" />
            <animateTransform attributeName="transform" type="rotate" from="0 390 232" to="-360 390 232" dur="14s" repeatCount="indefinite" />
          </g>
        </g>
      </g>
      <g transform="rotate(34 390 232)">
        <g transform="scale(1, 0.303)">
          <g>
            <circle cx="568" cy="232" r="2.6" fill="#6fd7df" filter="url(#hsGlow)" />
            <animateTransform attributeName="transform" type="rotate" from="0 390 232" to="360 390 232" dur="24s" repeatCount="indefinite" />
          </g>
        </g>
      </g>
      <g transform="rotate(-38 390 232)">
        <g transform="scale(1, 0.299)">
          <g>
            <circle cx="584" cy="232" r="2.4" fill="#ffe6b0" opacity="0.85" filter="url(#hsGlow)" />
            <animateTransform attributeName="transform" type="rotate" from="0 390 232" to="-360 390 232" dur="28s" repeatCount="indefinite" />
          </g>
        </g>
      </g>

      {/* Energy beam from the globe to the flagship UPS */}
      <rect x="338" y="326" width="104" height="160" rx="48" fill="url(#hsBeam)" opacity="0.6" filter="url(#hsBlur)" />

      {/* Stage platform with gold and cyan rims */}
      <ellipse cx="380" cy="778" rx="450" ry="92" fill="#020d17" opacity="0.78" filter="url(#hsShadow)" />
      <ellipse cx="380" cy="766" rx="428" ry="80" fill="url(#hsPlatform)" stroke="#e3b968" strokeWidth="2.2" opacity="0.97" />
      <ellipse cx="380" cy="766" rx="384" ry="68" fill="none" stroke="#f0cc86" strokeWidth="1.1" opacity="0.55" />
      <ellipse cx="380" cy="766" rx="322" ry="54" fill="none" stroke="#f0cc86" strokeWidth="1" opacity="0.36" />
      <ellipse cx="380" cy="766" rx="252" ry="40" fill="none" stroke="#6fd7df" strokeWidth="1.1" opacity="0.3" />
      <ellipse cx="380" cy="766" rx="428" ry="80" fill="#e3b968" opacity="0.05" />

      {/* Platform reflection streaks */}
      <g clipPath="url(#hsPlatformClip)" opacity="0.6">
        <rect x="86" y="744" width="596" height="44" fill="url(#hsReflect)" />
        <g stroke="#8fe9ec" strokeWidth="1" opacity="0.18">
          <path d="M60 760 H760" />
          <path d="M120 778 H700" />
          <path d="M200 796 H640" />
        </g>
      </g>

      {/* Spotlight aura behind the UPS lineup */}
      <ellipse cx="385" cy="566" rx="330" ry="166" fill="url(#hsUpsAura)" opacity="0.92" />
      <ellipse cx="385" cy="766" rx="320" ry="54" fill="none" stroke="#6ff5f1" strokeWidth="1.4" opacity="0.3">
        <animate attributeName="rx" values="320;348;320" dur="4.8s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.3;0.1;0.3" dur="4.8s" repeatCount="indefinite" />
      </ellipse>

      {/* Holographic sine ribbon behind the devices */}
      <path
        d="M40 566 C120 520 190 612 270 566 S430 520 510 566 S670 612 750 566"
        fill="none"
        stroke="url(#hsEnergy)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="6 16"
        opacity="0.55"
      >
        <animate attributeName="stroke-dashoffset" from="0" to="-44" dur="2.6s" repeatCount="indefinite" />
      </path>
      <path
        d="M70 600 C160 562 230 638 320 600 S470 562 560 600 S690 638 760 602"
        fill="none"
        stroke="url(#hsCircuit)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="3 14"
        opacity="0.32"
      >
        <animate attributeName="stroke-dashoffset" from="0" to="34" dur="3.4s" repeatCount="indefinite" />
      </path>

      {/* Energy flow between the UPS units and the globe */}
      <g fill="none" stroke="url(#hsEnergy)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 15" opacity="0.8">
        <path d="M164 448 C220 404 280 372 324 338">
          <animate attributeName="stroke-dashoffset" from="0" to="-40" dur="1.9s" repeatCount="indefinite" />
        </path>
        <path d="M385 344 C386 332 388 322 390 312">
          <animate attributeName="stroke-dashoffset" from="0" to="-40" dur="1.4s" repeatCount="indefinite" />
        </path>
        <path d="M556 530 C532 458 500 396 468 350">
          <animate attributeName="stroke-dashoffset" from="0" to="-40" dur="2.2s" repeatCount="indefinite" />
        </path>
        <path d="M684 618 C642 560 602 506 560 470">
          <animate attributeName="stroke-dashoffset" from="0" to="-40" dur="2.5s" repeatCount="indefinite" />
        </path>
      </g>

      {/* ---------- Far-left slim tower UPS ---------- */}
      <g transform="translate(64 748) scale(0.9)">
        <ellipse cx="4" cy="2" rx="46" ry="10" fill="#000" opacity="0.5" filter="url(#hsShadow)" />
        <polygon points="28,-164 50,-171 50,-7 28,0" fill="url(#hsSide)" />
        <polygon points="-28,-164 -6,-171 50,-171 28,-164" fill="url(#hsTop)" />
        <rect x="-28" y="-164" width="56" height="164" rx="5" fill="url(#hsGraphite)" stroke="#8fa5b0" strokeWidth="1.1" />
        <rect x="-22" y="-156" width="44" height="148" rx="3" fill="none" stroke="#3e5664" strokeWidth="1.2" opacity="0.8" />
        <rect x="-16" y="-146" width="32" height="22" rx="2.5" fill="url(#hsGlass)" stroke="#4e8aa2" strokeWidth="1" />
        <rect x="-11" y="-138" width="12" height="2.4" rx="1.2" fill="url(#hsTeal)" filter="url(#hsGlow)" />
        <circle cx="10" cy="-137" r="2.2" fill="url(#hsGreen)" filter="url(#hsGlow)">
          <animate attributeName="opacity" values="1;0.35;1" dur="2.2s" repeatCount="indefinite" />
        </circle>
        <g>
          <circle cx="-13" cy="-112" r="2.4" fill="url(#hsGreen)">
            <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx="-13" cy="-101" r="2.2" fill="#f2c57c" />
          <circle cx="-13" cy="-90" r="2.2" fill="#7fd7df" />
          <rect x="0" y="-114" width="14" height="3" rx="1.5" fill="#9fd6e0" opacity="0.55" />
          <rect x="0" y="-104" width="18" height="3" rx="1.5" fill="#9fd6e0" opacity="0.4" />
          <rect x="0" y="-94" width="10" height="3" rx="1.5" fill="#9fd6e0" opacity="0.35" />
        </g>
        <rect x="-18" y="-78" width="36" height="54" rx="2.5" fill="url(#hsVentDots)" opacity="0.7" />
        <rect x="-21" y="-14" width="42" height="4" rx="2" fill="url(#hsGold)">
          <animate attributeName="opacity" values="0.75;1;0.75" dur="3.4s" repeatCount="indefinite" />
        </rect>
        <path d="M-28 -164 H28" stroke="#fff3d2" strokeWidth="1.4" opacity="0.75" />
      </g>

      {/* ---------- Modular rack UPS cabinet (left rear) ---------- */}
      <g transform="translate(164 746) scale(0.95)">
        <ellipse cx="6" cy="2" rx="76" ry="15" fill="#000" opacity="0.52" filter="url(#hsShadow)" />
        <polygon points="66,-302 98,-313 98,-11 66,0" fill="url(#hsSide)" />
        <polygon points="-66,-302 -34,-313 98,-313 66,-302" fill="url(#hsTop)" />
        <rect x="-66" y="-302" width="132" height="302" rx="7" fill="url(#hsGraphite)" stroke="#98abb3" strokeWidth="1.2" />
        <rect x="-58" y="-294" width="116" height="286" rx="4" fill="none" stroke="#3a515e" strokeWidth="1.4" opacity="0.75" />
        <path d="M-66 -302 H66" stroke="#fff3d2" strokeWidth="1.6" opacity="0.7" />

        {/* Header emblem */}
        <g transform="translate(0 -278)" fill="none" stroke="url(#hsGold)" strokeWidth="2" strokeLinecap="round">
          <circle cx="0" cy="0" r="8" />
          <path d="M0 -11 V-1" />
          <path d="M-32 0 H-18" opacity="0.45" />
          <path d="M18 0 H32" opacity="0.45" />
        </g>

        {/* Rack modules */}
        {[0, 1, 2, 3].map((index) => {
          const y = -258 + index * 58
          return (
            <g key={index}>
              <rect x="-56" y={y} width="112" height="50" rx="3.5" fill="#10222f" stroke="#3d5563" strokeWidth="1" />
              <rect x="-56" y={y} width="112" height="3" rx="1.5" fill="url(#hsGold)" opacity={index === 0 ? 0.85 : 0.35} />
              {index === 0 ? (
                <>
                  <rect x="-46" y={y + 12} width="56" height="24" rx="3" fill="url(#hsGlass)" stroke="#4e8aa2" strokeWidth="1" />
                  <path
                    d={`M-42 ${y + 25} C-38 ${y + 16} -34 ${y + 16} -30 ${y + 25} S-22 ${y + 34} -18 ${y + 25} S-10 ${y + 16} -6 ${y + 25} S0 ${y + 34} 4 ${y + 25}`}
                    fill="none"
                    stroke="url(#hsTeal)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    filter="url(#hsGlow)"
                  >
                    <animate attributeName="opacity" values="1;0.55;1" dur="2.6s" repeatCount="indefinite" />
                  </path>
                  <rect x="20" y={y + 18} width="26" height="4" rx="2" fill="url(#hsGreen)" filter="url(#hsGlow)" />
                  <rect x="20" y={y + 27} width="18" height="3" rx="1.5" fill="#9fd6e0" opacity="0.55" />
                  <circle cx="48" cy={y + 27} r="2.4" fill="url(#hsGreen)">
                    <animate attributeName="opacity" values="1;0.3;1" dur="1.8s" repeatCount="indefinite" />
                  </circle>
                </>
              ) : (
                <>
                  <circle cx="-43" cy={y + 16} r="2.8" fill={index % 2 === 0 ? 'url(#hsGreen)' : '#f2c57c'}>
                    {index % 2 === 0 ? (
                      <animate attributeName="opacity" values="1;0.35;1" dur="2.4s" repeatCount="indefinite" />
                    ) : null}
                  </circle>
                  <circle cx="-33" cy={y + 16} r="2.2" fill="#7fd7df" opacity="0.8" />
                  <rect x="-42" y={y + 27} width="48" height="3" rx="1.5" fill="#9fd6e0" opacity="0.45" />
                  <rect x="-42" y={y + 35} width="34" height="3" rx="1.5" fill="#9fd6e0" opacity="0.3" />
                  <rect x="14" y={y + 11} width="32" height="28" rx="2" fill="url(#hsVents)" opacity="0.75" />
                </>
              )}
            </g>
          )
        })}

        <rect x="-56" y="-24" width="112" height="4" rx="2" fill="url(#hsGold)">
          <animate attributeName="opacity" values="0.75;1;0.75" dur="3.2s" repeatCount="indefinite" />
        </rect>
        <rect x="-56" y="-2" width="14" height="7" rx="2" fill="#1a2d38" />
        <rect x="42" y="-2" width="14" height="7" rx="2" fill="#1a2d38" />

        {/* Side vents */}
        <g stroke="#0b1a24" strokeWidth="2.4" opacity="0.55" strokeLinecap="round">
          <path d="M78 -258 L88 -262" />
          <path d="M78 -240 L88 -244" />
          <path d="M78 -222 L88 -226" />
          <path d="M78 -204 L88 -208" />
        </g>
        <path d="M71 -288 V-34" stroke="#7ef7f0" strokeWidth="1.2" opacity="0.2" />
      </g>

      {/* ---------- Flagship online UPS tower (center hero) ---------- */}
      <g transform="translate(385 758) scale(1.08)">
        <ellipse cx="6" cy="6" rx="112" ry="19" fill="#000" opacity="0.55" filter="url(#hsShadow)" />
        <polygon points="85,-406 129,-422 129,-20 85,0" fill="url(#hsSide)" />
        <polygon points="-85,-406 -41,-422 129,-422 85,-406" fill="url(#hsTop)" />
        <rect x="-85" y="-406" width="170" height="406" rx="9" fill="url(#hsGraphite)" stroke="#c6d5db" strokeWidth="1.4" />
        <rect x="-73" y="-394" width="146" height="382" rx="5" fill="none" stroke="#405866" strokeWidth="1.6" opacity="0.85" />
        <path d="M-85 -406 H85" stroke="#fff3d2" strokeWidth="2" opacity="0.8" />

        {/* Side details */}
        <g stroke="#0b1a24" strokeWidth="2.6" opacity="0.5" strokeLinecap="round">
          <path d="M97 -344 L118 -354" />
          <path d="M97 -324 L118 -334" />
          <path d="M97 -304 L118 -314" />
          <path d="M97 -284 L118 -294" />
          <path d="M97 -264 L118 -274" />
        </g>
        <path d="M91 -390 V-28" stroke="#7ef7f0" strokeWidth="1.3" opacity="0.22" />
        <path d="M122 -412 V-30" stroke="#f0cc86" strokeWidth="1" opacity="0.25" />

        {/* Header emblem and accent lines */}
        <g transform="translate(0 -369)" fill="none" stroke="url(#hsGold)" strokeWidth="2.2" strokeLinecap="round">
          <circle cx="0" cy="0" r="10" />
          <path d="M0 -14 V-1" />
          <path d="M-48 0 H-24" opacity="0.45" />
          <path d="M24 0 H48" opacity="0.45" />
        </g>
        <path d="M-70 -350 H70" stroke="#e3b968" strokeWidth="1" opacity="0.45" />

        {/* OLED display */}
        <rect x="-61" y="-342" width="122" height="74" rx="7" fill="url(#hsGlass)" stroke="#4e8aa2" strokeWidth="1.4" />
        <rect x="-59" y="-340" width="118" height="22" rx="5" fill="url(#hsGlassShine)" />
        <rect x="-59" y="-341" width="118" height="2.2" rx="1.1" fill="#b8fbfa" opacity="0.45">
          <animate attributeName="y" values="-341;-270;-341" dur="3.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.45;0.08;0.45" dur="3.4s" repeatCount="indefinite" />
        </rect>
        <path
          d="M-53 -308 C-47 -328 -41 -328 -35 -308 S-23 -288 -17 -308 S-5 -328 1 -308 S13 -288 19 -308 S31 -328 37 -308 S48 -292 53 -302"
          fill="none"
          stroke="url(#hsTeal)"
          strokeWidth="2.3"
          strokeLinecap="round"
          filter="url(#hsGlow)"
        >
          <animate attributeName="opacity" values="1;0.65;1" dur="2.8s" repeatCount="indefinite" />
        </path>
        <path
          d="M-53 -298 C-45 -310 -39 -310 -31 -298 S-17 -286 -9 -298 S5 -310 13 -298 S27 -286 35 -298 S47 -308 53 -302"
          fill="none"
          stroke="#9fd6e0"
          strokeWidth="1"
          opacity="0.4"
        />
        <circle cx="-50" cy="-332" r="3" fill="url(#hsGreen)" filter="url(#hsGlow)">
          <animate attributeName="r" values="3;4;3" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="-39" cy="-332" r="2.2" fill="#f2c57c">
          <animate attributeName="opacity" values="1;0.3;1" dur="3.4s" repeatCount="indefinite" />
        </circle>
        <g>
          <rect x="24" y="-289" width="6" height="9" rx="1.5" fill="url(#hsGreen)" />
          <rect x="32" y="-289" width="6" height="9" rx="1.5" fill="url(#hsGreen)" />
          <rect x="40" y="-289" width="6" height="9" rx="1.5" fill="url(#hsGreen)" opacity="0.85" />
          <rect x="48" y="-289" width="6" height="9" rx="1.5" fill="#f2c57c" opacity="0.65" />
          <rect x="56" y="-289" width="3" height="9" rx="1.5" fill="#9fd6e0" opacity="0.35" />
        </g>

        {/* Status LED row */}
        <g>
          <circle cx="-56" cy="-244" r="3.2" fill="url(#hsGreen)" filter="url(#hsGlow)">
            <animate attributeName="r" values="3.2;4.2;3.2" dur="1.9s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;0.45;1" dur="1.9s" repeatCount="indefinite" />
          </circle>
          <circle cx="-38" cy="-244" r="2.6" fill="#f2c57c">
            <animate attributeName="opacity" values="1;0.3;1" dur="3.1s" repeatCount="indefinite" />
          </circle>
          <circle cx="-20" cy="-244" r="2.6" fill="#7fd7df" opacity="0.85" />
          <rect x="-2" y="-248" width="22" height="8" rx="4" fill="#132b38" stroke="#4e8aa2" strokeWidth="1" opacity="0.85" />
          <rect x="26" y="-248" width="22" height="8" rx="4" fill="#132b38" stroke="#4e8aa2" strokeWidth="1" opacity="0.85" />
          <rect x="-2" y="-246" width="10" height="4" rx="2" fill="url(#hsTeal)" opacity="0.7" />
          <circle cx="58" cy="-244" r="3" fill="#f2c57c" opacity="0.7" />
        </g>

        {/* Ventilation panels */}
        <rect x="-61" y="-224" width="122" height="100" rx="4" fill="url(#hsVents)" opacity="0.75" />
        <path d="M-66 -116 H66" stroke="#e3b968" strokeWidth="1" opacity="0.32" />
        <rect x="-61" y="-106" width="122" height="76" rx="4" fill="url(#hsVents)" opacity="0.5" />

        {/* Power button + gold strip */}
        <circle cx="45" cy="-44" r="10" fill="#0b1c28" stroke="url(#hsGold)" strokeWidth="1.8" />
        <circle cx="45" cy="-44" r="4" fill="url(#hsGoldSoft)">
          <animate attributeName="opacity" values="0.7;1;0.7" dur="3s" repeatCount="indefinite" />
        </circle>
        <rect x="-68" y="-22" width="136" height="5" rx="2.5" fill="url(#hsGold)">
          <animate attributeName="opacity" values="0.8;1;0.8" dur="3.2s" repeatCount="indefinite" />
        </rect>
        <rect x="-72" y="-2" width="16" height="7" rx="2" fill="#182b36" />
        <rect x="56" y="-2" width="16" height="7" rx="2" fill="#182b36" />
      </g>

      {/* Holographic scan rings around the flagship */}
      <g fill="none" transform="rotate(-8 385 566)">
        <ellipse cx="385" cy="566" rx="146" ry="44" stroke="url(#hsGold)" strokeWidth="1.2" opacity="0.42" strokeDasharray="4 9">
          <animate attributeName="stroke-dashoffset" from="0" to="-26" dur="3s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="385" cy="566" rx="162" ry="49" stroke="#6fd7df" strokeWidth="1" opacity="0.3" strokeDasharray="2 12">
          <animate attributeName="stroke-dashoffset" from="0" to="28" dur="3.8s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="385" cy="566" rx="178" ry="54" stroke="url(#hsGold)" strokeWidth="0.9" opacity="0.28" strokeDasharray="1 14">
          <animate attributeName="stroke-dashoffset" from="0" to="-22" dur="4.6s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="385" cy="566" rx="192" ry="58" stroke="#ffe6b0" strokeWidth="0.8" opacity="0.22" strokeDasharray="5 11">
          <animate attributeName="stroke-dashoffset" from="0" to="30" dur="5.2s" repeatCount="indefinite" />
        </ellipse>
      </g>

      {/* ---------- Compact tower UPS (right foreground) ---------- */}
      <g transform="translate(558 758) scale(0.96)">
        <ellipse cx="6" cy="3" rx="78" ry="14" fill="#000" opacity="0.52" filter="url(#hsShadow)" />
        <polygon points="56,-222 90,-234 90,-12 56,0" fill="url(#hsSide)" />
        <polygon points="-56,-222 -22,-234 90,-234 56,-222" fill="url(#hsTop)" />
        <rect x="-56" y="-222" width="112" height="222" rx="6" fill="url(#hsSteel)" stroke="#e7f0f2" strokeWidth="1.2" />
        <rect x="-48" y="-214" width="96" height="206" rx="4" fill="none" stroke="#4a6170" strokeWidth="1.3" opacity="0.75" />
        <path d="M-56 -222 H56" stroke="#fff8e6" strokeWidth="1.6" opacity="0.8" />

        {/* Screen */}
        <rect x="-38" y="-202" width="76" height="46" rx="4" fill="url(#hsGlass)" stroke="#4e8aa2" strokeWidth="1.1" />
        <path
          d="M-32 -180 C-27 -194 -22 -194 -17 -180 S-7 -166 -2 -180 S8 -194 13 -180 S25 -166 32 -178"
          fill="none"
          stroke="url(#hsTeal)"
          strokeWidth="1.8"
          strokeLinecap="round"
          filter="url(#hsGlow)"
        >
          <animate attributeName="opacity" values="1;0.55;1" dur="2.4s" repeatCount="indefinite" />
        </path>
        <circle cx="27" cy="-193" r="2.6" fill="url(#hsGreen)" filter="url(#hsGlow)">
          <animate attributeName="r" values="2.6;3.4;2.6" dur="1.8s" repeatCount="indefinite" />
        </circle>
        <g>
          <rect x="-31" y="-165" width="8" height="4" rx="1.5" fill="url(#hsGreen)" />
          <rect x="-21" y="-165" width="8" height="4" rx="1.5" fill="url(#hsGreen)" opacity="0.8" />
          <rect x="-11" y="-165" width="8" height="4" rx="1.5" fill="#f2c57c" opacity="0.7" />
        </g>

        {/* Emblem */}
        <g transform="translate(0 -141)" fill="none" stroke="url(#hsGold)" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="0" cy="0" r="7" />
          <path d="M0 -10 V-1" />
        </g>
        <circle cx="-37" cy="-122" r="2.5" fill="url(#hsGreen)">
          <animate attributeName="opacity" values="1;0.35;1" dur="2.3s" repeatCount="indefinite" />
        </circle>
        <circle cx="-27" cy="-122" r="2.2" fill="#f2c57c" opacity="0.85" />
        <rect x="-36" y="-112" width="72" height="56" rx="3" fill="url(#hsVentDots)" opacity="0.7" />
        <rect x="-36" y="-48" width="72" height="20" rx="2" fill="url(#hsVents)" opacity="0.55" />
        <circle cx="30" cy="-38" r="5" fill="url(#hsGoldSoft)">
          <animate attributeName="opacity" values="0.7;1;0.7" dur="3.2s" repeatCount="indefinite" />
        </circle>
        <rect x="-44" y="-18" width="88" height="4" rx="2" fill="url(#hsGold)">
          <animate attributeName="opacity" values="0.75;1;0.75" dur="3.4s" repeatCount="indefinite" />
        </rect>
        <rect x="-46" y="-1" width="12" height="6" rx="2" fill="#22343f" />
        <rect x="34" y="-1" width="12" height="6" rx="2" fill="#22343f" />
      </g>

      {/* ---------- Small desktop UPS (far right foreground) ---------- */}
      <g transform="translate(688 758)">
        <ellipse cx="4" cy="2" rx="52" ry="10" fill="#000" opacity="0.5" filter="url(#hsShadow)" />
        <polygon points="38,-132 62,-140 62,-8 38,0" fill="url(#hsSide)" />
        <polygon points="-38,-132 -14,-140 62,-140 38,-132" fill="url(#hsTop)" />
        <rect x="-38" y="-132" width="76" height="132" rx="5" fill="url(#hsGraphite)" stroke="#b8c8ce" strokeWidth="1.1" />
        <rect x="-32" y="-126" width="64" height="120" rx="3" fill="none" stroke="#3d5563" strokeWidth="1.1" opacity="0.75" />
        <path d="M-38 -132 H38" stroke="#fff3d2" strokeWidth="1.3" opacity="0.75" />
        <rect x="-27" y="-117" width="54" height="26" rx="3" fill="url(#hsGlass)" stroke="#4e8aa2" strokeWidth="1" />
        <path
          d="M-22 -102 C-18 -112 -14 -112 -10 -102 S-2 -92 2 -102 S10 -112 14 -102 S20 -94 23 -99"
          fill="none"
          stroke="url(#hsTeal)"
          strokeWidth="1.5"
          strokeLinecap="round"
          filter="url(#hsGlow)"
        />
        <circle cx="17" cy="-112" r="2" fill="url(#hsGreen)">
          <animate attributeName="opacity" values="1;0.35;1" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="-24" cy="-78" r="2.4" fill="url(#hsGreen)">
          <animate attributeName="opacity" values="1;0.4;1" dur="1.7s" repeatCount="indefinite" />
        </circle>
        <circle cx="-15" cy="-78" r="2" fill="#f2c57c" />
        <circle cx="-7" cy="-78" r="2" fill="#7fd7df" opacity="0.8" />
        <rect x="-27" y="-68" width="54" height="42" rx="2.5" fill="url(#hsVentDots)" opacity="0.7" />
        <rect x="-30" y="-16" width="60" height="4" rx="2" fill="url(#hsGold)">
          <animate attributeName="opacity" values="0.75;1;0.75" dur="3s" repeatCount="indefinite" />
        </rect>
        <rect x="-32" y="-1" width="10" height="5" rx="1.5" fill="#1c2e39" />
        <rect x="22" y="-1" width="10" height="5" rx="1.5" fill="#1c2e39" />
      </g>

      {/* Floating glass feature badges */}
      <g opacity="0.92">
        <circle cx="150" cy="356" r="23" fill="#071d2f" stroke="url(#hsGold)" strokeWidth="1.3" />
        <circle cx="150" cy="356" r="29" fill="none" stroke="#6fd7df" strokeWidth="1" opacity="0.3" strokeDasharray="3 7">
          <animateTransform attributeName="transform" type="rotate" from="0 150 356" to="360 150 356" dur="16s" repeatCount="indefinite" />
        </circle>
        <circle cx="150" cy="356" r="36" fill="none" stroke="url(#hsGold)" strokeWidth="0.8" opacity="0.24" strokeDasharray="1 6">
          <animateTransform attributeName="transform" type="rotate" from="360 150 356" to="0 150 356" dur="22s" repeatCount="indefinite" />
        </circle>
        <path d="M153 344 L144 358 H151 L147 368 L158 353 H151 Z" fill="url(#hsGoldSoft)" filter="url(#hsGlow)" />

        <circle cx="616" cy="392" r="21" fill="#071d2f" stroke="#6fd7df" strokeWidth="1.3" opacity="0.95" />
        <circle cx="616" cy="392" r="27" fill="none" stroke="url(#hsGold)" strokeWidth="1" opacity="0.35" strokeDasharray="2 8">
          <animateTransform attributeName="transform" type="rotate" from="360 616 392" to="0 616 392" dur="19s" repeatCount="indefinite" />
        </circle>
        <circle cx="616" cy="392" r="34" fill="none" stroke="#6fd7df" strokeWidth="0.8" opacity="0.24" strokeDasharray="1 7">
          <animateTransform attributeName="transform" type="rotate" from="0 616 392" to="360 616 392" dur="25s" repeatCount="indefinite" />
        </circle>
        <path
          d="M605 397 C609 389 612 389 616 397 S623 405 627 397"
          fill="none"
          stroke="url(#hsTeal)"
          strokeWidth="1.8"
          strokeLinecap="round"
          filter="url(#hsGlow)"
        />
        <path d="M607 386 H625" stroke="#f0cc86" strokeWidth="1.2" opacity="0.55" />
        <path d="M610 407 H622" stroke="#f0cc86" strokeWidth="1.2" opacity="0.35" />
      </g>

      {/* Floor reflections under the units */}
      <g opacity="0.35" filter="url(#hsBlur)">
        <ellipse cx="100" cy="764" rx="56" ry="12" fill="#6fd7df" />
        <ellipse cx="196" cy="760" rx="108" ry="15" fill="#e3b968" />
        <ellipse cx="415" cy="768" rx="132" ry="18" fill="#6fd7df" />
        <ellipse cx="588" cy="766" rx="88" ry="14" fill="#e3b968" />
        <ellipse cx="712" cy="764" rx="56" ry="10" fill="#6fd7df" />
      </g>

      {/* Warm rim light and particles */}
      <g fill="#ffe3a8" filter="url(#hsGlow)">
        <circle cx="248" cy="410" r="2.4" opacity="0.8" />
        <circle cx="840" cy="380" r="2" opacity="0.6" />
        <circle cx="590" cy="300" r="2.2" opacity="0.65" />
        <circle cx="940" cy="520" r="1.8" opacity="0.45" />
        <circle cx="430" cy="520" r="1.6" opacity="0.5" />
        <circle cx="690" cy="520" r="1.8" opacity="0.5" />
      </g>
      <g fill="#7fd7df" filter="url(#hsGlow)">
        <circle cx="210" cy="716" r="2" opacity="0.5" />
        <circle cx="610" cy="724" r="1.7" opacity="0.45" />
        <circle cx="1010" cy="610" r="1.5" opacity="0.4" />
        <circle cx="302" cy="320" r="1.6" opacity="0.5" />
      </g>
      <rect width="1600" height="900" fill="url(#hsVignette)" pointerEvents="none" />
    </svg>
  )
}
