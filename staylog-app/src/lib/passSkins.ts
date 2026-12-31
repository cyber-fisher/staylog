import type { LoyaltyGroup } from "../types";

export type BrandPreset = Exclude<LoyaltyGroup, "other"> | "custom";

export interface PassSkinInfo {
  skinClass: string;
  isLight: boolean;
  tierEnFallback: string;
}

/** 按内置集团直接映射到官方卡面模板（不再通过自定义名称正则猜测） */
export function brandPresetOf(group: LoyaltyGroup): BrandPreset {
  return group === "other" ? "custom" : group;
}

/** 解析各品牌官方等级卡面皮肤与明暗文字极性 */
export function resolvePassSkin(preset: BrandPreset, tierName: string): PassSkinInfo {
  const t = (tierName || "").toLowerCase();

  if (preset === "hilton") {
    if (t.includes("曜钻") || t.includes("reserve") || t.includes("diamond+")) {
      return { skinClass: "skin-hh-reserve", isLight: false, tierEnFallback: "DIAMOND RESERVE" };
    }
    if (t.includes("钻石") || t.includes("diamond")) {
      return { skinClass: "skin-hh-diamond", isLight: false, tierEnFallback: "DIAMOND" };
    }
    if (t.includes("金") || t.includes("gold")) {
      return { skinClass: "skin-hh-gold", isLight: true, tierEnFallback: "GOLD" };
    }
    if (t.includes("银") || t.includes("silver")) {
      return { skinClass: "skin-hh-silver", isLight: true, tierEnFallback: "SILVER" };
    }
    return { skinClass: "skin-hh-member", isLight: false, tierEnFallback: "MEMBER" };
  }

  if (preset === "huazhu") {
    if (t.includes("铂金") || t.includes("platinum")) {
      return { skinClass: "skin-hz-plat", isLight: false, tierEnFallback: "PLATINUM" };
    }
    if (t.includes("金") || t.includes("gold")) {
      return { skinClass: "skin-hz-gold", isLight: true, tierEnFallback: "GOLD" };
    }
    if (t.includes("银") || t.includes("silver")) {
      return { skinClass: "skin-hz-silver", isLight: true, tierEnFallback: "SILVER" };
    }
    return { skinClass: "skin-hz-star", isLight: false, tierEnFallback: "STAR" };
  }

  if (preset === "marriott") {
    if (t.includes("大使") || t.includes("ambassador")) {
      return { skinClass: "skin-mb-ambassador", isLight: false, tierEnFallback: "AMBASSADOR" };
    }
    if (t.includes("钛金") || t.includes("titanium")) {
      return { skinClass: "skin-mb-titanium", isLight: false, tierEnFallback: "TITANIUM" };
    }
    if (t.includes("白金") || t.includes("铂金") || t.includes("platinum")) {
      return { skinClass: "skin-mb-platinum", isLight: false, tierEnFallback: "PLATINUM" };
    }
    if (t.includes("金") || t.includes("gold")) {
      return { skinClass: "skin-mb-gold", isLight: true, tierEnFallback: "GOLD" };
    }
    if (t.includes("银") || t.includes("silver")) {
      return { skinClass: "skin-mb-silver", isLight: true, tierEnFallback: "SILVER" };
    }
    return { skinClass: "skin-mb-member", isLight: false, tierEnFallback: "MEMBER" };
  }

  if (preset === "hyatt") {
    if (t.includes("环球") || t.includes("globalist")) {
      return { skinClass: "skin-hy-globalist", isLight: false, tierEnFallback: "GLOBALIST" };
    }
    if (t.includes("冒险") || t.includes("explorist")) {
      return { skinClass: "skin-hy-explorist", isLight: false, tierEnFallback: "EXPLORIST" };
    }
    if (t.includes("探索") || t.includes("discoverist")) {
      return { skinClass: "skin-hy-discoverist", isLight: false, tierEnFallback: "DISCOVERIST" };
    }
    return { skinClass: "skin-hy-member", isLight: false, tierEnFallback: "MEMBER" };
  }

  if (preset === "ihg") {
    if (t.includes("钻石") || t.includes("diamond")) {
      return { skinClass: "skin-ihg-diamond", isLight: false, tierEnFallback: "DIAMOND" };
    }
    if (t.includes("白金") || t.includes("铂金") || t.includes("platinum")) {
      return { skinClass: "skin-ihg-platinum", isLight: false, tierEnFallback: "PLATINUM" };
    }
    if (t.includes("金") || t.includes("gold")) {
      return { skinClass: "skin-ihg-gold", isLight: true, tierEnFallback: "GOLD" };
    }
    if (t.includes("银") || t.includes("silver")) {
      return { skinClass: "skin-ihg-silver", isLight: true, tierEnFallback: "SILVER" };
    }
    return { skinClass: "skin-ihg-club", isLight: false, tierEnFallback: "CLUB" };
  }

  if (preset === "accor") {
    if (t.includes("钻石") || t.includes("diamond")) {
      return { skinClass: "skin-ac-elite", isLight: false, tierEnFallback: "DIAMOND" };
    }
    if (t.includes("白金") || t.includes("铂金") || t.includes("platinum")) {
      return { skinClass: "skin-ac-elite", isLight: false, tierEnFallback: "PLATINUM" };
    }
    if (t.includes("金") || t.includes("gold")) {
      return { skinClass: "skin-ac-gold", isLight: true, tierEnFallback: "GOLD" };
    }
    if (t.includes("银") || t.includes("silver")) {
      return { skinClass: "skin-ac-silver", isLight: true, tierEnFallback: "SILVER" };
    }
    return { skinClass: "skin-ac-classic", isLight: false, tierEnFallback: "CLASSIC" };
  }

  return { skinClass: "skin-custom", isLight: false, tierEnFallback: "MEMBER" };
}

