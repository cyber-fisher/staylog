import type { BrandPreset } from "../lib/passSkins";

/** 品牌官方风格顶部标识锁合 */
export function BrandLogoLockup({
  preset,
  name,
  en,
}: {
  preset: BrandPreset;
  name: string;
  en: string;
}) {
  if (preset === "hilton") {
    return (
      <div className="aw-brand-lockup" aria-hidden="true">
        <svg className="aw-brand-emblem" width="30" height="30" viewBox="0 0 36 36" fill="none">
          <rect x="1.5" y="1.5" width="33" height="33" rx="6" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4" />
          <path d="M10.5 8.5v19M13.5 8.5v19M22.5 8.5v19M25.5 8.5v19M10.5 18h15" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
        <div className="aw-lockup-text">
          <div className="aw-lockup-primary">
            <span className="aw-wordmark-serif">Hilton</span>
            <span className="aw-wordmark-pipe" />
            <span className="aw-wordmark-sub">HONORS</span>
          </div>
          <span className="aw-lockup-zh">{name}</span>
        </div>
      </div>
    );
  }

  if (preset === "huazhu") {
    return (
      <div className="aw-brand-lockup" aria-hidden="true">
        <svg className="aw-brand-emblem" width="30" height="30" viewBox="0 0 36 36" fill="none">
          <circle cx="18" cy="18" r="16.2" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.4" />
          <path
            d="M11 25.5V10.5M25 10.5v15M11 19.2c4-2.8 10-2.8 14 0"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="11.2" r="1.8" fill="currentColor" />
        </svg>
        <div className="aw-lockup-text">
          <div className="aw-lockup-primary">
            <span className="aw-wordmark-bold">华住会</span>
            <span className="aw-wordmark-dot" />
            <span className="aw-wordmark-sub">H REWARDS</span>
          </div>
          <span className="aw-lockup-zh">H WORLD 华住集团</span>
        </div>
      </div>
    );
  }

  if (preset === "marriott") {
    return (
      <div className="aw-brand-lockup" aria-hidden="true">
        <div className="aw-accent-pillar aw-pillar-mb" />
        <div className="aw-lockup-text">
          <div className="aw-lockup-primary">
            <span className="aw-wordmark-track">MARRIOTT</span>
            <span className="aw-wordmark-sub">BONVOY</span>
          </div>
          <span className="aw-lockup-zh">{name}</span>
        </div>
      </div>
    );
  }

  if (preset === "hyatt") {
    return (
      <div className="aw-brand-lockup" aria-hidden="true">
        <svg className="aw-brand-emblem" width="28" height="28" viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="13.5" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.3" />
          <path d="M5.5 19.5c5.5-5.5 15.5-5.5 21 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M10.5 23.5c3.5-2.6 7.5-2.6 11 0" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <div className="aw-lockup-text">
          <div className="aw-lockup-primary">
            <span className="aw-wordmark-track">WORLD OF HYATT</span>
          </div>
          <span className="aw-lockup-zh">{name}</span>
        </div>
      </div>
    );
  }

  if (preset === "ihg") {
    return (
      <div className="aw-brand-lockup" aria-hidden="true">
        <div className="aw-accent-pillar aw-pillar-ihg" />
        <div className="aw-lockup-text">
          <div className="aw-lockup-primary">
            <span className="aw-wordmark-bold">IHG</span>
            <span className="aw-wordmark-pipe" />
            <span className="aw-wordmark-sub">ONE REWARDS</span>
          </div>
          <span className="aw-lockup-zh">{name}</span>
        </div>
      </div>
    );
  }

  if (preset === "accor") {
    return (
      <div className="aw-brand-lockup" aria-hidden="true">
        <div className="aw-monogram-badge aw-monogram-serif">ALL</div>
        <div className="aw-lockup-text">
          <div className="aw-lockup-primary">
            <span className="aw-wordmark-track">ACCOR LIVE LIMITLESS</span>
          </div>
          <span className="aw-lockup-zh">{name}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="aw-brand-lockup" aria-hidden="true">
      <div className="aw-monogram-badge">{name.slice(0, 1).toUpperCase()}</div>
      <div className="aw-lockup-text">
        <div className="aw-lockup-primary">
          <span className="aw-wordmark-bold">{name}</span>
        </div>
        <span className="aw-lockup-zh">{en}</span>
      </div>
    </div>
  );
}

/** 等级专属精致小徽标 */
export function TierEmblem({ preset, tierName }: { preset: BrandPreset; tierName: string }) {
  const t = (tierName || "").toLowerCase();

  if (t.includes("曜钻") || t.includes("钻石") || t.includes("diamond") || t.includes("reserve")) {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3h12l4 6-10 12L2 9l4-6Z" />
        <path d="M2 9h20M12 21 8.5 9 12 3l3.5 6L12 21Z" strokeOpacity="0.6" />
      </svg>
    );
  }

  if (t.includes("铂金") || t.includes("白金") || t.includes("platinum") || t.includes("钛金") || t.includes("titanium") || t.includes("环球") || t.includes("globalist") || t.includes("大使") || t.includes("ambassador")) {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.5 14.8 9.2 21.5 12l-6.7 2.8L12 21.5l-2.8-6.7L2.5 12l6.7-2.8L12 2.5Z" />
      </svg>
    );
  }

  if (t.includes("金") || t.includes("gold") || preset === "hyatt") {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true">
        <path d="m12 3 2.6 5.6 6.2.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1-4.5-4.3 6.2-.8L12 3Z" />
      </svg>
    );
  }

  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** 卡面背景官方风格几何暗纹（替代原纯文字大水印） */
