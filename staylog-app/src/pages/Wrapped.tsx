import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassCounter } from "@/components/liquid-glass/glass-counter";
import { useStaylog } from "../store/staylog";
import {
  distanceKm,
  aggregateCities,
  staysInYear,
  summarizeYear,
  topGroupInYear,
} from "../lib/stats";
import { renderShareCard } from "../lib/shareCard";
import { IconDownload, IconX } from "../components/Icons";

function SlideBackdrop() {
  return (
    <>
      <div aria-hidden="true" className="horizon-orb horizon-orb-a" />
      <div aria-hidden="true" className="horizon-orb horizon-orb-b" />
      <div aria-hidden="true" className="horizon-grid" />
    </>
  );
}

export default function Wrapped() {
  const { year: yearParam } = useParams();
  const year = Number(yearParam) || dayjs().year();
  const stays = useStaylog((s) => s.stays);

  const inYear = useMemo(() => staysInYear(stays, year), [stays, year]);
  const summary = useMemo(() => summarizeYear(stays, year), [stays, year]);
  const topBrand = useMemo(() => topGroupInYear(stays, year), [stays, year]);

  const highest = useMemo(
    () =>
      [...inYear]
        .filter((s) => s.rate && s.currency === "CNY")
        .sort((a, b) => (b.rate || 0) - (a.rate || 0))[0] || null,
    [inYear]
  );

  const farthest = useMemo(() => {
    const cities = aggregateCities(inYear).filter((c) => c.lat != null);
    if (cities.length < 2) return null;
    const home = cities[0];
    let best: { city: string; km: number } | null = null;
    for (const c of cities.slice(1)) {
      const km = distanceKm(home.lat!, home.lng!, c.lat!, c.lng!);
      if (!best || km > best.km) best = { city: c.city, km };
    }
    return best;
  }, [inYear]);

  const bestRated = useMemo(
    () =>
      [...inYear]
        .filter((s) => s.rating != null)
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))[0] || null,
    [inYear]
  );

  const [shareState, setShareState] = useState<"idle" | "rendering" | "error">("idle");

  async function saveShareCard() {
    setShareState("rendering");
    try {
      const blob = await renderShareCard({
        year,
        nights: summary.nights,
        cities: summary.cities,
        countries: summary.countries,
        hotels: summary.hotels,
        pointsEarned: summary.pointsEarned,
        topCities: aggregateCities(inYear)
          .slice(0, 5)
          .map((c) => ({ city: c.city, nights: c.nights })),
        topGroupName: topBrand?.name ?? null,
        topGroupNights: topBrand?.nights ?? 0,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `staylog-wrapped-${year}.png`;
      a.click();
      URL.revokeObjectURL(url);
      setShareState("idle");
    } catch {
      setShareState("error");
    }
  }

  const exitButton = (
    <div className="wrapped-exit">
      <GlassButton
        asChild
        size="md"
        icon={<IconX width={15} height={15} />}
        iconPosition="start"
      >
        <Link to="/stats" style={{ textDecoration: "none" }}>
          退出
        </Link>
      </GlassButton>
    </div>
  );

  if (inYear.length === 0) {
    return (
      <div className="wrapped">
        {exitButton}
        <div className="wrapped-card">
          <SlideBackdrop />
          <GlassCard
            surface="frosted"
            tintAmount="default"
            className="flex w-full max-w-[560px] flex-col items-center gap-4 rounded-[32px] p-10"
          >
            <div className="headline serif">{year} 年还没有住宿记录</div>
            <GlassButton
              asChild
              material="tinted"
              size="md"
              className="bg-[var(--btn-bg)] font-semibold text-[var(--btn-fg)]"
            >
              <Link to="/stays" style={{ textDecoration: "none" }}>
                去记录第一晚
              </Link>
            </GlassButton>
          </GlassCard>
        </div>
      </div>
    );
  }

  return (
    <div className="wrapped">
      {exitButton}

      <div className="wrapped-card">
        <SlideBackdrop />
        <GlassCard
          surface="frosted"
          tintAmount="default"
          className="flex w-full max-w-[600px] flex-col items-center gap-4 rounded-[32px] p-10 sm:p-12"
        >
          <div className="headline serif">这一年，你在别处醒来的日子</div>
          <div className="sub">向下滚动，回看 {year} 年的每一晚</div>
        </GlassCard>
      </div>

      <div className="wrapped-card">
        <SlideBackdrop />
        <GlassCard
          surface="frosted"
          tintAmount="default"
          className="flex w-full max-w-[600px] flex-col items-center gap-3 rounded-[32px] p-10 sm:p-12"
        >
          <div className="big mono serif">
            <GlassCounter value={summary.nights} />
          </div>
          <div className="headline serif">晚不在家的夜</div>
          <div className="sub">
            {summary.nights >= 60
              ? "超过两个月在路上，这是常旅客的一年。"
              : summary.nights >= 30
                ? "整整一个月的异乡夜晚。"
                : "每一晚都是一段新的记忆。"}
          </div>
        </GlassCard>
      </div>

      <div className="wrapped-card">
        <SlideBackdrop />
        <GlassCard
          surface="frosted"
          tintAmount="default"
          className="flex w-full max-w-[600px] flex-col items-center gap-3 rounded-[32px] p-10 sm:p-12"
        >
          <div className="big mono serif">
            <GlassCounter value={summary.cities} />
          </div>
          <div className="headline serif">
            座城市 · {summary.countries} 个国家/地区
          </div>
          {summary.newCities.length > 0 && (
            <div className="pill-row">
              {summary.newCities.slice(0, 8).map((c) => (
                <span key={c}>首访 {c}</span>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {topBrand && (
        <div className="wrapped-card">
          <SlideBackdrop />
          <GlassCard
            surface="frosted"
            tintAmount="default"
            className="flex w-full max-w-[600px] flex-col items-center gap-3 rounded-[32px] p-10 sm:p-12"
          >
            <div className="sub">最常入住</div>
            <div className="headline serif">{topBrand.name}</div>
            <div className="big mono serif">
              <GlassCounter value={topBrand.nights} />
            </div>
            <div className="sub">晚 · 忠诚度拉满的一年</div>
          </GlassCard>
        </div>
      )}

      {highest && (
        <div className="wrapped-card">
          <SlideBackdrop />
          <GlassCard
            surface="frosted"
            tintAmount="default"
            className="flex w-full max-w-[600px] flex-col items-center gap-3 rounded-[32px] p-10 sm:p-12"
          >
            <div className="sub">最高房价的一晚</div>
            <div className="headline serif">{highest.hotelName}</div>
            <div className="big mono serif">¥{(highest.rate || 0).toLocaleString()}</div>
            <div className="sub">
              {highest.city} · {dayjs(highest.checkIn).format("M月D日")}
              {highest.roomType ? ` · ${highest.roomType}` : ""}
            </div>
          </GlassCard>
        </div>
      )}

      {farthest && (
        <div className="wrapped-card">
          <SlideBackdrop />
          <GlassCard
            surface="frosted"
            tintAmount="default"
            className="flex w-full max-w-[600px] flex-col items-center gap-3 rounded-[32px] p-10 sm:p-12"
          >
            <div className="sub">最远的一晚</div>
            <div className="headline serif">{farthest.city}</div>
            <div className="big mono serif">{farthest.km.toLocaleString()}</div>
            <div className="sub">公里之外的枕头</div>
          </GlassCard>
        </div>
      )}

      {bestRated && (
        <div className="wrapped-card">
          <SlideBackdrop />
          <GlassCard
            surface="frosted"
            tintAmount="default"
            className="flex w-full max-w-[600px] flex-col items-center gap-3 rounded-[32px] p-10 sm:p-12"
          >
            <div className="sub">你的年度最爱</div>
            <div className="headline serif">{bestRated.hotelName}</div>
            <div className="big mono serif">★ {bestRated.rating}</div>
            {bestRated.notes && <div className="sub">“{bestRated.notes}”</div>}
          </GlassCard>
        </div>
      )}

      <div className="wrapped-card">
        <SlideBackdrop />
        <GlassCard
          surface="frosted"
          tintAmount="default"
          className="flex w-full max-w-[600px] flex-col items-center gap-4 rounded-[32px] p-10 sm:p-12"
        >
          <div className="big mono serif">
            <GlassCounter value={summary.pointsEarned} />
          </div>
          <div className="headline serif">分入账</div>
          <div className="sub">下一次免费住宿正在路上。{year + 1} 年，继续在路上见。</div>
          <div className="wrapped-cta">
            <GlassButton
              material="tinted"
              size="md"
              disabled={shareState === "rendering"}
              icon={<IconDownload width={15} height={15} />}
              iconPosition="start"
              className="bg-[var(--btn-bg)] font-semibold text-[var(--btn-fg)]"
              onClick={saveShareCard}
            >
              {shareState === "rendering" ? "生成中…" : "保存分享图"}
            </GlassButton>
            <GlassButton asChild size="md">
              <Link to="/stats" style={{ textDecoration: "none" }}>
                回到统计
              </Link>
            </GlassButton>
          </div>
          {shareState === "error" && (
            <div className="sub" style={{ color: "var(--danger)" }}>
              生成失败，请重试。
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