export interface BrandBackMeta {
  site: string;
  concierge: string;
  holoMark: string;
}

/** 实体卡背面品牌礼宾信息与全息防伪标字样 */
export const BRAND_BACK_META: Record<BrandPreset, BrandBackMeta> = {
  hilton: { site: "hilton.com", concierge: "希尔顿荣誉客会礼宾", holoMark: "HH" },
  huazhu: { site: "hworld.com", concierge: "华住会 4008-121-121", holoMark: "华住" },
  marriott: { site: "marriott.com", concierge: "万豪旅享家礼宾", holoMark: "MB" },
  hyatt: { site: "hyatt.com", concierge: "凯悦天地会员专线", holoMark: "HY" },
  ihg: { site: "ihg.com", concierge: "洲际优悦会服务", holoMark: "IHG" },
  accor: { site: "all.accor.com", concierge: "雅高心悦界礼宾", holoMark: "ALL" },
  custom: { site: "STAYLOG", concierge: "常旅客实体卡档案", holoMark: "SL" },
};

/** 生成与会员号/ID 绑定的确定性 Code-128 风格条形码 SVG 条纹（viewBox: 0 0 220 34） */
export function generateBarcodeBars(seed: string): { x: number; w: number }[] {
  let h = 2166136261;
  const s = seed || "STAYLOG";
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const next = () => {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    return h;
  };

  const bars: { x: number; w: number }[] = [];
  const barWidths = [1.5, 2.5, 4];
  const gapWidths = [1.5, 2.5, 3.5];

  // 起始保护条
  let x = 6;
  bars.push({ x, w: 2 });
  x += 3.5;
  bars.push({ x, w: 1.5 });
  x += 3.5;

  // 主体数据条纹
  const limit = 204;
  while (x < limit) {
    const bw = barWidths[next() % barWidths.length];
    if (x + bw > limit) break;
    bars.push({ x: Number(x.toFixed(1)), w: bw });
    x += bw + gapWidths[next() % gapWidths.length];
  }

  // 结束保护条
  const stopX = Math.min(206, Number(x.toFixed(1)));
  bars.push({ x: stopX, w: 1.5 });
  bars.push({ x: Number((stopX + 3.5).toFixed(1)), w: 2.5 });

  return bars;
}
