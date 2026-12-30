import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useStaylog } from "../store/staylog";
import {
  aggregateCities,
  nightsByGroup,
  nightsOf,
  stayedOnly,
  summarizeYear,
  yearsWithData,
} from "../lib/stats";
import EmptyState from "../components/EmptyState";
import { GROUP_META, type LoyaltyGroup } from "../types";
import { IconSparkle } from "../components/Icons";

function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export default function Stats() {
  const stays = useStaylog((s) => s.stays);
  const years = useMemo(() => yearsWithData(stays), [stays]);
  const currentYear = dayjs().year();

  // 监听 data-theme / data-palette 切换，确保切换深浅色与配色时图表配色即时更新
  const [themeTick, setThemeTick] = useState(0);
  useEffect(() => {
    const mo = new MutationObserver(() => setThemeTick((n) => n + 1));
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-palette"],
    });
    return () => mo.disconnect();
  }, []);

  const groupData = useMemo(() => {
    const byGroup = nightsByGroup(stays);
    return Object.entries(byGroup)
      .map(([g, nights]) => ({
        name: g === "other" ? "其他" : GROUP_META[g as LoyaltyGroup]?.name || "其他",
        nights,
        color: cssVar(GROUP_META[g as LoyaltyGroup]?.cssVar || "--other"),
      }))
      .sort((a, b) => b.nights - a.nights);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stays, themeTick]);

  const yearlyTrend = useMemo(
    () =>
      [...years].sort((a, b) => a - b).map((y) => {
        const sum = summarizeYear(stays, y);
        return {
          year: String(y),
          nights: sum.nights,
          spend: sum.spendCny,
          avg: sum.avgRateCny || 0,
        };
      }),
    [stays, years]
  );

  const cities = useMemo(() => aggregateCities(stays).slice(0, 8), [stays]);
  const maxCityNights = Math.max(1, ...cities.map((c) => c.nights));

  const ratingDist = useMemo(() => {
    const bins = [0, 0, 0, 0, 0];
    for (const s of stayedOnly(stays)) {
      if (s.rating != null) bins[Math.min(4, Math.max(0, Math.floor(s.rating) - 1))] += 1;
    }
    return bins.map((n, i) => ({ star: `${i + 1}★`, count: n }));
  }, [stays]);

  const pointsEfficiency = useMemo(() => {
    const rated = stayedOnly(stays).filter(
      (s) => s.rate && s.currency === "CNY" && s.pointsEarned
    );
    if (!rated.length) return null;
    const pts = rated.reduce((n, s) => n + (s.pointsEarned || 0), 0);
    const spend = rated.reduce((n, s) => n + (s.rate || 0) * nightsOf(s), 0);
    return Math.round((pts / spend) * 10) / 10;
  }, [stays]);

  const [showRest, setShowRest] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setShowRest(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  if (stays.length === 0) {
    return (
      <main className="page">
        <div className="page-head">
          <h1 className="serif">统计分析</h1>
        </div>
        <EmptyState />
      </main>
    );
  }

  const tooltipStyle = {
    background: "var(--surface)",
    border: "1px solid var(--line-strong)",
    borderRadius: 10,
    fontSize: 13,
    color: "var(--text)",
  };

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1 className="serif">统计分析</h1>
          <div className="sub">
            共 <span className="mono">{stays.length}</span> 条记录，跨越{" "}
            <span className="mono">{years.length}</span> 个年份
          </div>
        </div>
        <GlassButton
          asChild
          material="tinted"
          size="md"
          icon={<IconSparkle width={15} height={15} />}
          iconPosition="start"
          className="bg-[var(--btn-bg)] font-semibold text-[var(--btn-fg)]"
        >
          <Link to={`/stats/wrapped/${currentYear}`} style={{ textDecoration: "none" }}>
            查看 {currentYear} 年度总结
          </Link>
        </GlassButton>
      </div>

      <div className="charts-2col" style={{ marginBottom: 16 }}>
        <div className="card chart-card">
          <div className="t" style={{ fontSize: "var(--text-sm)", letterSpacing: "0.02em" }}>
            集团分布（按晚数）
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={groupData}
                dataKey="nights"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={88}
                paddingAngle={3}
                strokeWidth={0}
                isAnimationActive={false}
              >
                {groupData.map((d) => (
                  <Cell key={d.name} fill={d.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} 晚`]} />
            </PieChart>
          </ResponsiveContainer>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "6px 16px",
              justifyContent: "center",
              paddingBottom: 8,
            }}
          >
            {groupData.map((d) => (
              <span
                key={d.name}
                style={{
                  fontSize: 13,
                  color: "var(--muted)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <i
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: d.color,
                    display: "inline-block",
                  }}
                />
                {d.name} <span className="mono">{d.nights}</span> 晚
              </span>
            ))}
          </div>
        </div>

        <div className="card chart-card">
          <div className="t" style={{ fontSize: "var(--text-sm)", letterSpacing: "0.02em" }}>
            历年住宿晚数
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={yearlyTrend} barSize={42}>
              <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" stroke="var(--faint)" fontSize={13} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--faint)" fontSize={13} tickLine={false} axisLine={false} width={32} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(v) => [`${v} 晚`, "晚数"]}
                cursor={{ fill: "var(--surface-2)" }}
              />
              <Bar dataKey="nights" fill="var(--brass)" radius={[6, 6, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {showRest ? (
        <div className="charts-2col" style={{ marginBottom: 16 }}>
          <div className="card chart-card">
            <div className="t" style={{ fontSize: "var(--text-sm)", letterSpacing: "0.02em" }}>
              历年支出与均价（CNY）
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={yearlyTrend}>
                <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="year" stroke="var(--faint)" fontSize={13} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="var(--faint)"
                  fontSize={13}
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tickFormatter={(v) => `¥${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v, name) => [
                    `¥${Number(v ?? 0).toLocaleString()}`,
                    name === "spend" ? "总支出" : "日均房价",
                  ]}
                />
                <Line type="monotone" dataKey="spend" stroke="var(--brass)" strokeWidth={2.2} dot={{ r: 3.5 }} isAnimationActive={false} />
                <Line type="monotone" dataKey="avg" stroke="var(--good)" strokeWidth={1.8} strokeDasharray="5 3" dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card chart-card">
            <div className="t" style={{ fontSize: "var(--text-sm)", letterSpacing: "0.02em" }}>
              个人评分分布
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={ratingDist} barSize={36}>
                <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="star" stroke="var(--faint)" fontSize={13} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} stroke="var(--faint)" fontSize={13} tickLine={false} axisLine={false} width={32} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v) => [`${v} 次`]}
                  cursor={{ fill: "var(--surface-2)" }}
                />
                <Bar dataKey="count" fill="var(--brass)" radius={[6, 6, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="charts-2col" style={{ marginBottom: 16 }} aria-hidden>
          <div className="card chart-card" style={{ height: 288 }} />
          <div className="card chart-card" style={{ height: 288 }} />
        </div>
      )}

      <div className="charts-2col">
        <div className="card chart-card" style={{ paddingBottom: 18 }}>
          <div className="t" style={{ fontSize: "var(--text-sm)", letterSpacing: "0.02em" }}>
            城市排行（按晚数）
          </div>
          <div className="rank-list">
            {cities.map((c, i) => (
              <div key={c.city} className="rank-row">
                <span className="idx mono">{i + 1}</span>
                <span>{c.city}</span>
                <div className="bar-bg">
                  <i style={{ width: `${(c.nights / maxCityNights) * 100}%` }} />
                </div>
                <span className="val mono">{c.nights} 晚</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card chart-card" style={{ paddingBottom: 18 }}>
          <div className="t" style={{ fontSize: "var(--text-sm)", letterSpacing: "0.02em" }}>
            积分获取效率
          </div>
          {pointsEfficiency != null ? (
            <div style={{ padding: "20px 0", textAlign: "center" }}>
              <div className="mono" style={{ fontSize: 44, fontWeight: 700, color: "var(--brass)" }}>
                {pointsEfficiency}
              </div>
              <div style={{ color: "var(--muted)", fontSize: 13 }}>
                积分 / 每元房费（仅统计 CNY 现金房）
              </div>
              <div style={{ color: "var(--faint)", fontSize: 13, marginTop: 8 }}>
                含会籍加成与促销，数值越高回血越好
              </div>
            </div>
          ) : (
            <div style={{ padding: "30px 0", textAlign: "center", color: "var(--faint)", fontSize: 13 }}>
              录入房价与获得积分后可计算
            </div>
          )}
          <div style={{ borderTop: "1px solid var(--line)", paddingTop: 14, marginTop: 6 }}>
            <div className="t" style={{ fontSize: "var(--text-sm)", letterSpacing: "0.02em" }}>
              往年总结
            </div>
            <div className="flex flex-wrap gap-2.5">
              {years.map((y) => (
                <GlassButton key={y} asChild size="md">
                  <Link to={`/stats/wrapped/${y}`} style={{ textDecoration: "none" }}>
                    {y} 年度总结
                  </Link>
                </GlassButton>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
