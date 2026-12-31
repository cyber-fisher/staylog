import { useMemo, useState } from "react";
import dayjs from "dayjs";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { useStaylog } from "../store/staylog";
import WalletCard from "../components/WalletCard";
import ConfirmDialog from "../components/ConfirmDialog";
import { toast } from "../components/Toast";
import type { LoyaltyGroup, Membership } from "../types";
import { GROUP_META, GROUP_TIERS } from "../types";
import { nextTier } from "../lib/stats";
import { IconPlus, IconX } from "../components/Icons";

interface ExpiryEntry {
  label: string;
  date: string;
  days: number;
  groupName: string;
}

function blankMembership(): Membership {
  return {
    id: crypto.randomUUID(),
    group: "hilton",
    tier: GROUP_TIERS.hilton[0].name,
    pointsBalance: 0,
    targetNights: 0,
    bonusNights: 0,
    certificates: [],
  };
}

export default function Programs() {
  const stays = useStaylog((s) => s.stays);
  const memberships = useStaylog((s) => s.memberships);
  const upsertMembership = useStaylog((s) => s.upsertMembership);
  const removeMembership = useStaylog((s) => s.removeMembership);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Membership | null>(null);
  const [form, setForm] = useState<Membership>(blankMembership());
  const [deleting, setDeleting] = useState<Membership | null>(null);
  // 卡包激活态：null 表示总览层叠态，string 表示当前抽出聚焦的卡片
  const [activeId, setActiveId] = useState<string | null>(null);

  const expiries = useMemo<ExpiryEntry[]>(() => {
    const now = dayjs();
    const out: ExpiryEntry[] = [];
    for (const m of memberships) {
      const name = m.group === "other" ? m.customName || "其他" : GROUP_META[m.group]?.name || "其他";
      if (m.tierExpiry) {
        out.push({ label: `${m.tier} 等级到期`, date: m.tierExpiry, days: dayjs(m.tierExpiry).diff(now, "day"), groupName: name });
      }
      for (const c of m.certificates) {
        out.push({ label: c.name, date: c.expiry, days: dayjs(c.expiry).diff(now, "day"), groupName: name });
      }
    }
    return out.filter((e) => e.days > -30).sort((a, b) => a.days - b.days);
  }, [memberships]);

  function openEdit(m: Membership) {
    setEditing(m);
    setForm({ ...m, certificates: [...m.certificates] });
    setFormOpen(true);
  }
  function openNew() {
    setEditing(null);
    setForm(blankMembership());
    setFormOpen(true);
  }
  function set<K extends keyof Membership>(key: K, value: Membership[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const activeMembership = useMemo(() => {
    if (!activeId) return null;
    return memberships.find((m) => m.id === activeId) ?? null;
  }, [activeId, memberships]);

  const otherMemberships = useMemo(() => {
    if (!activeId) return [];
    return memberships.filter((m) => m.id !== activeId);
  }, [activeId, memberships]);

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1 className="serif">常旅客计划</h1>
          <div className="sub">
            {activeMembership ? (
              <span className="aw-active-hint">正在预览 {activeMembership.group === "other" ? activeMembership.customName || "会籍" : GROUP_META[activeMembership.group]?.name} 实体会籍卡 · 点击卡片可翻转背面</span>
            ) : (
              "定级进度由住宿记录自动累计，赠晚可手动补偿"
            )}
          </div>
        </div>
        <div className="head-actions">
          <GlassButton
            material="tinted"
            size="md"
            icon={<IconPlus width={15} height={15} />}
            iconPosition="start"
            className="bg-[var(--btn-bg)] font-semibold text-[var(--btn-fg)]"
            onClick={openNew}
          >
            添加计划
          </GlassButton>
        </div>
      </div>

      {expiries.length > 0 && !activeMembership && (
        <section style={{ marginBottom: 26 }}>
          <div className="sec-head">
            <h2 className="serif">到期提醒</h2>
            <div className="rule" />
          </div>
          <div className="expiry-list">
            {expiries.map((e, i) => (
              <div key={i} className={`expiry-item ${e.days <= 90 ? "soon" : ""}`}>
                <span style={{ color: "var(--muted)" }}>{e.groupName}</span>
                <span>{e.label}</span>
                <span className="days mono">
                  {e.days < 0 ? `已过期 ${-e.days} 天` : e.days === 0 ? "今天到期" : `${e.days} 天后 · ${e.date}`}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {memberships.length === 0 ? (
        <div className="card empty">
          <h2 className="serif">还没有添加常旅客计划</h2>
          <p>添加希尔顿、华住、万豪、凯悦、洲际、雅高等会籍后，每次录入住宿都会自动累计定级进度。</p>
          <div className="row">
            <GlassButton
              material="tinted"
              size="md"
              icon={<IconPlus width={15} height={15} />}
              iconPosition="start"
              className="bg-[var(--btn-bg)] font-semibold text-[var(--btn-fg)]"
              onClick={openNew}
            >
              添加计划
            </GlassButton>
          </div>
        </div>
      ) : activeMembership ? (
        /* ===== 单卡聚焦抽发展开态 ===== */
        <div className="apple-wallet-focus-view">
          <div className="aw-focus-top-bar">
            <GlassButton size="md" onClick={() => setActiveId(null)}>
              ‹ 全部卡包（{memberships.length}）
            </GlassButton>
            <GlassButton
              material="tinted"
              size="md"
              className="bg-[var(--btn-bg)] font-semibold text-[var(--btn-fg)]"
              onClick={() => setActiveId(null)}
            >
              完成
            </GlassButton>
          </div>

          <WalletCard
            key={activeMembership.id}
            membership={activeMembership}
            stays={stays}
            isActive={true}
            isStacked={false}
            onEdit={openEdit}
            onDelete={(x) => {
              setActiveId(null);
              setDeleting(x);
            }}
          />

          {otherMemberships.length > 0 && (
            <div className="aw-other-passes-section">
              <div className="aw-other-head">
                <span>其他会籍卡片</span>
                <span className="aw-other-sub">点击可快速切换</span>
              </div>
              <div className="aw-mini-stack">
                {otherMemberships.map((m, idx) => (
                  <WalletCard
                    key={m.id}
                    membership={m}
                    stays={stays}
                    isActive={false}
                    isStacked={true}
                    stackIndex={idx}
                    totalStacked={otherMemberships.length}
                    onSelect={() => setActiveId(m.id)}
                    onEdit={openEdit}
                    onDelete={(x) => setDeleting(x)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ===== Apple Wallet 拟物层叠卡包总览态 ===== */
        <div className="apple-wallet-container">
          <div className="aw-stack-hint">
            <span>点击卡片抽出查看定级与权益</span>
            <span className="mono">{memberships.length} 张卡片</span>
          </div>
          <div
            className="apple-wallet-stack"
            style={{
              ["--card-count" as string]: memberships.length,
            }}
          >
            {memberships.map((m, idx) => (
              <WalletCard
                key={m.id}
                membership={m}
                stays={stays}
                isActive={false}
                isStacked={true}
                stackIndex={idx}
                totalStacked={memberships.length}
                onSelect={() => setActiveId(m.id)}
                onEdit={openEdit}
                onDelete={(x) => setDeleting(x)}
              />
            ))}
          </div>
        </div>
      )}

      {formOpen && (
        <>
          <div className="drawer-mask" onClick={() => setFormOpen(false)} />
          <form
            className="drawer"
            onSubmit={(e) => {
              e.preventDefault();
              upsertMembership(form);
              setFormOpen(false);
              toast(editing ? "已保存会籍修改" : "已添加常旅客计划");
            }}
          >
            <div className="drawer-head">
              <h2>{editing ? "编辑会籍" : "添加常旅客计划"}</h2>
              <button type="button" onClick={() => setFormOpen(false)} aria-label="关闭"><IconX /></button>
            </div>
            <div className="drawer-body">
              <div className="field">
                <label htmlFor="m-group">集团</label>
                <select id="m-group" value={form.group} disabled={!!editing}
                  onChange={(e) => {
                    const group = e.target.value as LoyaltyGroup;
                    setForm((f) => ({ ...f, group, tier: GROUP_TIERS[group][0]?.name ?? "" }));
                  }}>
                  {Object.entries(GROUP_META).map(([k, meta]) => (
                    <option key={k} value={k}>{meta.name}</option>
                  ))}
                </select>
              </div>
              {form.group === "other" && (
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="m-custom">集团名称</label>
                    <input id="m-custom" required value={form.customName || ""}
                      onChange={(e) => set("customName", e.target.value)} placeholder="例如：亚朵星球 / 香格里拉会" />
                  </div>
                  <div className="field">
                    <label htmlFor="m-color">主题色</label>
                    <input id="m-color" type="color" value={form.customColor || "#7a8499"}
                      onChange={(e) => set("customColor", e.target.value)} style={{ height: 38, padding: 4 }} />
                  </div>
                </div>
              )}
              <div className="field-row">
                <div className="field">
                  <label htmlFor="m-tier">当前等级</label>
                  {GROUP_TIERS[form.group].length > 0 ? (
                    <select id="m-tier" required value={form.tier} onChange={(e) => set("tier", e.target.value)}>
                      {/* 旧数据/匹配来的等级名不在内置表中时，注入为可选项，避免受控 select 值丢失 */}
                      {!GROUP_TIERS[form.group].some((t) => t.name === form.tier) && form.tier && (
                        <option value={form.tier}>{form.tier}（原值）</option>
                      )}
                      {GROUP_TIERS[form.group].map((t) => (
                        <option key={t.name} value={t.name}>
                          {t.en ? `${t.name} ${t.en}` : t.name}{t.nights > 0 ? ` (${t.nights}晚)` : ""}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input id="m-tier" required value={form.tier}
                      onChange={(e) => set("tier", e.target.value)} placeholder="钻石会员 DIAMOND" />
                  )}
                </div>
                <div className="field">
                  <label htmlFor="m-no">会员号（选填）</label>
                  <input id="m-no" value={form.memberNo || ""}
                    onChange={(e) => set("memberNo", e.target.value)} />
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="m-pts">积分余额</label>
                  <input id="m-pts" type="number" min={0} value={form.pointsBalance}
                    onChange={(e) => set("pointsBalance", Number(e.target.value) || 0)} />
                </div>
                <div className="field">
                  <label htmlFor="m-expiry">等级到期日（选填）</label>
                  <input id="m-expiry" type="date" value={form.tierExpiry || ""}
                    onChange={(e) => set("tierExpiry", e.target.value || undefined)} />
                </div>
              </div>
              {GROUP_TIERS[form.group].length > 0 ? (
                <div className="field">
                  <label>下一等级（自动按晚数计算）</label>
                  <div className="derived-tier">
                    {(() => {
                      const nt = nextTier(form.group, form.tier);
                      if (nt) return <>冲刺 <b>{nt.en ? `${nt.name} ${nt.en}` : nt.name}</b> · 需 <b>{nt.nights}</b> 晚</>;
                      // 未匹配（原值）时无法派生
                      if (!GROUP_TIERS[form.group].some((t) => t.name === form.tier)) return "选择内置等级后自动计算升级进度";
                      return "已是最高等级 ✓";
                    })()}
                  </div>
                </div>
              ) : (
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="m-target">冲刺目标（选填）</label>
                    <input id="m-target" value={form.targetTier || ""}
                      onChange={(e) => set("targetTier", e.target.value || undefined)} placeholder="钻石续级 / 升级钛金" />
                  </div>
                  <div className="field">
                    <label htmlFor="m-target-n">目标所需晚数</label>
                    <input id="m-target-n" type="number" min={0} value={form.targetNights}
                      onChange={(e) => set("targetNights", Number(e.target.value) || 0)} />
                  </div>
                </div>
              )}
              <div className="field">
                <label htmlFor="m-bonus">赠晚（信用卡等非入住晚数）</label>
                <input id="m-bonus" type="number" min={0} value={form.bonusNights}
                  onChange={(e) => set("bonusNights", Number(e.target.value) || 0)} />
                <div className="hint">定级进度 = 本年住宿晚数（自动统计）+ 赠晚</div>
              </div>
              <div className="field">
                <label>权益券 / 免房券</label>
                {form.certificates.map((c, i) => (
                  <div key={i} className="field-row" style={{ marginBottom: 8 }}>
                    <input value={c.name} placeholder="套房升级券"
                      onChange={(e) => {
                        const next = [...form.certificates];
                        next[i] = { ...next[i], name: e.target.value };
                        set("certificates", next);
                      }} />
                    <div style={{ display: "flex", gap: 6 }}>
                      <input type="date" value={c.expiry}
                        onChange={(e) => {
                          const next = [...form.certificates];
                          next[i] = { ...next[i], expiry: e.target.value };
                          set("certificates", next);
                        }} />
                      <button type="button" className="btn cert-remove-btn" aria-label="移除此券"
                        onClick={() => set("certificates", form.certificates.filter((_, j) => j !== i))}>
                        <IconX width={14} height={14} />
                      </button>
                    </div>
                  </div>
                ))}
                <button type="button" className="btn"
                  onClick={() => set("certificates", [...form.certificates, { name: "", expiry: dayjs().add(6, "month").format("YYYY-MM-DD") }])}>
                  <IconPlus width={12} height={12} /> 添加权益券
                </button>
              </div>
            </div>
            <div className="drawer-foot">
              <GlassButton
                type="button"
                material="tinted"
                size="md"
                className="border border-[var(--line-strong)] bg-[var(--surface-2)] text-[var(--text)]"
                onClick={() => setFormOpen(false)}
              >
                取消
              </GlassButton>
              <GlassButton
                type="submit"
                material="tinted"
                size="md"
                className="bg-[var(--btn-bg)] font-semibold text-[var(--btn-fg)]"
              >
                保存
              </GlassButton>
            </div>
          </form>
        </>
      )}

      <ConfirmDialog
        open={!!deleting}
        title="删除这个常旅客计划？"
        body={deleting ? `${deleting.group === "other" ? deleting.customName : GROUP_META[deleting.group]?.name || "其他"} 的会籍信息将被删除（住宿记录不受影响）。` : ""}
        confirmLabel="删除"
        danger
        onConfirm={() => { if (deleting) removeMembership(deleting.id); setDeleting(null); }}
        onCancel={() => setDeleting(null)}
      />
    </main>
  );
}
