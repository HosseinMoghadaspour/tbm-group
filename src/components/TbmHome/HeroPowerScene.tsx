/**
 * Full-bleed cinematic hero scene: a golden digital globe over a dusk skyline,
 * with TBM UPS cabinets, solar panels and generators on a glowing platform.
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
      aria-label="Golden digital globe above a city skyline with TBM UPS systems, solar panels and generators"
    >
      <defs>
        <linearGradient id="hsSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#04101d" />
          <stop offset="0.42" stopColor="#08243a" />
          <stop offset="0.72" stopColor="#123b50" />
          <stop offset="1" stopColor="#071826" />
        </linearGradient>
        <radialGradient id="hsSunset" cx="0.42" cy="0.62" r="0.55">
          <stop offset="0" stopColor="#e3a35b" stopOpacity="0.5" />
          <stop offset="0.45" stopColor="#b66f34" stopOpacity="0.18" />
          <stop offset="1" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hsWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d2a3e" />
          <stop offset="1" stopColor="#04121f" />
        </linearGradient>
        <radialGradient id="hsGlobe" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#1c4a63" />
          <stop offset="0.55" stopColor="#0a273c" />
          <stop offset="1" stopColor="#04121f" />
        </radialGradient>
        <radialGradient id="hsGlobeGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.55" stopColor="#e8b968" stopOpacity="0.32" />
          <stop offset="1" stopColor="#e8b968" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hsGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0c7" />
          <stop offset="0.45" stopColor="#e3b968" />
          <stop offset="1" stopColor="#9d6f31" />
        </linearGradient>
        <linearGradient id="hsSteel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c8d2d6" />
          <stop offset="0.45" stopColor="#8fa3ad" />
          <stop offset="1" stopColor="#5d737f" />
        </linearGradient>
        <linearGradient id="hsSteelDark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6f8793" />
          <stop offset="0.5" stopColor="#455d6a" />
          <stop offset="1" stopColor="#2b414d" />
        </linearGradient>
        <linearGradient id="hsSide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#334d5b" />
          <stop offset="1" stopColor="#142a37" />
        </linearGradient>
        <linearGradient id="hsTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dce6e9" />
          <stop offset="1" stopColor="#7e949f" />
        </linearGradient>
        <linearGradient id="hsGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0a3556" />
          <stop offset="1" stopColor="#041522" />
        </linearGradient>
        <linearGradient id="hsTeal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b8fbfa" />
          <stop offset="1" stopColor="#31b6c8" />
        </linearGradient>
        <linearGradient id="hsGreen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b9f7d0" />
          <stop offset="1" stopColor="#36c57d" />
        </linearGradient>
        <linearGradient id="hsSolar" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1b6ea8" />
          <stop offset="0.5" stopColor="#0c3e6b" />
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
          <stop offset="0" stopColor="#17455e" />
          <stop offset="1" stopColor="#061724" />
        </linearGradient>
        <pattern id="hsDots" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="2.2" cy="2.2" r="1.5" fill="#f5d48b" />
        </pattern>
        <pattern id="hsVents" width="9" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 4.5h9" stroke="#22343d" strokeWidth="2.2" opacity="0.55" />
        </pattern>
        <clipPath id="hsGlobeClip">
          <circle cx="560" cy="330" r="190" />
        </clipPath>
        <filter id="hsShadow" x="-40%" y="-80%" width="180%" height="260%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <filter id="hsGlow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="hsBlur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <linearGradient id="hsCircuit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe3a8" />
          <stop offset="0.45" stopColor="#c99d55" />
          <stop offset="1" stopColor="#35c6d6" />
        </linearGradient>
        <linearGradient id="hsEnergy" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6ff5f1" stopOpacity="0" />
          <stop offset="0.35" stopColor="#7ef7f0" stopOpacity="0.9" />
          <stop offset="0.7" stopColor="#f5d48b" stopOpacity="0.9" />
          <stop offset="1" stopColor="#f5d48b" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="hsUpsAura" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#6ff5f1" stopOpacity="0.3" />
          <stop offset="0.55" stopColor="#c99d55" stopOpacity="0.12" />
          <stop offset="1" stopColor="#061729" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hsBeam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#7ef7f0" stopOpacity="0.34" />
          <stop offset="1" stopColor="#7ef7f0" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Sky and sunset */}
      <rect width="1600" height="900" fill="url(#hsSky)" />
      <ellipse cx="650" cy="560" rx="760" ry="330" fill="url(#hsSunset)" />
      <ellipse cx="560" cy="330" rx="420" ry="420" fill="url(#hsGlobeGlow)" filter="url(#hsBlur)" />

      {/* Far skyline */}
      <path
        d="M0 560 V470 h38 v-34 h26 v52 h22 v-70 h34 v48 h20 v-96 h30 v72 h18 v-40 h42 v58 h24 v-78 h36 v62 h22 v-44 h30 v44 h26 v-86 h34 v58 h20 v-36 h40 v70 h26 v-52 h34 v52 h22 v-64 h30 v40 h20 v-88 h36 v74 h24 v-46 h34 v46 h22 v-62 h38 v54 h20 v-80 h32 v68 h26 v-40 h40 v54 h22 v-72 h34 v58 h20 v-44 h30 v44 h26 v-78 h34 v58 h20 v-36 h40 v70 h26 v-52 h34 v52 h22 v-64 h30 v40 h20 v-88 h36 v74 h24 v-46 h34 v46 h22 v-62 h38 v54 h20 v-80 h32 v68 h26 v-40 h40 v54 h22 v-72 h34 v58 h20 v-44 h30 v44 h26 v-78 h34 v58 h20 v-36 h40 v70 h26 v-52 h34 v52 h22 v-64 h30 v40 h20 v-88 h36 v74 h24 v-46 h34 v46 h22 v-62 h38 v54 h20 v-80 h32 v68 h26 v-40 h40 v54 h22 v-72 h34 v58 h20 v-44 h30 v44 h26 v-78 h34 v58 h20 v-36 h40 v70 h26 v-52 h34 v52 h22 v-64 h30 v40 h20 v-88 h36 v74 h24 v-46 h34 v46 h22 v-62 h38 v54 h20 v-80 h32 v68 h26 v-40 h40 v54 V560 Z"
        fill="#081b2c"
        opacity="0.9"
      />
      <path
        d="M0 580 V510 h54 v-26 h40 v44 h28 v-58 h46 v38 h24 v-30 h50 v44 h32 v-52 h44 v36 h26 v-24 h54 v42 h34 v-50 h48 v34 h28 v-28 h44 v40 h30 v-46 h52 v34 h26 v-24 h44 v42 h32 v-50 h46 v36 h28 v-26 h50 v40 h34 v-48 h48 v34 h26 v-22 h44 v38 h30 v-46 h52 v34 h26 v-24 h44 v42 h32 v-50 h46 v36 h28 v-26 h50 v40 h34 v-48 h48 v34 h26 v-22 h44 v38 h30 v-46 h52 v34 h26 v-24 h44 v42 h32 v-50 h46 v36 h28 v-26 h50 v40 h34 v-48 h48 v34 h26 v-22 h44 v38 h30 v-46 h52 v34 h26 v-24 h44 v42 h32 v-50 h46 v36 h28 v-26 h50 v40 V580 Z"
        fill="#061724"
      />

      {/* Lit windows */}
      <g fill="#f2c57c" opacity="0.55">
        <rect x="62" y="486" width="5" height="7" />
        <rect x="74" y="486" width="5" height="7" />
        <rect x="62" y="500" width="5" height="7" />
        <rect x="148" y="470" width="5" height="7" />
        <rect x="160" y="470" width="5" height="7" />
        <rect x="148" y="484" width="5" height="7" />
        <rect x="232" y="452" width="5" height="7" />
        <rect x="244" y="452" width="5" height="7" />
        <rect x="232" y="466" width="5" height="7" />
        <rect x="318" y="488" width="5" height="7" />
        <rect x="330" y="488" width="5" height="7" />
        <rect x="318" y="502" width="5" height="7" />
        <rect x="1118" y="474" width="5" height="7" />
        <rect x="1130" y="474" width="5" height="7" />
        <rect x="1118" y="488" width="5" height="7" />
        <rect x="1204" y="456" width="5" height="7" />
        <rect x="1216" y="456" width="5" height="7" />
        <rect x="1204" y="470" width="5" height="7" />
        <rect x="1288" y="490" width="5" height="7" />
        <rect x="1300" y="490" width="5" height="7" />
        <rect x="1288" y="504" width="5" height="7" />
        <rect x="1374" y="462" width="5" height="7" />
        <rect x="1386" y="462" width="5" height="7" />
        <rect x="1374" y="476" width="5" height="7" />
        <rect x="1460" y="486" width="5" height="7" />
        <rect x="1472" y="486" width="5" height="7" />
      </g>
      <g fill="#7fd7df" opacity="0.32">
        <rect x="94" y="520" width="4" height="6" />
        <rect x="106" y="520" width="4" height="6" />
        <rect x="188" y="504" width="4" height="6" />
        <rect x="200" y="504" width="4" height="6" />
        <rect x="1150" y="512" width="4" height="6" />
        <rect x="1162" y="512" width="4" height="6" />
        <rect x="1340" y="500" width="4" height="6" />
        <rect x="1352" y="500" width="4" height="6" />
      </g>

      {/* Water and reflections */}
      <rect y="560" width="1600" height="200" fill="url(#hsWater)" />
      <g stroke="#e2b36c" strokeWidth="2" opacity="0.16">
        <path d="M0 604 H1600" />
        <path d="M0 632 H1600" opacity="0.7" />
        <path d="M0 666 H1600" opacity="0.5" />
        <path d="M0 704 H1600" opacity="0.35" />
      </g>
      <g stroke="#6fcbd4" strokeWidth="1" opacity="0.12">
        <path d="M120 620 H760" />
        <path d="M220 650 H900" />
        <path d="M60 688 H680" />
      </g>

      {/* Golden digital globe */}
      <g>
        <circle cx="560" cy="330" r="190" fill="url(#hsGlobe)" stroke="url(#hsGold)" strokeWidth="2.5">
          <animate attributeName="opacity" values="1;0.92;1" dur="4s" repeatCount="indefinite" />
        </circle>
        <g clipPath="url(#hsGlobeClip)">
          <rect x="370" y="140" width="380" height="380" fill="#071d2c" opacity="0.5" />
          <g fill="url(#hsDots)">
            <path d="M356 246 C388 226 424 248 420 288 C440 312 432 354 412 388 C396 416 382 448 362 448 C340 446 344 410 334 382 C316 348 326 292 356 246 Z" />
            <path d="M474 214 C516 198 560 224 556 264 C574 296 566 344 548 382 C534 414 512 438 498 418 C480 392 490 356 478 326 C462 296 452 244 474 214 Z" />
            <path d="M586 226 C636 202 704 226 726 270 C746 312 714 350 684 372 C658 392 626 380 606 352 C584 322 558 286 586 226 Z" />
            <path d="M636 414 C664 400 696 416 692 444 C686 472 660 486 638 472 C616 458 616 428 636 414 Z" />
          </g>
          <g fill="none" stroke="#e9bd70" strokeWidth="1" opacity="0.3" strokeDasharray="8 4">
            <animate attributeName="stroke-dashoffset" from="0" to="12" dur="3s" repeatCount="indefinite" />
            <ellipse cx="560" cy="330" rx="190" ry="60" />
            <ellipse cx="560" cy="330" rx="190" ry="110" />
            <ellipse cx="560" cy="330" rx="190" ry="155" />
            <ellipse cx="560" cy="330" rx="60" ry="190" />
            <ellipse cx="560" cy="330" rx="115" ry="190" />
            <ellipse cx="560" cy="330" rx="160" ry="190" />
          </g>
          <circle cx="560" cy="330" r="190" fill="none" stroke="#ffe3a8" strokeWidth="1" opacity="0.5" />
        </g>
        <circle cx="560" cy="330" r="196" fill="none" stroke="#e3b968" strokeWidth="1" opacity="0.35" />
        <circle cx="470" cy="250" r="60" fill="#ffe7b0" opacity="0.12" filter="url(#hsBlur)" />
      </g>

      {/* Orbital rings (Animated) */}
      <g fill="none">
        <ellipse cx="560" cy="330" rx="320" ry="92" stroke="url(#hsGold)" strokeWidth="2" opacity="0.65" transform="rotate(-18 560 330)" filter="url(#hsGlow)">
          <animateTransform attributeName="transform" type="rotate" from="-18 560 330" to="342 560 330" dur="20s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="560" cy="330" rx="280" ry="70" stroke="#ffe6b0" strokeWidth="1" opacity="0.5" transform="rotate(16 560 330)">
          <animateTransform attributeName="transform" type="rotate" from="16 560 330" to="376 560 330" dur="15s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="560" cy="330" rx="360" ry="120" stroke="#6fd7df" strokeWidth="1" opacity="0.25" transform="rotate(8 560 330)">
          <animateTransform attributeName="transform" type="rotate" from="8 560 330" to="368 560 330" dur="25s" repeatCount="indefinite" />
        </ellipse>
      </g>

      {/* Circuit field: concentric dashed traces and glowing nodes rotate
          independently so the hero feels alive without distracting from the
          products. */}
      <g fill="none" stroke="url(#hsCircuit)" opacity="0.8">
        <g>
          <circle cx="560" cy="330" r="244" strokeWidth="1.5" strokeDasharray="3 15" />
          <circle cx="560" cy="330" r="282" strokeWidth="1" strokeDasharray="1 24" opacity="0.6" />
          <g strokeWidth="1.2" opacity="0.5">
            <path d="M560 48 V86" />
            <path d="M560 574 V612" />
            <path d="M278 330 H316" />
            <path d="M804 330 H842" />
            <path d="M362 132 L388 158" />
            <path d="M732 502 L758 528" />
            <path d="M758 132 L732 158" />
            <path d="M388 502 L362 528" />
          </g>
          <g fill="#ffe3a8" stroke="none" filter="url(#hsGlow)">
            <circle cx="560" cy="86" r="3" opacity="0.95" />
            <circle cx="804" cy="330" r="2.4" opacity="0.7" />
          </g>
          <animateTransform attributeName="transform" type="rotate" from="0 560 330" to="360 560 330" dur="46s" repeatCount="indefinite" />
        </g>
        <g stroke="#6fd7df" opacity="0.55" strokeDasharray="2 18">
          <ellipse cx="560" cy="330" rx="342" ry="126" transform="rotate(24 560 330)" strokeWidth="1.1" />
          <ellipse cx="560" cy="330" rx="308" ry="104" transform="rotate(-26 560 330)" strokeWidth="1" opacity="0.7" />
          <g fill="#7ef7f0" stroke="none" filter="url(#hsGlow)">
            <circle cx="560" cy="204" r="2.4" opacity="0.8" />
            <circle cx="560" cy="456" r="2" opacity="0.6" />
          </g>
          <animateTransform attributeName="transform" type="rotate" from="360 560 330" to="0 560 330" dur="34s" repeatCount="indefinite" />
        </g>
      </g>
      <g fill="#ffe3a8" filter="url(#hsGlow)">
        <circle cx="560" cy="48" r="3.2">
          <animate attributeName="opacity" values="1;0.25;1" dur="2.8s" repeatCount="indefinite" />
        </circle>
        <circle cx="842" cy="330" r="2.6">
          <animate attributeName="opacity" values="0.8;0.2;0.8" dur="3.6s" repeatCount="indefinite" />
        </circle>
        <circle cx="560" cy="612" r="2.8">
          <animate attributeName="opacity" values="0.9;0.2;0.9" dur="3.1s" repeatCount="indefinite" />
        </circle>
        <circle cx="278" cy="330" r="2.4">
          <animate attributeName="opacity" values="0.7;0.2;0.7" dur="4s" repeatCount="indefinite" />
        </circle>
      </g>

      {/* Animated Satellites on Orbits (scale stays on the parent so the
          satellite follows the tilted ellipse instead of a flat circle) */}
      <g transform="rotate(-18 560 330)">
        <g transform="scale(1, 0.2875)">
          <g>
            <circle cx="880" cy="330" r="4" fill="#ffe6b0" filter="url(#hsGlow)" />
            <circle cx="240" cy="330" r="2.5" fill="#ffe6b0" opacity="0.7" />
            <animateTransform attributeName="transform" type="rotate" from="0 560 330" to="360 560 330" dur="20s" repeatCount="indefinite" />
          </g>
        </g>
      </g>
      <g transform="rotate(16 560 330)">
        <g transform="scale(1, 0.25)">
          <g>
            <circle cx="840" cy="330" r="3" fill="#6fd7df" filter="url(#hsGlow)" />
            <animateTransform attributeName="transform" type="rotate" from="0 560 330" to="360 560 330" dur="15s" repeatCount="indefinite" />
          </g>
        </g>
      </g>
      <g transform="rotate(8 560 330)">
        <g transform="scale(1, 0.333)">
          <g>
            <circle cx="920" cy="330" r="3.5" fill="#fff" filter="url(#hsGlow)" />
            <circle cx="200" cy="330" r="2" fill="#fff" opacity="0.6" />
            <animateTransform attributeName="transform" type="rotate" from="0 560 330" to="360 560 330" dur="25s" repeatCount="indefinite" />
          </g>
        </g>
      </g>

      {/* Platform */}
      <ellipse cx="560" cy="748" rx="520" ry="96" fill="#03101b" opacity="0.7" filter="url(#hsShadow)" />
      <ellipse cx="560" cy="742" rx="500" ry="90" fill="url(#hsPlatform)" stroke="#e3b968" strokeWidth="2" opacity="0.95" />
      <ellipse cx="560" cy="742" rx="430" ry="74" fill="none" stroke="#f0cc86" strokeWidth="1" opacity="0.55" />
      <ellipse cx="560" cy="742" rx="350" ry="58" fill="none" stroke="#f0cc86" strokeWidth="1" opacity="0.35" />
      <ellipse cx="560" cy="742" rx="260" ry="42" fill="none" stroke="#6fd7df" strokeWidth="1" opacity="0.22" />
      <ellipse cx="560" cy="742" rx="500" ry="90" fill="#e3b968" opacity="0.06" />

      {/* UPS spotlight, energy beam and animated power flow: the backup-power
          system is the visual anchor of the scene. */}
      <ellipse cx="190" cy="742" rx="170" ry="46" fill="url(#hsUpsAura)" opacity="0.85" />
      <ellipse cx="190" cy="742" rx="150" ry="34" fill="none" stroke="#6ff5f1" strokeWidth="1.4" opacity="0.4">
        <animate attributeName="rx" values="150;178;150" dur="4.5s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.4;0.12;0.4" dur="4.5s" repeatCount="indefinite" />
      </ellipse>
      <rect x="142" y="330" width="96" height="180" rx="40" fill="url(#hsBeam)" opacity="0.55" filter="url(#hsBlur)" />
      <g fill="none" stroke="url(#hsEnergy)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 15" opacity="0.85">
        <path d="M258 512 C330 486 392 440 470 408">
          <animate attributeName="stroke-dashoffset" from="0" to="-40" dur="1.7s" repeatCount="indefinite" />
        </path>
        <path d="M258 690 C380 706 520 700 646 698">
          <animate attributeName="stroke-dashoffset" from="0" to="-40" dur="1.2s" repeatCount="indefinite" />
        </path>
        <path d="M258 620 C360 600 430 552 506 502">
          <animate attributeName="stroke-dashoffset" from="0" to="-40" dur="2.1s" repeatCount="indefinite" />
        </path>
      </g>
      <g fill="#7ef7f0" filter="url(#hsGlow)">
        <circle cx="258" cy="512" r="3">
          <animate attributeName="opacity" values="1;0.3;1" dur="1.4s" repeatCount="indefinite" />
        </circle>
        <circle cx="258" cy="690" r="2.6">
          <animate attributeName="opacity" values="0.9;0.2;0.9" dur="1s" repeatCount="indefinite" />
        </circle>
      </g>

      {/* ---------- Tall UPS cabinet (Animated) ---------- */}
      <g transform="translate(190 742) scale(1.14) translate(-190 -742)">
        <ellipse cx="190" cy="744" rx="90" ry="16" fill="#000" opacity="0.5" filter="url(#hsShadow)" />
        <polygon points="258,470 276,460 276,730 258,742" fill="url(#hsSide)" />
        <polygon points="120,470 138,460 276,460 258,470" fill="url(#hsTop)" />
        <rect x="120" y="470" width="138" height="272" rx="8" fill="url(#hsSteel)" stroke="#dbe6e8" strokeWidth="1.2" />
        <rect x="130" y="480" width="118" height="252" rx="4" fill="none" stroke="#41565f" strokeWidth="1.6" opacity="0.7" />

        {/* Screen with scanning effect */}
        <rect x="140" y="492" width="98" height="48" rx="4" fill="url(#hsGlass)" stroke="#4e8aa2" strokeWidth="1.2" />
        <rect x="142" y="494" width="94" height="2" rx="1" fill="#b8fbfa" opacity="0.6">
          <animate attributeName="y" values="494;536;494" dur="3s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;0.1;0.6" dur="3s" repeatCount="indefinite" />
        </rect>

        <rect x="150" y="502" width="46" height="4" rx="2" fill="url(#hsTeal)" filter="url(#hsGlow)">
          <animate attributeName="opacity" values="1;0.6;1" dur="2.5s" repeatCount="indefinite" />
        </rect>
        <rect x="150" y="513" width="66" height="3" rx="1.5" fill="#9fd6e0" opacity="0.8" />
        <rect x="150" y="522" width="50" height="3" rx="1.5" fill="#9fd6e0" opacity="0.5" />

        {/* Pulsing LEDs */}
        <circle cx="222" cy="506" r="4" fill="url(#hsGreen)" filter="url(#hsGlow)">
          <animate attributeName="r" values="4;5;4" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="222" cy="520" r="3" fill="#f2c57c">
          <animate attributeName="opacity" values="1;0.3;1" dur="3.5s" repeatCount="indefinite" />
        </circle>

        <rect x="140" y="554" width="98" height="66" rx="3" fill="url(#hsVents)" opacity="0.7" />
        <rect x="140" y="632" width="98" height="78" rx="3" fill="url(#hsVents)" opacity="0.5" />

        <rect x="130" y="722" width="118" height="6" rx="3" fill="url(#hsGold)">
          <animate attributeName="opacity" values="0.8;1;0.8" dur="3s" repeatCount="indefinite" />
        </rect>

        <rect x="236" y="540" width="6" height="46" rx="3" fill="#263c46" stroke="#a7bcc4" strokeWidth="0.8" />
        <path d="M120 470 H258" stroke="#fff3d2" strokeWidth="2" opacity="0.75" />
        <circle cx="136" cy="484" r="2.2" fill="#f2c57c" />
        <circle cx="145" cy="484" r="2.2" fill="#7fd7df" />
      </g>

      {/* ---------- Small UPS cabinet (Animated) ---------- */}
      <g>
        <ellipse cx="342" cy="744" rx="60" ry="12" fill="#000" opacity="0.48" filter="url(#hsShadow)" />
        <polygon points="392,600 406,592 406,732 392,742" fill="url(#hsSide)" />
        <polygon points="292,600 306,592 406,592 392,600" fill="url(#hsTop)" />
        <rect x="292" y="600" width="100" height="142" rx="6" fill="url(#hsSteelDark)" stroke="#c9d7db" strokeWidth="1" />
        <rect x="300" y="608" width="84" height="126" rx="3" fill="none" stroke="#2d424d" strokeWidth="1.4" opacity="0.8" />

        {/* Screen */}
        <rect x="307" y="617" width="70" height="30" rx="3" fill="url(#hsGlass)" stroke="#4e8aa2" />
        <rect x="313" y="625" width="30" height="3" rx="1.5" fill="url(#hsTeal)" filter="url(#hsGlow)">
          <animate attributeName="opacity" values="1;0.5;1" dur="2.2s" repeatCount="indefinite" />
        </rect>
        <rect x="313" y="633" width="44" height="2.5" rx="1.2" fill="#9fd6e0" opacity="0.7" />

        {/* Pulsing LED */}
        <circle cx="365" cy="627" r="2.6" fill="url(#hsGreen)" filter="url(#hsGlow)">
          <animate attributeName="r" values="2.6;3.6;2.6" dur="1.8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;0.4;1" dur="1.8s" repeatCount="indefinite" />
        </circle>

        {/* Breathing vent glow */}
        <rect x="307" y="656" width="70" height="42" rx="2" fill="url(#hsVents)" opacity="0.6">
          <animate attributeName="opacity" values="0.6;0.85;0.6" dur="4s" repeatCount="indefinite" />
        </rect>

        <rect x="300" y="724" width="84" height="4" rx="2" fill="url(#hsGold)">
          <animate attributeName="opacity" values="0.7;1;0.7" dur="3.5s" repeatCount="indefinite" />
        </rect>
        <path d="M292 600 H392" stroke="#fff3d2" strokeWidth="1.4" opacity="0.7" />
      </g>

      {/* ---------- Solar panel array ---------- */}
      <g>
        <ellipse cx="520" cy="746" rx="140" ry="20" fill="#000" opacity="0.45" filter="url(#hsShadow)" />
        <g stroke="#d9b26a" strokeWidth="2" fill="none">
          <path d="M420 690 L470 742" />
          <path d="M600 632 L640 700" />
          <path d="M500 665 L520 742" />
        </g>
        <g>
          <polygon points="386,640 552,580 604,622 438,684" fill="url(#hsSolar)" stroke="#e3b968" strokeWidth="2.5" />
          <g stroke="#7fb8d9" strokeWidth="1" opacity="0.5">
            <path d="M412 632 L460 614" />
            <path d="M438 622 L486 604" />
            <path d="M464 612 L512 594" />
            <path d="M490 602 L538 584" />
            <path d="M418 650 L470 632" />
            <path d="M444 640 L496 622" />
            <path d="M470 630 L522 612" />
            <path d="M496 620 L548 602" />
            <path d="M444 640 L418 650" />
            <path d="M470 630 L444 640" />
            <path d="M496 620 L470 630" />
            <path d="M522 610 L496 620" />
          </g>
        </g>
        <g>
          <polygon points="450,612 616,552 668,594 502,656" fill="url(#hsSolar)" stroke="#f0cc86" strokeWidth="2.5" />
          <g stroke="#8ac4e2" strokeWidth="1" opacity="0.45">
            <path d="M476 604 L524 586" />
            <path d="M502 594 L550 576" />
            <path d="M528 584 L576 566" />
            <path d="M554 574 L602 556" />
            <path d="M482 622 L534 604" />
            <path d="M508 612 L560 594" />
            <path d="M534 602 L586 584" />
            <path d="M560 592 L612 574" />
          </g>
        </g>
        <path d="M386 640 L438 684" stroke="#fff0c7" strokeWidth="1.5" opacity="0.65" />
        <path d="M450 612 L502 656" stroke="#fff0c7" strokeWidth="1.5" opacity="0.65" />
      </g>

      {/* ---------- Portable generator ---------- */}
      <g>
        <ellipse cx="700" cy="744" rx="92" ry="16" fill="#000" opacity="0.5" filter="url(#hsShadow)" />
        <rect x="626" y="664" width="148" height="66" rx="12" fill="url(#hsYellow)" stroke="#3b2c10" strokeWidth="3" />
        <rect x="640" y="650" width="120" height="20" rx="8" fill="#252b2d" />
        <rect x="650" y="654" width="44" height="12" rx="4" fill="#0c1a20" stroke="#e3b968" />
        <rect x="656" y="658" width="20" height="3" rx="1.5" fill="url(#hsTeal)" filter="url(#hsGlow)" />
        <rect x="704" y="654" width="42" height="12" rx="3" fill="#1c2326" stroke="#7e8c92" />
        <rect x="646" y="682" width="108" height="34" rx="4" fill="url(#hsVents)" opacity="0.6" />
        <rect x="626" y="722" width="148" height="6" rx="3" fill="#f0cc86" opacity="0.7" />
        <circle cx="646" cy="734" r="18" fill="#101517" stroke="#7e8c92" strokeWidth="3" />
        <circle cx="646" cy="734" r="7" fill="#3d4b50" />
        <circle cx="754" cy="734" r="18" fill="#101517" stroke="#7e8c92" strokeWidth="3" />
        <circle cx="754" cy="734" r="7" fill="#3d4b50" />
        <path d="M626 664 H774" stroke="#fff0c7" strokeWidth="2" opacity="0.8" />
        <path d="M616 676 C600 676 600 700 616 700" stroke="#252b2d" strokeWidth="7" fill="none" />
      </g>

      {/* ---------- Diesel generator ---------- */}
      <g>
        <ellipse cx="880" cy="746" rx="120" ry="20" fill="#000" opacity="0.5" filter="url(#hsShadow)" />
        <rect x="778" y="718" width="212" height="22" rx="4" fill="#0d1618" stroke="#3f5459" strokeWidth="2" />
        <rect x="790" y="650" width="190" height="72" rx="10" fill="url(#hsGenerator)" stroke="#527a70" strokeWidth="2" />
        <rect x="800" y="638" width="80" height="18" rx="5" fill="#17302e" stroke="#4f7a6f" />
        <rect x="890" y="640" width="78" height="42" rx="5" fill="#0b1d1c" stroke="#4f7a6f" />
        <rect x="898" y="648" width="42" height="4" rx="2" fill="url(#hsGreen)" filter="url(#hsGlow)" />
        <rect x="898" y="658" width="56" height="3" rx="1.5" fill="#8fd7c0" opacity="0.7" />
        <circle cx="958" cy="654" r="3" fill="#f2c57c" />
        <g stroke="#0a1718" strokeWidth="2.4" opacity="0.6">
          <path d="M806 678 H966" />
          <path d="M806 686 H966" />
          <path d="M806 694 H966" />
          <path d="M806 702 H966" />
        </g>
        <rect x="790" y="714" width="190" height="5" rx="2.5" fill="url(#hsGold)" opacity="0.8" />
        <rect x="976" y="640" width="10" height="58" rx="5" fill="#26393b" stroke="#6d8788" />
        <rect x="978" y="628" width="8" height="16" rx="4" fill="#1a2b2d" stroke="#6d8788" />
        <path d="M790 650 H980" stroke="#cfe8dd" strokeWidth="1.6" opacity="0.55" />
        <circle cx="806" cy="736" r="10" fill="#0a1113" stroke="#5d7378" strokeWidth="2" />
        <circle cx="962" cy="736" r="10" fill="#0a1113" stroke="#5d7378" strokeWidth="2" />
      </g>

      {/* Warm rim light and particles */}
      <g fill="#ffe3a8" filter="url(#hsGlow)">
        <circle cx="300" cy="410" r="2.4" opacity="0.8" />
        <circle cx="840" cy="380" r="2" opacity="0.65" />
        <circle cx="660" cy="250" r="2.2" opacity="0.7" />
        <circle cx="940" cy="520" r="1.8" opacity="0.5" />
        <circle cx="430" cy="540" r="1.6" opacity="0.55" />
      </g>
      <g fill="#7fd7df" filter="url(#hsGlow)">
        <circle cx="250" cy="690" r="2" opacity="0.55" />
        <circle cx="620" cy="710" r="1.7" opacity="0.5" />
        <circle cx="1010" cy="610" r="1.5" opacity="0.45" />
      </g>
    </svg>
  )
}
