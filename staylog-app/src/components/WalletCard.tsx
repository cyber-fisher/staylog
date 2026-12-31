import { useEffect, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import dayjs from "dayjs";
import type { Membership, Stay } from "../types";
import { GROUP_META } from "../types";
import { tierProgress, tierProjection } from "../lib/stats";
import { brandPresetOf, resolvePassSkin } from "../lib/passSkins";
import {
  BrandCardArtwork,
  BrandLogoLockup,
  TierEmblem,
} from "./BrandPassMarks";
import PhysicalPassCard from "./PhysicalPassCard";
import {
  IconCheck,
  IconEdit,
  IconFlip,
  IconMaximize,
  IconTicket,
  IconTrash,
  IconX,
} from "./Icons";

interface Props {
  membership: Membership;
  stays: Stay[];
  isActive?: boolean;
  isStacked?: boolean;
  stackIndex?: number;
  totalStacked?: number;
  onSelect?: () => void;
  onClose?: () => void;
  onEdit: (m: Membership) => void;
  onDelete: (m: Membership) => void;
}

/** 真实会员号按 3-4 位分组排版；未填写时不显示假卡号 */
function formatMemberNo(no?: string): { text: string; empty: boolean } {
  const clean = (no || "").trim();
  if (!clean) return { text: "点击编辑补充会员号", empty: true };
  if (/^\d{7,12}$/.test(clean)) {
    return { text: clean.replace(/(\d{3})(?=\d)/g, "$1 ").trim(), empty: false };
  }
  return { text: clean, empty: false };
}

function formatExpiry(date?: string): string {
  if (!date) return "长期有效";
  const d = dayjs(date);
  return d.isValid() ? d.format("YYYY.MM") : date;
}

export default function WalletCard({
  membership: m,
  stays,
  isActive = false,
  isStacked = false,
  stackIndex = 0,
  onSelect,
  onEdit,
  onDelete,
}: Props) {
  const [flipped, setFlipped] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const meta = GROUP_META[m.group] ?? GROUP_META.other;
  const year = dayjs().year();
  const tp = tierProgress(m, stays, year);
  const yearNights = tp.progress - m.bonusNights;
  const proj = tierProjection(m, stays, year);
  const forecast = proj.etaLabel;
  const bookedPct = Math.max(0, proj.projectedPct - tp.pct);

  const name = m.group === "other" ? m.customName || "其他集团" : meta.name;
  const en = m.group === "other" ? "HOTEL PASS" : meta.en;
  const tint =
    m.group === "other" && m.customColor ? m.customColor : `var(${meta.cssVar})`;

  const preset = brandPresetOf(m.group);
  const skinInfo = resolvePassSkin(preset, tp.currentName);
  const tierEn = tp.currentEn || skinInfo.tierEnFallback;
  const memberNo = formatMemberNo(m.memberNo);
  const expiryText = formatExpiry(m.tierExpiry);

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "f" || e.key === "F") {
        setFlipped((v) => !v);
      } else if (e.key === " ") {
        e.preventDefault();
        setFlipped((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen]);

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (!isStacked || !onSelect) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect();
    }
  }

  return (
    <div
      className={`apple-wallet-card-wrapper ${isStacked ? "in-stack" : "standalone"} ${
        isActive ? "is-active" : ""
      }`}
      style={{
        ["--stack-idx" as string]: stackIndex,
        ["--tint" as string]: tint,
      }}
    >
      {/* ===== 聚焦态：实物化展示台 + 3D 翻转卡片；堆叠态：轻量卡面 ===== */}
      {isActive ? (
        <div className="aw-physical-stage">
          <PhysicalPassCard
            membership={m}
            preset={preset}
            skinInfo={skinInfo}
            name={name}
            en={en}
            tint={tint}
            year={year}
            yearNights={yearNights}
            tp={tp}
            tierEn={tierEn}
            memberNo={memberNo}
            expiryText={expiryText}
            flipped={flipped}
            onToggleFlip={() => setFlipped((v) => !v)}
            size="stage"
          />
          <div className="aw-stage-bar">
            <span className="aw-stage-cue">
              {flipped ? "当前为卡面背面 · 点击翻回正面" : "悬停感受金属光泽 · 点击卡片翻转"}
            </span>
            <div className="aw-stage-actions">
              <button
                type="button"
                className="aw-stage-action"
                onClick={() => setFlipped((v) => !v)}
              >
                <IconFlip width={14} height={14} />
                {flipped ? "翻回正面" : "翻转背面"}
              </button>
              <button
                type="button"
                className="aw-stage-action"
                onClick={() => setLightboxOpen(true)}
              >
                <IconMaximize width={14} height={14} />
                沉浸赏析
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`apple-pass-card ${skinInfo.skinClass}${skinInfo.isLight ? " is-light" : ""}`}
          onClick={onSelect}
          onKeyDown={handleKeyDown}
          role={isStacked ? "button" : undefined}
          tabIndex={isStacked ? 0 : undefined}
          aria-label={`${name} ${tp.currentName}`}
        >
          {/* 缎面金属光泽与官方风格几何暗纹 */}
          <div className="aw-specular" aria-hidden="true" />
          <BrandCardArtwork preset={preset} tierName={tp.currentName} />

          {/* 1. 卡头：官方风格品牌锁合 + 等级金属徽章 */}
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

          {/* 2. 中部核心信息：积分余额 + 年度定级晚数 */}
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

          {/* 细线分隔 */}
          <div className="aw-divider" aria-hidden="true" />

          {/* 3. 底部凭证信息：会员号 + 有效期 */}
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
      )}

      {/* ===== 展开态详情面板 (Pass Sheet) ===== */}
      {isActive && (
        <div className="apple-pass-sheet animate-slide-up">
          {/* 1. 定级进度与预测 */}
          <div className="aw-section">
            <div className="aw-section-head">
              <span className="aw-section-title">
                {tp.mode === "upgrade"
                  ? `冲刺 ${tp.targetName}`
                  : tp.mode === "top"
                    ? "已达最高等级"
                    : tp.targetName || "定级进度"}
              </span>
              <span className="aw-section-val mono">
                {tp.progress} / {tp.threshold} 晚
              </span>
            </div>

            <div className="aw-progress-rail">
              <i style={{ width: `${Math.min(100, tp.pct)}%` }} />
              {bookedPct > 0 && (
                <i
                  className="projected"
                  style={{
                    left: `${Math.min(100, tp.pct)}%`,
                    width: `${Math.min(100 - tp.pct, bookedPct)}%`,
                  }}
                />
              )}
            </div>

            <div className="aw-progress-note">
              {tp.mode === "top" ? (
                <span className="aw-status-ok">
                  <IconCheck width={13} height={13} /> 已达最高等级
                </span>
              ) : tp.remaining > 0 ? (
                <span>
                  还差 <b className="mono">{tp.remaining}</b> 晚
                  {tp.targetName ? `升级${tp.targetName}` : ""}
                </span>
              ) : (
                <span className="aw-status-ok">
                  <IconCheck width={13} height={13} /> 目标已达成
                </span>
              )}
              {forecast && <span className="aw-forecast"> · {forecast}</span>}
            </div>

            {proj.upcomingNights > 0 && tp.mode !== "top" && tp.remaining > 0 && (
              <div className="aw-projected-callout">
                含已订 <b className="mono">{proj.upcomingNights}</b> 晚 → 可达{" "}
                <b className="mono">
                  {proj.projected} / {tp.threshold}
                </b>
                {proj.remainingAfterBooked > 0
                  ? `，届时还差 ${proj.remainingAfterBooked} 晚`
                  : "，届时即可达成"}
              </div>
            )}
          </div>

          {/* 2. 核心参数网格 */}
          <div className="aw-grid">
            <div className="aw-grid-tile">
              <span className="lbl">本年入住</span>
              <span className="val mono">
                {yearNights} <em>晚</em>
              </span>
            </div>
            <div className="aw-grid-tile">
              <span className="lbl">赠晚奖励</span>
              <span className="val mono">
                +{m.bonusNights} <em>晚</em>
              </span>
            </div>
            <div className="aw-grid-tile">
              <span className="lbl">积分余额</span>
              <span className="val mono">{m.pointsBalance.toLocaleString()}</span>
            </div>
            <div className="aw-grid-tile">
              <span className="lbl">等级有效期</span>
              <span className="val mono">{m.tierExpiry || "长期有效"}</span>
            </div>
          </div>

          {/* 3. 专属卡券包 */}
          {m.certificates.length > 0 && (
            <div className="aw-vouchers-group">
              <div className="aw-vouchers-title">
                <IconTicket width={14} height={14} /> 权益券与房券 ({m.certificates.length})
              </div>
              <div className="aw-vouchers-list">
                {m.certificates.map((c, i) => {
                  const days = dayjs(c.expiry).diff(dayjs(), "day");
                  const isExpiringSoon = days <= 30 && days >= 0;
                  const isExpired = days < 0;
                  return (
                    <div
                      key={i}
                      className={`aw-voucher-ticket ${isExpiringSoon ? "expiring" : ""} ${
                        isExpired ? "expired" : ""
                      }`}
                    >
                      <div className="aw-vt-stub">
                        <IconTicket width={18} height={18} />
                      </div>
                      <div className="aw-vt-body">
                        <div className="aw-vt-name">{c.name || "未命名卡券"}</div>
                        <div className="aw-vt-date">
                          有效期至 {c.expiry}
                          {isExpired
                            ? " · 已过期"
                            : isExpiringSoon
                              ? ` · 仅剩 ${days} 天`
                              : ""}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. 操作管理按钮 */}
          <div className="aw-actions-row">
            <button className="aw-btn-action" onClick={() => onEdit(m)}>
              <IconEdit width={14} height={14} /> 编辑会籍
            </button>
            <button className="aw-btn-action danger" onClick={() => onDelete(m)}>
              <IconTrash width={14} height={14} /> 删除
            </button>
          </div>
        </div>
      )}

      {/* ===== 全屏沉浸赏析灯光台 ===== */}
      {isActive &&
        lightboxOpen &&
        createPortal(
          <div
            className="aw-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`${name} 实体会籍卡预览`}
            style={{ "--tint": tint } as React.CSSProperties}
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxOpen(false);
            }}
          >
            <div className="aw-lightbox-glow" aria-hidden="true" />
            <button
              type="button"
              className="aw-lightbox-close"
              aria-label="退出沉浸预览"
              onClick={() => setLightboxOpen(false)}
            >
              <IconX width={18} height={18} />
            </button>
            <div className="aw-lightbox-inner">
              <PhysicalPassCard
                membership={m}
                preset={preset}
                skinInfo={skinInfo}
                name={name}
                en={en}
                tint={tint}
                year={year}
                yearNights={yearNights}
                tp={tp}
                tierEn={tierEn}
                memberNo={memberNo}
                expiryText={expiryText}
                flipped={flipped}
                onToggleFlip={() => setFlipped((v) => !v)}
                size="lightbox"
              />
              <div className="aw-lightbox-controls">
                <button
                  type="button"
                  className="aw-lightbox-flip-btn"
                  onClick={() => setFlipped((v) => !v)}
                >
                  <IconFlip width={15} height={15} />
                  {flipped ? "翻回正面" : "翻转背面"}
                </button>
                <span className="aw-lightbox-hint">点击卡片或按空格翻转 · Esc 退出</span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
