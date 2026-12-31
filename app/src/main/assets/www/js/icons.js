/* Handcrafted Inline SVG Library — 100% Offline, Zero External Assets */
window.LammaIcons = (function () {
  const logoSvg = `
    <svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect width="64" height="64" fill="#0F7B82"/>
      <polygon points="32,8 39,20 53,16 49,30 58,39 45,44 43,57 32,49 21,57 19,44 6,39 15,30 11,16 25,20" fill="#D49A2A"/>
      <circle cx="32" cy="33" r="14" fill="#0F7B82"/>
      <path d="M36 22a11 11 0 1 0 0 22 9 9 0 1 1 0-22z" fill="#FFFDF8"/>
      <polygon points="39,29 41,32 44,33 41,34 39,37 37,34 34,33 37,32" fill="#C95D3A"/>
    </svg>`;

  const ui = {
    soundOn: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fill-opacity="0.18"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9.5 9.5 0 0 1 0 14"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,
    vibeOn: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="4" width="10" height="16" rx="2" fill="currentColor" fill-opacity="0.14"/><path d="M3 8l1.5 2L3 12l1.5 2L3 16"/><path d="M21 8l-1.5 2 1.5 2-1.5 2 1.5 2"/></svg>`,
    vibeOff: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="4" width="10" height="16" rx="2"/><line x1="3" y1="3" x2="21" y2="21"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/></svg>`,
  };

  const games = {
    outloop: `<svg viewBox="0 0 64 64" width="46" height="46"><circle cx="32" cy="32" r="26" fill="#0F7B82"/><circle cx="24" cy="27" r="7" fill="#FFFDF8"/><circle cx="40" cy="27" r="7" fill="#FFFDF8"/><circle cx="25" cy="28" r="3" fill="#2A211B"/><circle cx="39" cy="28" r="3" fill="#2A211B"/><path d="M16 20c5-4 27-4 32 0" stroke="#D49A2A" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M23 44c5 4 13 4 18 0" stroke="#FFFDF8" stroke-width="3.5" stroke-linecap="round" fill="none"/><circle cx="48" cy="46" r="10" fill="#C95D3A" stroke="#FFFDF8" stroke-width="2"/><text x="48" y="51" text-anchor="middle" fill="#FFFDF8" font-size="13" font-weight="900">؟</text></svg>`,
    food: `<svg viewBox="0 0 64 64" width="46" height="46"><ellipse cx="32" cy="49" rx="22" ry="6" fill="#E4D5BC"/><path d="M14 44h36v5a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4v-5z" fill="#D99B52"/><rect x="13" y="38" width="38" height="6" rx="3" fill="#6E3B25"/><rect x="14" y="34" width="36" height="4" rx="2" fill="#F2C14E"/><path d="M13 31c4 3 8-2 12 1s8-2 12 1 10-3 14 0v3H13v-3z" fill="#4B9455"/><rect x="15" y="26" width="34" height="4" rx="2" fill="#D64933"/><path d="M13 25c0-11 38-11 38 0H13z" fill="#E0A55A"/><circle cx="24" cy="18" r="1.6" fill="#FFFDF8"/><circle cx="33" cy="15" r="1.6" fill="#FFFDF8"/><circle cx="41" cy="19" r="1.6" fill="#FFFDF8"/></svg>`,
    quiz: `<svg viewBox="0 0 64 64" width="46" height="46"><rect x="10" y="10" width="44" height="44" rx="14" fill="#D49A2A"/><rect x="15" y="15" width="34" height="34" rx="10" fill="#FFFDF8"/><path d="M26 26c0-4 3-7 7-7s7 2.8 7 6.5c0 3.2-2 4.8-4.2 6.2-1.7 1.1-2.3 2-2.3 3.8v1" stroke="#0F7B82" stroke-width="4.5" stroke-linecap="round" fill="none"/><circle cx="33.5" cy="42.5" r="2.8" fill="#C95D3A"/></svg>`,
    memory: `<svg viewBox="0 0 64 64" width="46" height="46"><rect x="9" y="14" width="28" height="38" rx="6" transform="rotate(-10 23 33)" fill="#0F7B82" stroke="#D49A2A" stroke-width="2.5"/><polygon points="23,23 27,31 35,33 27,36 23,44 19,36 11,33 19,31" fill="#D49A2A" transform="rotate(-10 23 33)"/><rect x="27" y="12" width="28" height="38" rx="6" transform="rotate(8 41 31)" fill="#FFFDF8" stroke="#C95D3A" stroke-width="2.5"/><circle cx="41" cy="31" r="8" fill="#FBF1D6" stroke="#D49A2A" stroke-width="2" transform="rotate(8 41 31)"/><path d="M41 25l2 4 4.5.7-3.2 3 .8 4.4-4.1-2.2-4.1 2.2.8-4.4-3.2-3 4.5-.7z" fill="#C95D3A" transform="rotate(8 41 31)"/></svg>`,
    chess: `<svg viewBox="0 0 64 64" width="46" height="46"><rect x="8" y="8" width="48" height="48" rx="10" fill="#6E4A2E" stroke="#D49A2A" stroke-width="2.5"/><rect x="14" y="14" width="18" height="18" fill="#F5E6CB"/><rect x="32" y="14" width="18" height="18" fill="#B07E52"/><rect x="14" y="32" width="18" height="18" fill="#B07E52"/><rect x="32" y="32" width="18" height="18" fill="#F5E6CB"/><path d="M22 46h20v4H22zm3-4l2-12c-3-2-4-7 0-11 2-2 5-3 9-2l2-3 3 3 4 4-3 5-5-1c0 3 2 7 1 11l3 6H25z" fill="#FFFDF8" stroke="#2A211B" stroke-width="2" stroke-linejoin="round"/></svg>`,
  };

  // 8 friendly Tunisian-inspired inline SVG avatars
  const AVATARS = [
    `<svg viewBox="0 0 40 40" width="28" height="28"><circle cx="20" cy="21" r="10" fill="#FFE0C2"/><path d="M11 16l2-7h14l2 7z" fill="#B82E2E"/><circle cx="16.5" cy="21" r="1.5" fill="#2A211B"/><circle cx="23.5" cy="21" r="1.5" fill="#2A211B"/><path d="M16 25c2.5 2 5.5 2 8 0" stroke="#2A211B" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`,
    `<svg viewBox="0 0 40 40" width="28" height="28"><circle cx="20" cy="20" r="11" fill="#FFE0C2"/><path d="M9 19c1-9 21-9 22 0 1 6-2 10-4 11-1-7-2-12-7-12s-6 5-7 12c-2-1-5-5-4-11z" fill="#2A211B"/><circle cx="16.5" cy="20" r="1.5" fill="#2A211B"/><circle cx="23.5" cy="20" r="1.5" fill="#2A211B"/><circle cx="27" cy="14" r="3" fill="#FFFDF8"/><path d="M16.5 24.5c2 1.8 5 1.8 7 0" stroke="#C95D3A" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`,
    `<svg viewBox="0 0 40 40" width="28" height="28"><circle cx="20" cy="21" r="10" fill="#F2C8A2"/><path d="M10 18c1-8 19-8 20 0-3-3-17-3-20 0z" fill="#2A211B"/><rect x="13" y="18" width="6" height="4.5" rx="1.5" fill="none" stroke="#2A211B" stroke-width="1.6"/><rect x="21" y="18" width="6" height="4.5" rx="1.5" fill="none" stroke="#2A211B" stroke-width="1.6"/><line x1="19" y1="20" x2="21" y2="20" stroke="#2A211B" stroke-width="1.6"/><path d="M16.5 26c2 1.5 5 1.5 7 0" stroke="#2A211B" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>`,
    `<svg viewBox="0 0 40 40" width="28" height="28"><circle cx="20" cy="21" r="10" fill="#F7D3B5"/><path d="M9 22c0-10 22-10 22 0 0-4-4-7-11-7s-11 3-11 7z" fill="#5D3A26"/><circle cx="16.5" cy="21" r="1.5" fill="#2A211B"/><circle cx="23.5" cy="21" r="1.5" fill="#2A211B"/><circle cx="13" cy="23.5" r="2" fill="#E68A73" opacity="0.6"/><circle cx="27" cy="23.5" r="2" fill="#E68A73" opacity="0.6"/><path d="M16.5 25c2 2 5 2 7 0" stroke="#C95D3A" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`,
    `<svg viewBox="0 0 40 40" width="28" height="28"><path d="M20 7l3.2 8.2L32 16l-6.6 5.8 1.9 8.8L20 26l-7.3 4.6 1.9-8.8L8 16l8.8-.8z" fill="#FFFDF8" stroke="#D49A2A" stroke-width="1.8"/></svg>`,
    `<svg viewBox="0 0 40 40" width="28" height="28"><path d="M12 24h16v4a8 8 0 0 1-16 0v-4z" fill="#D49A2A"/><path d="M14 24c0-5 12-5 12 0" fill="#FFFDF8"/><path d="M28 24h3a3 3 0 0 1 0 6h-3" stroke="#D49A2A" stroke-width="2" fill="none"/></svg>`,
    `<svg viewBox="0 0 40 40" width="28" height="28"><circle cx="20" cy="20" r="11" fill="#EBC59E"/><path d="M10 18c2-8 18-8 20 0-5-2-15-2-20 0z" fill="#2A211B"/><path d="M13 24c2 5 12 5 14 0" fill="#2A211B"/><circle cx="16.5" cy="20" r="1.4" fill="#2A211B"/><circle cx="23.5" cy="20" r="1.4" fill="#2A211B"/><path d="M17 24.5h6" stroke="#FFFDF8" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    `<svg viewBox="0 0 40 40" width="28" height="28"><path d="M20 8c6 6 9 11 9 16a9 9 0 1 1-18 0c0-5 3-10 9-16z" fill="#FFFDF8" opacity="0.9"/><circle cx="20" cy="23" r="4" fill="#D49A2A"/></svg>`,
  ];

  function playerAvatar(avatarId, color, size) {
    const s = size || 32;
    const inner = AVATARS[(avatarId || 0) % AVATARS.length];
    return `<span class="player-chip-avatar" style="background:${color || '#0F7B82'};width:${s}px;height:${s}px;">${inner}</span>`;
  }

  // Ornate Tunisian Zellige Card Back
  const memoryCardBack = `
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <rect width="100" height="100" fill="#0F7B82"/>
      <rect x="6" y="6" width="88" height="88" rx="8" fill="none" stroke="#D49A2A" stroke-width="3"/>
      <rect x="13" y="13" width="74" height="74" rx="5" fill="none" stroke="#FFFDF8" stroke-opacity="0.4" stroke-width="1.5"/>
      <polygon points="50,16 59,36 80,36 63,50 70,71 50,59 30,71 37,50 20,36 41,36" fill="#D49A2A" fill-opacity="0.92"/>
      <polygon points="50,24 56,41 74,41 59,51 64,66 50,57 36,66 41,51 26,41 44,41" fill="#C95D3A"/>
      <circle cx="50" cy="49" r="10" fill="#FFFDF8"/>
      <path d="M52 43a6.5 6.5 0 1 0 0 12 5 5 0 1 1 0-12z" fill="#B82E2E"/>
      <circle cx="18" cy="18" r="3" fill="#FBF1D6"/>
      <circle cx="82" cy="18" r="3" fill="#FBF1D6"/>
      <circle cx="18" cy="82" r="3" fill="#FBF1D6"/>
      <circle cx="82" cy="82" r="3" fill="#FBF1D6"/>
    </svg>`;

  // 16 Tunisian Heritage Memory Tile SVGs
  const memoryIcons = {
    camel: `<svg viewBox="0 0 64 64"><path d="M12 48v-14c0-5 4-8 8-7 2-7 10-8 14-2 2-3 8-2 9 4l5-6c2-3 7-2 7 2 0 3-2 4-5 5v18h-4V36h-6v12h-4V38h-8v10h-4V36h-8v12z" fill="#C98A4B" stroke="#7A4F26" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="24" r="1.5" fill="#2A211B"/></svg>`,
    brik: `<svg viewBox="0 0 64 64"><path d="M10 46L32 14l22 32z" fill="#E8B85C" stroke="#B07922" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 41c4-6 16-6 20 0" stroke="#C95D3A" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="32" cy="34" r="4" fill="#FFFDF8"/><circle cx="32" cy="34" r="2" fill="#D49A2A"/></svg>`,
    teapot: `<svg viewBox="0 0 64 64"><path d="M20 26h24v6c0 10-5 17-12 17s-12-7-12-17z" fill="#D49A2A" stroke="#8C6012" stroke-width="2"/><path d="M44 29h6c4 0 4 10-1 10h-5" fill="none" stroke="#8C6012" stroke-width="3"/><path d="M20 31c-6 0-8-8-10-11" fill="none" stroke="#8C6012" stroke-width="3.5" stroke-linecap="round"/><path d="M22 26c0-5 20-5 20 0" fill="#E3AD3B" stroke="#8C6012" stroke-width="2"/><circle cx="32" cy="18" r="3" fill="#8C6012"/><rect x="24" y="49" width="16" height="4" rx="2" fill="#8C6012"/></svg>`,
    jasmine: `<svg viewBox="0 0 64 64"><g fill="#FFFDF8" stroke="#9BB59E" stroke-width="1.8"><ellipse cx="32" cy="18" rx="6" ry="11"/><ellipse cx="32" cy="46" rx="6" ry="11"/><ellipse cx="18" cy="32" rx="11" ry="6"/><ellipse cx="46" cy="32" rx="11" ry="6"/><ellipse cx="22" cy="22" rx="5.5" ry="9" transform="rotate(-45 22 22)"/><ellipse cx="42" cy="22" rx="5.5" ry="9" transform="rotate(45 42 22)"/></g><circle cx="32" cy="32" r="5" fill="#E5BA3A"/></svg>`,
    door: `<svg viewBox="0 0 64 64"><path d="M16 54V28a16 16 0 0 1 32 0v26z" fill="#0F7B82" stroke="#FFFDF8" stroke-width="3"/><path d="M14 54V28a18 18 0 0 1 36 0v26" fill="none" stroke="#0A565C" stroke-width="2"/><circle cx="32" cy="22" r="2.2" fill="#2A211B"/><circle cx="25" cy="27" r="2" fill="#2A211B"/><circle cx="39" cy="27" r="2" fill="#2A211B"/><circle cx="23" cy="38" r="2" fill="#2A211B"/><circle cx="41" cy="38" r="2" fill="#2A211B"/><circle cx="32" cy="39" r="3" fill="#D49A2A"/><rect x="14" y="52" width="36" height="5" rx="2" fill="#D49A2A"/></svg>`,
    amphora: `<svg viewBox="0 0 64 64"><path d="M24 12h16v6l-3 5c8 5 11 13 8 22-2 6-7 9-13 9s-11-3-13-9c-3-9 0-17 8-22l-3-5z" fill="#C95D3A" stroke="#7E351D" stroke-width="2"/><path d="M24 18c-8 0-10 8-5 13M40 18c8 0 10 8 5 13" fill="none" stroke="#7E351D" stroke-width="3"/><path d="M20 35h24M21 41h22" stroke="#F5E6CB" stroke-width="2.5"/></svg>`,
    palm: `<svg viewBox="0 0 64 64"><path d="M30 54c0-10 2-18 1-28h5c-1 10 1 18 1 28z" fill="#8C5B32"/><path d="M33 26c-8-10-18-8-22-2 8-1 14 2 22 4z" fill="#3F7D48"/><path d="M33 26c8-10 18-8 22-2-8-1-14 2-22 4z" fill="#3F7D48"/><path d="M33 25c-4-12-12-15-18-13 7 3 12 8 18 14z" fill="#5CA063"/><path d="M33 25c4-12 12-15 18-13-7 3-12 8-18 14z" fill="#5CA063"/><circle cx="30" cy="30" r="2.5" fill="#7A421D"/><circle cx="36" cy="30" r="2.5" fill="#7A421D"/></svg>`,
    crescent: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#B82E2E"/><circle cx="32" cy="32" r="14" fill="#FFFDF8"/><path d="M37 22a11 11 0 1 0 0 20 8.5 8.5 0 1 1 0-20z" fill="#B82E2E"/><polygon points="39,27 40.7,30.5 44.5,31 41.5,33.5 42.3,37 39,35.2 35.7,37 36.5,33.5 33.5,31 37.3,30.5" fill="#B82E2E"/></svg>`,
    darbuka: `<svg viewBox="0 0 64 64"><path d="M18 14h28l-6 18 5 18H19l5-18z" fill="#C95D3A" stroke="#7E351D" stroke-width="2"/><ellipse cx="32" cy="14" rx="14" ry="4" fill="#F5E6CB" stroke="#7E351D" stroke-width="2"/><path d="M22 25h20M22 40h20" stroke="#D49A2A" stroke-width="2.5"/></svg>`,
    lantern: `<svg viewBox="0 0 64 64"><path d="M28 10h8M32 6v4" stroke="#8C6012" stroke-width="3" stroke-linecap="round"/><path d="M22 18l10-7 10 7v24l-10 12-10-12z" fill="#FBF1D6" stroke="#D49A2A" stroke-width="2.5"/><polygon points="32,20 37,30 32,42 27,30" fill="#E3AD3B"/><rect x="20" y="18" width="24" height="4" rx="2" fill="#8C6012"/><rect x="20" y="40" width="24" height="4" rx="2" fill="#8C6012"/></svg>`,
    qoffa: `<svg viewBox="0 0 64 64"><path d="M22 26c0-11 20-11 20 0" fill="none" stroke="#8C5B32" stroke-width="3.5"/><path d="M12 26h40l-5 24H17z" fill="#E3BC78" stroke="#A67C37" stroke-width="2"/><path d="M15 34h34M16 42h32" stroke="#C95D3A" stroke-width="3" stroke-dasharray="6 4"/></svg>`,
    olive: `<svg viewBox="0 0 64 64"><path d="M18 46C28 24 40 16 50 14" stroke="#5A452E" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="24" rx="10" ry="4" transform="rotate(-35 32 24)" fill="#5CA063"/><ellipse cx="22" cy="34" rx="9" ry="4" transform="rotate(20 22 34)" fill="#3F7D48"/><ellipse cx="38" cy="36" rx="7" ry="9" fill="#3F7D48" stroke="#244E2A" stroke-width="2"/><ellipse cx="28" cy="44" rx="6.5" ry="8.5" fill="#4E3552" stroke="#2A1A2D" stroke-width="2"/></svg>`,
    coffee: `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="48" rx="20" ry="5" fill="#D49A2A"/><path d="M18 24h28v10c0 9-6 13-14 13s-14-4-14-13z" fill="#FFFDF8" stroke="#0F7B82" stroke-width="2.5"/><path d="M46 28h4a4 4 0 0 1 0 8h-4" fill="none" stroke="#0F7B82" stroke-width="2.8"/><path d="M26 18c0-3 2-4 2-6M33 17c0-3 2-4 2-6M40 18c0-3 2-4 2-6" stroke="#8C5B32" stroke-width="2" stroke-linecap="round" fill="none"/><ellipse cx="32" cy="25" rx="12" ry="3" fill="#4A2E1A"/></svg>`,
    fish: `<svg viewBox="0 0 64 64"><path d="M14 32c6-12 22-14 32-4l10-8v24l-10-8c-10 10-26 8-32-4z" fill="#0F7B82" stroke="#0A565C" stroke-width="2"/><circle cx="24" cy="29" r="2.5" fill="#FFFDF8"/><circle cx="23.5" cy="29" r="1.2" fill="#2A211B"/><path d="M32 23c3 6 3 12 0 18M39 24c2 5 2 11 0 16" stroke="#D49A2A" stroke-width="2" fill="none"/></svg>`,
    makroudh: `<svg viewBox="0 0 64 64"><polygon points="32,12 54,32 32,52 10,32" fill="#D99B43" stroke="#8C5B19" stroke-width="2.5"/><polygon points="32,20 44,32 32,44 20,32" fill="#6E3B25"/><circle cx="32" cy="32" r="3" fill="#F2C14E"/></svg>`,
    rose: `<svg viewBox="0 0 64 64"><g fill="#E6C399" stroke="#A67A4B" stroke-width="1.8"><ellipse cx="32" cy="24" rx="14" ry="8" transform="rotate(-25 32 24)"/><ellipse cx="32" cy="38" rx="15" ry="8" transform="rotate(20 32 38)"/><ellipse cx="26" cy="32" rx="10" ry="15" transform="rotate(-10 26 32)"/><ellipse cx="38" cy="32" rx="10" ry="15" transform="rotate(15 38 32)"/></g></svg>`,
  };

  // Food Ingredient Layer SVGs (for Burger + Tunisian street food!)
  const foodLayers = {
    bun_bottom: { label: "خبز سفلي", svg: `<svg viewBox="0 0 100 24"><rect x="8" y="4" width="84" height="17" rx="8" fill="#D99B52" stroke="#9B6627" stroke-width="2"/></svg>` },
    bun_top: { label: "خبز علوي", svg: `<svg viewBox="0 0 100 26"><path d="M8 21C10 3 90 3 92 21Z" fill="#E3A95E" stroke="#9B6627" stroke-width="2"/><circle cx="32" cy="11" r="2" fill="#FFFDF8"/><circle cx="50" cy="8" r="2" fill="#FFFDF8"/><circle cx="67" cy="11" r="2" fill="#FFFDF8"/></svg>` },
    mlawi: { label: "ملاوي", svg: `<svg viewBox="0 0 100 24"><rect x="6" y="5" width="88" height="14" rx="6" fill="#E8C67D" stroke="#A87F2E" stroke-width="2"/><path d="M18 11h16M48 13h22" stroke="#B88B36" stroke-width="2" stroke-linecap="round"/></svg>` },
    chapati: { label: "شباتي", svg: `<svg viewBox="0 0 100 24"><rect x="8" y="4" width="84" height="16" rx="8" fill="#F0D99B" stroke="#B08D42" stroke-width="2"/><circle cx="30" cy="12" r="2" fill="#9C6B28" opacity="0.5"/><circle cx="65" cy="12" r="2.2" fill="#9C6B28" opacity="0.5"/></svg>` },
    brik_sheet: { label: "ورقة بريك", svg: `<svg viewBox="0 0 100 24"><path d="M8 20L50 3l42 17z" fill="#F3D07E" stroke="#B07E20" stroke-width="2"/></svg>` },
    matlouh: { label: "خبز مطلوع", svg: `<svg viewBox="0 0 100 24"><rect x="7" y="4" width="86" height="16" rx="7" fill="#D5B07A" stroke="#8C6530" stroke-width="2"/></svg>` },
    beef: { label: "لحم", svg: `<svg viewBox="0 0 100 24"><rect x="10" y="5" width="80" height="14" rx="7" fill="#6E3B25" stroke="#452113" stroke-width="2"/></svg>` },
    chicken: { label: "دجاج كريسبي", svg: `<svg viewBox="0 0 100 24"><rect x="10" y="4" width="80" height="15" rx="7" fill="#C98A3A" stroke="#85561D" stroke-width="2"/><circle cx="28" cy="11" r="2" fill="#E3AD5E"/><circle cx="54" cy="12" r="2" fill="#E3AD5E"/><circle cx="72" cy="10" r="2" fill="#E3AD5E"/></svg>` },
    merguez: { label: "مرقاز", svg: `<svg viewBox="0 0 100 24"><rect x="12" y="6" width="34" height="12" rx="6" fill="#A63426" stroke="#631A12" stroke-width="2"/><rect x="54" y="6" width="34" height="12" rx="6" fill="#A63426" stroke="#631A12" stroke-width="2"/></svg>` },
    tuna: { label: "تن", svg: `<svg viewBox="0 0 100 24"><path d="M12 16c6-9 20-9 28-2 8-7 22-7 28 2 6-5 14-5 18 0v4H12z" fill="#D9949B" stroke="#9C5760" stroke-width="1.8"/></svg>` },
    cheese: { label: "جبن", svg: `<svg viewBox="0 0 100 24"><path d="M10 6h80v10l-18 6-14-6-18 6-16-6H10z" fill="#F2C14E" stroke="#C4911C" stroke-width="1.8"/></svg>` },
    egg: { label: "عظم", svg: `<svg viewBox="0 0 100 24"><ellipse cx="50" cy="12" rx="34" ry="8" fill="#FFFDF8" stroke="#D1C2A5" stroke-width="2"/><circle cx="50" cy="12" r="6" fill="#F2A922"/></svg>` },
    tomato: { label: "طماطم", svg: `<svg viewBox="0 0 100 24"><rect x="12" y="7" width="34" height="10" rx="5" fill="#D64933" stroke="#8C2617" stroke-width="1.8"/><rect x="54" y="7" width="34" height="10" rx="5" fill="#D64933" stroke="#8C2617" stroke-width="1.8"/></svg>` },
    lettuce: { label: "خس", svg: `<svg viewBox="0 0 100 24"><path d="M8 15c7-11 15 2 22-7s15 4 22-4 14 7 22-2 12 4 18 13z" fill="#4B9455" stroke="#2D6335" stroke-width="1.8"/></svg>` },
    onion: { label: "بصل", svg: `<svg viewBox="0 0 100 24"><ellipse cx="32" cy="12" rx="18" ry="6" fill="none" stroke="#9B5DE5" stroke-width="3.5"/><ellipse cx="68" cy="12" rx="18" ry="6" fill="none" stroke="#9B5DE5" stroke-width="3.5"/></svg>` },
    pickles: { label: "كبار / مخلل", svg: `<svg viewBox="0 0 100 24"><ellipse cx="26" cy="12" rx="12" ry="6" fill="#639A38" stroke="#36591B" stroke-width="1.8"/><ellipse cx="50" cy="12" rx="12" ry="6" fill="#639A38" stroke="#36591B" stroke-width="1.8"/><ellipse cx="74" cy="12" rx="12" ry="6" fill="#639A38" stroke="#36591B" stroke-width="1.8"/></svg>` },
    fries: { label: "فريت", svg: `<svg viewBox="0 0 100 24"><rect x="14" y="5" width="7" height="15" rx="2" fill="#F2C84B" stroke="#BA8F1B" stroke-width="1.2"/><rect x="28" y="3" width="7" height="17" rx="2" fill="#F2C84B" stroke="#BA8F1B" stroke-width="1.2"/><rect x="44" y="5" width="7" height="15" rx="2" fill="#F2C84B" stroke="#BA8F1B" stroke-width="1.2"/><rect x="60" y="3" width="7" height="17" rx="2" fill="#F2C84B" stroke="#BA8F1B" stroke-width="1.2"/><rect x="76" y="5" width="7" height="15" rx="2" fill="#F2C84B" stroke="#BA8F1B" stroke-width="1.2"/></svg>` },
    olives: { label: "زيتون", svg: `<svg viewBox="0 0 100 24"><circle cx="28" cy="12" r="7" fill="#3B3138"/><circle cx="28" cy="12" r="2.2" fill="#FBF6EC"/><circle cx="50" cy="12" r="7" fill="#4B6E3A"/><circle cx="50" cy="12" r="2.2" fill="#C95D3A"/><circle cx="72" cy="12" r="7" fill="#3B3138"/><circle cx="72" cy="12" r="2.2" fill="#FBF6EC"/></svg>` },
    harissa: { label: "هريسة", svg: `<svg viewBox="0 0 100 24"><path d="M12 13c10-6 20 5 30-1s20 5 30-1 14 2 16 4v4H12z" fill="#C92A2A"/></svg>` },
    mayo: { label: "مايونيز", svg: `<svg viewBox="0 0 100 24"><path d="M12 13c10-6 20 5 30-1s20 5 30-1 14 2 16 4v4H12z" fill="#FFF7DC" stroke="#DACCA0" stroke-width="1.6"/></svg>` },
    ketchup: { label: "كاتشاب", svg: `<svg viewBox="0 0 100 24"><path d="M12 13c10-6 20 5 30-1s20 5 30-1 14 2 16 4v4H12z" fill="#D93829"/></svg>` },
    garlic: { label: "ثومية", svg: `<svg viewBox="0 0 100 24"><path d="M12 13c10-6 20 5 30-1s20 5 30-1 14 2 16 4v4H12z" fill="#EFEAE0" stroke="#BDB4A2" stroke-width="1.6"/></svg>` },
    pepper: { label: "فلفل حار", svg: `<svg viewBox="0 0 100 24"><ellipse cx="32" cy="12" rx="14" ry="5" fill="#2E7D32" stroke="#1B5E20" stroke-width="1.8"/><ellipse cx="68" cy="12" rx="14" ry="5" fill="#2E7D32" stroke="#1B5E20" stroke-width="1.8"/></svg>` },
    kafteji: { label: "كفتاجي", svg: `<svg viewBox="0 0 100 24"><rect x="12" y="5" width="76" height="14" rx="5" fill="#D68C3A" stroke="#8F571A" stroke-width="1.8"/><circle cx="28" cy="12" r="3" fill="#4B9455"/><circle cx="48" cy="12" r="3" fill="#D64933"/><circle cx="68" cy="12" r="3" fill="#F2C14E"/></svg>` },
    olive_oil: { label: "زيت زيتون", svg: `<svg viewBox="0 0 100 24"><path d="M14 14c10-5 20 4 30-2s20 4 30-2 12 2 14 4v4H14z" fill="#C9B42C"/></svg>` },
  };

  // Handcrafted Staunton-inspired Chess Piece SVGs
  function chessPiece(code) {
    if (!code) return "";
    const isWhite = code[0] === "w";
    const type = code[1];
    const fill = isWhite ? "#FFFBF2" : "#2D241E";
    const stroke = isWhite ? "#3A281A" : "#D49A2A";
    const accent = isWhite ? "#D49A2A" : "#F5E6CB";
    const paths = {
      K: `<g fill="${fill}" stroke="${stroke}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"><path d="M22.5 11.63V6M20 8h5"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none" stroke="${accent}" stroke-width="1.4"/></g>`,
      Q: `<g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><circle cx="6" cy="12" r="2.2"/><circle cx="14" cy="9" r="2.2"/><circle cx="22.5" cy="8" r="2.2"/><circle cx="31" cy="9" r="2.2"/><circle cx="39" cy="12" r="2.2"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-13.5V25L7 14l2 12z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke="${accent}" stroke-width="1.3"/></g>`,
      R: `<g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none" stroke="${accent}" stroke-width="1.4"/></g>`,
      B: `<g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke="${accent}" stroke-width="1.5"/></g>`,
      N: `<g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><circle cx="15" cy="15.5" r="1.2" fill="${accent}" stroke="none"/></g>`,
      P: `<g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"/></g>`,
    };
    return `<svg class="piece-svg" viewBox="0 0 45 45">${paths[type] || ""}</svg>`;
  }

  return {
    logoSvg: logoSvg,
    ui: ui,
    games: games,
    playerAvatar: playerAvatar,
    AVATARS_COUNT: AVATARS.length,
    memoryCardBack: memoryCardBack,
    memoryIcons: memoryIcons,
    foodLayers: foodLayers,
    chessPiece: chessPiece,
  };
})();