export function BrandCardArtwork({ preset, tierName }: { preset: BrandPreset; tierName: string }) {
  const t = (tierName || "").toLowerCase();

  if (preset === "hilton") {
    const isFaceted = t.includes("曜钻") || t.includes("钻石") || t.includes("diamond") || t.includes("reserve");
    return (
      <svg className="aw-artwork" viewBox="0 0 260 220" fill="none" aria-hidden="true">
        {isFaceted ? (
          <>
            <path d="M168 10 250 92 168 174 86 92 168 10Z" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1.2" />
            <path d="M168 10 198 92 168 174 138 92 168 10Z" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
            <path d="M86 92h164" stroke="currentColor" strokeOpacity="0.11" strokeWidth="1" />
            <path d="M196 36 270 110 196 184 122 110 196 36Z" fill="currentColor" fillOpacity="0.035" />
          </>
        ) : (
          <>
            <path d="M148 16v188M166 16v188M218 16v188M236 16v188M148 110h88" stroke="currentColor" strokeOpacity="0.09" strokeWidth="6" />
            <path d="M110 195 250 25" stroke="currentColor" strokeOpacity="0.06" strokeWidth="22" />
          </>
        )}
      </svg>
    );
  }

  if (preset === "huazhu") {
    return (
      <svg className="aw-artwork" viewBox="0 0 260 220" fill="none" aria-hidden="true">
        <circle cx="195" cy="112" r="96" stroke="currentColor" strokeOpacity="0.09" strokeWidth="1.4" />
        <circle cx="195" cy="112" r="74" stroke="currentColor" strokeOpacity="0.07" strokeWidth="1" strokeDasharray="5 7" />
        <path
          d="M150 176V56M240 56v120M150 124c28-20 62-20 90 0"
          stroke="currentColor"
          strokeOpacity="0.11"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <circle cx="195" cy="64" r="10" fill="currentColor" fillOpacity="0.1" />
      </svg>
    );
  }

  if (preset === "marriott") {
    return (
      <svg className="aw-artwork" viewBox="0 0 260 220" fill="none" aria-hidden="true">
        <path d="M170 -10 255 230M198 -10 283 230M142 -10 227 230" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1.4" />
        <path d="M126 156 260 156" stroke="currentColor" strokeOpacity="0.09" strokeWidth="1" />
      </svg>
    );
  }

  if (preset === "hyatt") {
    return (
      <svg className="aw-artwork" viewBox="0 0 260 220" fill="none" aria-hidden="true">
        <circle cx="215" cy="195" r="115" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1.5" />
        <circle cx="215" cy="195" r="85" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1.2" />
        <circle cx="215" cy="195" r="55" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
      </svg>
    );
  }

  if (preset === "ihg") {
    return (
      <svg className="aw-artwork" viewBox="0 0 260 220" fill="none" aria-hidden="true">
        <path d="M140 220 235 0" stroke="currentColor" strokeOpacity="0.11" strokeWidth="26" />
        <path d="M188 220 268 35" stroke="currentColor" strokeOpacity="0.07" strokeWidth="10" />
      </svg>
    );
  }

  if (preset === "accor") {
    return (
      <svg className="aw-artwork" viewBox="0 0 260 220" fill="none" aria-hidden="true">
        <path d="M128 190 194 34 260 190" stroke="currentColor" strokeOpacity="0.1" strokeWidth="2" />
        <path d="M150 144h88" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1.5" />
        <circle cx="194" cy="112" r="76" stroke="currentColor" strokeOpacity="0.07" strokeWidth="1" />
      </svg>
    );
  }

  return (
    <svg className="aw-artwork" viewBox="0 0 260 220" fill="none" aria-hidden="true">
      <circle cx="205" cy="110" r="88" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1.2" />
      <circle cx="205" cy="110" r="56" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
    </svg>
  );
}
