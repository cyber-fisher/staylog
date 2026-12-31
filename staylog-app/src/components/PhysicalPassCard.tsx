import {
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type { Membership } from "../types";
import type { TierProgress } from "../lib/stats";
import {
  BRAND_BACK_META,
  generateBarcodeBars,
  type BrandPreset,
  type PassSkinInfo,
} from "../lib/passSkins";
import {
  BrandCardArtwork,
  BrandLogoLockup,
  TierEmblem,
} from "./BrandPassMarks";

interface Props {
  membership: Membership;
  preset: BrandPreset;
  skinInfo: PassSkinInfo;
  name: string;
  en: string;
  tint: string;
  year: number;
  yearNights: number;
  tp: TierProgress;
  tierEn: string;
  memberNo: { text: string; empty: boolean };
  expiryText: string;
  flipped: boolean;
  onToggleFlip: () => void;
  size?: "stage" | "lightbox";
}

export default function PhysicalPassCard({
  membership: m,
  preset,
  skinInfo,
  name,
  en,
  tint,
  year,
  yearNights,
  tp,
  tierEn,
  memberNo,
  expiryText,
  flipped,
  onToggleFlip,
  size = "stage",
}: Props) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const bars = useMemo(
    () => generateBarcodeBars(m.memberNo?.trim() || m.id),
    [m.memberNo, m.id]
  );

  const backMeta = BRAND_BACK_META[preset];
  const holoMark =
    preset === "custom" ? name.trim().slice(0, 2).toUpperCase() || "SL" : backMeta.holoMark;

  const barcodeLabel = memberNo.empty
    ? `${preset.toUpperCase()} · ${m.id.slice(0, 8).toUpperCase()}`
    : memberNo.text;

  useEffect(() => {
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function resetTilt() {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const el = sceneRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--px", "50%");
    el.style.setProperty("--py", "50%");
    el.style.setProperty("--sx", "0px");
    el.style.setProperty("--sy", "0px");
    el.style.setProperty("--glare-op", "0");
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = sceneRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const maxTilt = size === "lightbox" ? 12 : 9;

    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty("--rx", `${((0.5 - ny) * 2 * maxTilt).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((nx - 0.5) * 2 * maxTilt).toFixed(2)}deg`);
      el.style.setProperty("--px", `${(nx * 100).toFixed(1)}%`);
      el.style.setProperty("--py", `${(ny * 100).toFixed(1)}%`);
      el.style.setProperty("--sx", `${((0.5 - nx) * 24).toFixed(1)}px`);
      el.style.setProperty("--sy", `${((0.5 - ny) * 14).toFixed(1)}px`);
      el.style.setProperty("--glare-op", "1");
    });
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      onToggleFlip();
    }
  }

  const faceClass = `${skinInfo.skinClass}${skinInfo.isLight ? " is-light" : ""}`;

  return (
    <div
      ref={sceneRef}
      className={`aw-3d-scene aw-size-${size}${flipped ? " is-flipped" : ""}`}
      style={{ "--tint": tint } as CSSProperties}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onClick={onToggleFlip}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={`${name} ${tp.currentName}，点击${flipped ? "翻回正面" : "翻转查看背面"}`}
    >
      <div className="aw-stage-entrance">
        <div className="aw-tilt-rig">
          <div className="aw-flip-body">
            {/* 金属卡芯：在 90° 侧转瞬间呈现出实体卡片厚度与倒角边缘 */}
            <div className="aw-card-core" aria-hidden="true" />

            {/* 正面：官方风格数字/实体金属卡面 */}
            <div className={`apple-pass-card aw-face aw-face-front ${faceClass}`}>
              <div className="aw-metal-grain" aria-hidden="true" />
              <div className="aw-specular" aria-hidden="true" />
              <div className="aw-dynamic-glare" aria-hidden="true" />
              <BrandCardArtwork preset={preset} tierName={tp.currentName} />

              <div className="aw-head">
                <BrandLogoLockup preset={preset} name={name} en={en} />
                <div className="aw-tier-badge">
                  <span className="aw-tier-top">
                    <TierEmblem preset={preset} tierName={tp.currentName} />
                    <span>{tp.currentName}</span>
                  </span>
                  {tierEn && <span className="aw-tier-en">{tierEn}</span>}
                </div>
              </div>

              <div className="aw-mid">
                <div className="aw-points-block">
                  <span className="aw-field-label">POINTS · 积分余额</span>
                  <div className="aw-balance-val mono">{m.pointsBalance.toLocaleString()}</div>
                </div>

                <div className="aw-nights-block">
                  <span className="aw-field-label">{year} 定级进度</span>
                  <div className="aw-nights-val mono">
                    {yearNights}
                    <small>晚</small>
                  </div>
                  <span className="aw-nights-sub">
                    {tp.mode === "top"
                      ? "已达最高等级"
                      : tp.remaining > 0
                        ? `距升级差 ${tp.remaining} 晚`
                        : "本年目标已达成"}
                  </span>
                </div>
              </div>

              <div className="aw-divider" aria-hidden="true" />

              <div className="aw-foot">
                <div className="aw-foot-col">
                  <span className="aw-field-label">MEMBER NO. · 会员号</span>
                  <span className={`aw-foot-val mono${memberNo.empty ? " is-empty" : ""}`}>
                    {memberNo.text}
                  </span>
                </div>
                <div className="aw-foot-col right">
                  <span className="aw-field-label">VALID THRU · 有效期</span>
                  <span className="aw-foot-val mono">{expiryText}</span>
                </div>
              </div>
            </div>

            {/* 背面：磁条、会员凭证、全息防伪标、入住条形码与礼宾信息 */}
            <div className={`apple-pass-card aw-face aw-face-back ${faceClass}`}>
              <div className="aw-metal-grain" aria-hidden="true" />
              <div className="aw-dynamic-glare aw-glare-back" aria-hidden="true" />

              <div className="aw-magstripe" aria-hidden="true" />

              <div className="aw-back-mid">
                <div className="aw-back-info">
                  <div className="aw-back-field">
                    <span className="aw-field-label">MEMBER ID · 会员编号</span>
                    <span className={`aw-back-val mono${memberNo.empty ? " is-empty" : ""}`}>
                      {memberNo.text}
                    </span>
                  </div>
                  <div className="aw-back-meta-row">
                    <div className="aw-back-field">
                      <span className="aw-field-label">TIER · 等级</span>
                      <span className="aw-back-val-sm">
                        {tp.currentName}
                        {tierEn ? ` · ${tierEn}` : ""}
                      </span>
                    </div>
                    <div className="aw-back-field">
                      <span className="aw-field-label">VALID · 有效期</span>
                      <span className="aw-back-val-sm mono">{expiryText}</span>
                    </div>
                  </div>
                </div>

                <div className="aw-holo-seal" aria-hidden="true">
                  <div className="aw-holo-foil" />
                  <div className="aw-holo-ring" />
                  <span className="aw-holo-mark">{holoMark}</span>
                </div>
              </div>

              <div className="aw-barcode-panel" aria-hidden="true">
                <svg className="aw-barcode-svg" viewBox="0 0 220 34" preserveAspectRatio="none">
                  {bars.map((b, i) => (
                    <rect key={i} x={b.x} y={2} width={b.w} height={30} fill="#11151d" />
                  ))}
                </svg>
                <span className="aw-barcode-caption mono">{barcodeLabel}</span>
              </div>

              <div className="aw-back-foot">
                <span className="aw-back-concierge">
                  {backMeta.site} · {backMeta.concierge}
                </span>
                <span className="aw-back-nights mono">
                  {year} 累计 {yearNights} 晚
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 随倾斜与翻转压缩的接地投影 */}
      <div className="aw-floor-shadow" aria-hidden="true" />
    </div>
  );
}
