import { useMemo, useState } from "react";
import dayjs from "dayjs";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { GlassCounter } from "@/components/liquid-glass/glass-counter";
import { useStaylog } from "../store/staylog";
import { monthlyNights, stayedOnly, summarizeYear, yearsWithData } from "../lib/stats";
import { repeatDraft } from "../lib/stayDraft";
import StayCard from "../components/StayCard";
import StayForm from "../components/StayForm";
import EmptyState from "../components/EmptyState";
import ImportPasteDialog from "../components/ImportPasteDialog";
import UpcomingTrip from "../components/UpcomingTrip";
import type { Stay } from "../types";
import { IconPlus } from "../components/Icons";

const MONTH_LABELS = ["1月","2月","3月","4月","5月","6月","7月","8月","9月","10月","11月","12月"];

export default function Dashboard() {
  const stays = useStaylog((s) => s.stays);
  const addStay = useStaylog((s) => s.addStay);
  const [formOpen, setFormOpen] = useState(false);
  const [formInitial, setFormInitial] = useState<Stay | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const currentYear = dayjs().year();

  const years = useMemo(() => {
    const ys = yearsWithData(stays);
    return ys.includes(currentYear) ? ys : [currentYear, ...ys];
  }, [stays, currentYear]);
  const [year, setYear] = useState(currentYear);

  const summary = useMemo(() => summarizeYear(stays, year), [stays, year]);
  const months = useMemo(() => monthlyNights(stays, year), [stays, year]);
  const maxMonth = Math.max(1, ...months);
  const recent = useMemo(() => stayedOnly(stays).slice(0, 5), [stays]);

  function openNew() {
    setFormInitial(null);
    setFormOpen(true);
  }
  function openRepeat(src: Stay) {
    setFormInitial(repeatDraft(src));
    setFormOpen(true);
  }
  function handleSave(s: Stay) {
    addStay(s);
    setFormOpen(false);
    setFormInitial(null);
  }
  function handleClose() {
    setFormOpen(false);
    setFormInitial(null);
  }

  if (stays.length === 0) {
    return (
      <main className="page">
        <EmptyState onAdd={openNew} onImport={() => setPasteOpen(true)} />
        <StayForm open={formOpen} initial={formInitial} onSave={handleSave} onClose={handleClose} />
        <ImportPasteDialog
          open={pasteOpen}
          onClose={() => setPasteOpen(false)}
          onApply={(draft) => {
            setPasteOpen(false);
            setFormInitial(draft);
            setFormOpen(true);
          }}
        />
      </main>
    );
  }

  const shownYears = years.slice(0, 5);

  return (
    <main className="page">
      <section className="horizon-stage">
        {/* 真实 DOM 光学背景层，供 WebGL2 GlassCard / GlassTabs / GlassButton 真实折射 */}
        <div aria-hidden="true" className="horizon-orb horizon-orb-a" />
        <div aria-hidden="true" className="horizon-orb horizon-orb-b" />
        <div aria-hidden="true" className="horizon-orb horizon-orb-c" />
        <div aria-hidden="true" className="horizon-grid" />

        <div className="horizon-head">
          <div>
            <h1 className="serif">
              {year === currentYear ? "今年" : `${year}年`}住了{" "}
              <span className="mono" style={{ color: "var(--gold)" }}>
                <GlassCounter value={summary.nights} />
              </span>{" "}
              晚
            </h1>
            <div className="horizon-sub">
              {dayjs().format("YYYY年M月D日")} · 仅统计已住行程
            </div>
          </div>

          <div className="horizon-controls">
            {shownYears.length > 1 && (
              <GlassTabs
                aria-label="选择年份"
                size="md"
                surface="frosted"
                value={String(year)}
                onValueChange={(v) => setYear(Number(v))}
                options={shownYears.map((y) => ({ value: String(y), label: String(y) }))}
              />
            )}
            <GlassButton
              material="tinted"
              size="md"
              icon={<IconPlus width={15} height={15} />}
              iconPosition="start"
              className="bg-[var(--btn-bg)] font-semibold text-[var(--btn-fg)]"
              onClick={openNew}
            >
              新增记录
            </GlassButton>
          </div>
        </div>

        <UpcomingTrip stays={stays} />

        <div className="stats-glass-grid">
          <GlassCard surface="frosted" tintAmount="default" className="stat-glass rounded-[22px] p-4 sm:p-5">
            <div className="k">住宿晚数</div>
            <div className="v mono">
              <GlassCounter value={summary.nights} />
              <small>晚</small>
            </div>
          </GlassCard>

          <GlassCard surface="frosted" tintAmount="default" className="stat-glass rounded-[22px] p-4 sm:p-5">
            <div className="k">入住酒店</div>
            <div className="v mono">
              <GlassCounter value={summary.hotels} />
              <small>家</small>
            </div>
          </GlassCard>

          <GlassCard surface="frosted" tintAmount="default" className="stat-glass rounded-[22px] p-4 sm:p-5">
            <div className="k">到访城市</div>
            <div className="v mono">
              <GlassCounter value={summary.cities} />
              <small>座</small>
            </div>
            {summary.newCities.length > 0 && (
              <div className="d">新增 {summary.newCities.length} 座</div>
            )}
          </GlassCard>

          <GlassCard surface="frosted" tintAmount="default" className="stat-glass rounded-[22px] p-4 sm:p-5">
            <div className="k">国家或地区</div>
            <div className="v mono">
              <GlassCounter value={summary.countries} />
            </div>
            {summary.newCountries.length > 0 && (
              <div className="d">新增 {summary.newCountries.length} 个</div>
            )}
          </GlassCard>

          <GlassCard surface="frosted" tintAmount="default" className="stat-glass rounded-[22px] p-4 sm:p-5">
            <div className="k">获得积分</div>
            <div className="v mono">
              <GlassCounter value={summary.pointsEarned} />
            </div>
          </GlassCard>

          <GlassCard surface="frosted" tintAmount="default" className="stat-glass rounded-[22px] p-4 sm:p-5">
            <div className="k">住宿支出</div>
            <div className="v mono">
              ¥<GlassCounter value={summary.spendCny} />
            </div>
            {summary.avgRateCny != null && (
              <div className="d neg">日均 ¥{summary.avgRateCny}</div>
            )}
          </GlassCard>
        </div>
      </section>

      <div className="card chart-card" style={{ marginBottom: 38 }}>
        <div className="t" style={{ fontSize: "var(--text-sm)", letterSpacing: "0.02em" }}>
          {year} 年月度住宿晚数
        </div>
        <div className="bars" style={{ height: 108 }}>
          {months.map((n, i) => (
            <div
              key={i}
              className="bar"
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                height: "100%",
                justifyContent: "flex-end",
              }}
            >
              <div className="n mono" style={{ fontSize: 13, color: "var(--muted)" }}>
                {n || ""}
              </div>
              <i
                style={{
                  display: "block",
                  width: "100%",
                  maxWidth: 40,
                  borderRadius: "6px 6px 0 0",
                  minHeight: 3,
                  height: `${Math.max(3, (n / maxMonth) * 100)}%`,
                  background:
                    n > 0
                      ? "linear-gradient(180deg,var(--gold),color-mix(in srgb,var(--gold) 38%,transparent))"
                      : "var(--surface-2)",
                }}
              />
              <b style={{ fontSize: 13, color: "var(--faint)", fontWeight: 400 }}>
                {MONTH_LABELS[i]}
              </b>
            </div>
          ))}
        </div>
      </div>

      <section>
        <div className="sec-head">
          <h2 className="serif">近期入住</h2>
          <div className="rule" />
        </div>
        {recent.map((s: Stay) => (
          <StayCard key={s.id} stay={s} onRepeat={openRepeat} />
        ))}
      </section>

      <StayForm open={formOpen} initial={formInitial} onSave={handleSave} onClose={handleClose} />
    </main>
  );
}
