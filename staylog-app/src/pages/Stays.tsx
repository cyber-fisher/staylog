import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import dayjs from "dayjs";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { useStaylog } from "../store/staylog";
import { isUpcoming, nightsOf, yearsWithData } from "../lib/stats";
import { repeatDraft } from "../lib/stayDraft";
import StayCard from "../components/StayCard";
import StayForm from "../components/StayForm";
import ImportPasteDialog from "../components/ImportPasteDialog";
import ConfirmDialog from "../components/ConfirmDialog";
import { toast } from "../components/Toast";
import EmptyState from "../components/EmptyState";
import type { LoyaltyGroup, Stay } from "../types";
import { GROUP_META } from "../types";
import { IconClipboard, IconPlus } from "../components/Icons";

const LS_KEY = "staylog.staysFilters.v1";

interface StaysFilters {
  q: string;
  group: "" | LoyaltyGroup;
  year: string;
}

function loadFilters(): StaysFilters | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const o = JSON.parse(raw) as Partial<StaysFilters>;
    return {
      q: String(o.q ?? ""),
      group: (o.group ?? "") as "" | LoyaltyGroup,
      year: String(o.year ?? ""),
    };
  } catch {
    return null;
  }
}

export default function Stays() {
  const stays = useStaylog((s) => s.stays);
  const addStay = useStaylog((s) => s.addStay);
  const updateStay = useStaylog((s) => s.updateStay);
  const removeStay = useStaylog((s) => s.removeStay);

  const [searchParams] = useSearchParams();
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"new" | "edit">("new");
  const [formInitial, setFormInitial] = useState<Stay | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [deleting, setDeleting] = useState<Stay | null>(null);
  const [q, setQ] = useState(() => searchParams.get("q") ?? loadFilters()?.q ?? "");
  const [groupFilter, setGroupFilter] = useState<"" | LoyaltyGroup>(
    () => loadFilters()?.group ?? ""
  );
  const [yearFilter, setYearFilter] = useState(() =>
    searchParams.get("filter") === "upcoming" ? "upcoming" : loadFilters()?.year ?? ""
  );

  useEffect(() => {
    const qp = searchParams.get("q");
    if (qp) setQ(qp);
    if (searchParams.get("filter") === "upcoming") setYearFilter("upcoming");
  }, [searchParams]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ q, group: groupFilter, year: yearFilter }));
    } catch {
      /* 隐私模式写不进去就静默 */
    }
  }, [q, groupFilter, yearFilter]);

  const years = useMemo(() => yearsWithData(stays), [stays]);
  const upcomingCount = useMemo(() => stays.filter(isUpcoming).length, [stays]);

  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return stays.filter((s) => {
      if (groupFilter && s.group !== groupFilter) return false;
      if (yearFilter === "upcoming") {
        if (!isUpcoming(s)) return false;
      } else if (yearFilter && String(dayjs(s.checkIn).year()) !== yearFilter) return false;
      if (kw) {
        const hay = `${s.hotelName} ${s.hotelNameEn || ""} ${s.city} ${s.country} ${s.brand} ${s.notes || ""} ${(s.tags || []).join(" ")}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [stays, q, groupFilter, yearFilter]);

  const byYear = useMemo(() => {
    const map = new Map<number, Stay[]>();
    for (const s of filtered) {
      const y = dayjs(s.checkIn).year();
      map.set(y, [...(map.get(y) || []), s]);
    }
    return [...map.entries()].sort((a, b) => b[0] - a[0]);
  }, [filtered]);

  const yearOptions = useMemo(() => {
    const list: { value: string; label: string }[] = [{ value: "all", label: "全部" }];
    if (upcomingCount > 0) list.push({ value: "upcoming", label: `即将 ${upcomingCount}` });
    for (const y of years) list.push({ value: String(y), label: String(y) });
    return list;
  }, [years, upcomingCount]);

  const groupOptions = useMemo(() => {
    const present = new Set(stays.map((s) => s.group));
    const list: { value: string; label: string }[] = [{ value: "all", label: "全部集团" }];
    for (const [k, m] of Object.entries(GROUP_META)) {
      if (present.has(k as LoyaltyGroup)) {
        list.push({ value: k, label: m.short });
      }
    }
    return list;
  }, [stays]);

  function openNew() {
    setFormMode("new");
    setFormInitial(null);
    setFormOpen(true);
  }
  function openEdit(stay: Stay) {
    setFormMode("edit");
    setFormInitial(stay);
    setFormOpen(true);
  }
  function openRepeat(src: Stay) {
    setFormMode("new");
    setFormInitial(repeatDraft(src));
    setFormOpen(true);
  }
  function openFromDraft(draft: Stay) {
    setFormMode("new");
    setFormInitial(draft);
    setPasteOpen(false);
    setFormOpen(true);
  }

  function save(stay: Stay) {
    if (formMode === "edit") updateStay(stay.id, stay);
    else addStay(stay);
    setFormOpen(false);
    setFormInitial(null);
    toast(formMode === "edit" ? "已保存修改" : "已新增记录");
  }
  function closeForm() {
    setFormOpen(false);
    setFormInitial(null);
  }

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1 className="serif">住宿记录</h1>
          <div className="sub">
            共 <span className="mono">{stays.length}</span> 条记录 ·{" "}
            <span className="mono">{stays.reduce((n, s) => n + nightsOf(s), 0)}</span> 晚
          </div>
        </div>
        <div className="head-actions">
          <GlassButton
            size="md"
            icon={<IconClipboard width={15} height={15} />}
            iconPosition="start"
            onClick={() => setPasteOpen(true)}
          >
            粘贴导入
          </GlassButton>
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

      {stays.length === 0 ? (
        <EmptyState onAdd={openNew} onImport={() => setPasteOpen(true)} />
      ) : (
        <>
          <div className="filter-bar">
            <input
              type="search"
              placeholder="搜索酒店、城市或备注…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="搜索住宿记录"
            />

            {yearOptions.length <= 5 ? (
              <GlassTabs
                aria-label="按年份筛选"
                size="md"
                value={yearFilter || "all"}
                onValueChange={(v) => setYearFilter(v === "all" ? "" : v)}
                options={yearOptions}
              />
            ) : (
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                aria-label="按年份筛选"
              >
                {yearOptions.map((o) => (
                  <option key={o.value} value={o.value === "all" ? "" : o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            )}

            {groupOptions.length > 2 &&
              (groupOptions.length <= 5 ? (
                <GlassTabs
                  aria-label="按集团筛选"
                  size="md"
                  value={groupFilter || "all"}
                  onValueChange={(v) => setGroupFilter(v === "all" ? "" : (v as LoyaltyGroup))}
                  options={groupOptions}
                />
              ) : (
                <select
                  value={groupFilter}
                  onChange={(e) => setGroupFilter(e.target.value as "" | LoyaltyGroup)}
                  aria-label="按集团筛选"
                >
                  {groupOptions.map((o) => (
                    <option key={o.value} value={o.value === "all" ? "" : o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ))}

            {(q || groupFilter || yearFilter) && (
              <GlassButton
                size="md"
                onClick={() => {
                  setQ("");
                  setGroupFilter("");
                  setYearFilter("");
                }}
              >
                重置（{filtered.length}）
              </GlassButton>
            )}
          </div>

          {byYear.length === 0 ? (
            <div className="card empty">
              <h2 className="serif">没有匹配的住宿记录</h2>
              <p>尝试更换关键字或清除筛选条件。</p>
            </div>
          ) : (
            byYear.map(([year, list]) => (
              <section key={year}>
                <div className="year-group">
                  <h3 className="serif mono">{year}</h3>
                  <span className="cnt">
                    {list.length} 次入住 · {list.reduce((n, s) => n + nightsOf(s), 0)} 晚
                  </span>
                  <div className="rule" />
                </div>
                {list.map((s) => (
                  <StayCard
                    key={s.id}
                    stay={s}
                    onEdit={openEdit}
                    onRepeat={openRepeat}
                    onDelete={(st) => setDeleting(st)}
                  />
                ))}
              </section>
            ))
          )}
        </>
      )}

      <StayForm open={formOpen} initial={formInitial} onSave={save} onClose={closeForm} />
      <ImportPasteDialog
        open={pasteOpen}
        onClose={() => setPasteOpen(false)}
        onApply={openFromDraft}
      />
      <ConfirmDialog
        open={!!deleting}
        title="删除这条住宿记录？"
        body={deleting ? `${deleting.hotelName} · ${deleting.checkIn}，删除后无法恢复。` : ""}
        confirmLabel="删除"
        danger
        onConfirm={() => {
          if (deleting) {
            removeStay(deleting.id);
            toast("已删除记录");
          }
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </main>
  );
}
