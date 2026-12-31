import type { LoyaltyGroup } from "../types";
import { GROUP_BRANDS } from "../types";

export interface BrandMatch {
  group: LoyaltyGroup;
  brand: string;
}

/**
 * 品牌别名表：把常见的英文名 / 简称 / 异写映射到 GROUP_BRANDS 里的规范中文品牌名。
 * 键会与酒店名做包含匹配（大小写不敏感）。
 */
const BRAND_ALIASES: Record<string, { group: LoyaltyGroup; brand: string }> = {
  // 希尔顿
  conrad: { group: "hilton", brand: "康莱德" },
  康莱德: { group: "hilton", brand: "康莱德" },
  "waldorf astoria": { group: "hilton", brand: "华尔道夫" },
  waldorf: { group: "hilton", brand: "华尔道夫" },
  华尔道夫: { group: "hilton", brand: "华尔道夫" },
  doubletree: { group: "hilton", brand: "希尔顿逸林" },
  希尔顿逸林: { group: "hilton", brand: "希尔顿逸林" },
  逸林: { group: "hilton", brand: "希尔顿逸林" },
  "garden inn": { group: "hilton", brand: "希尔顿花园" },
  希尔顿花园: { group: "hilton", brand: "希尔顿花园" },
  canopy: { group: "hilton", brand: "嘉悦里" },
  嘉悦里: { group: "hilton", brand: "嘉悦里" },
  hampton: { group: "hilton", brand: "汉普顿" },
  欢朋: { group: "hilton", brand: "汉普顿" },
  hilton: { group: "hilton", brand: "希尔顿" },
  希尔顿: { group: "hilton", brand: "希尔顿" },
  // 华住会
  禧玥: { group: "huazhu", brand: "禧玥" },
  花间堂: { group: "huazhu", brand: "花间堂" },
  美爵: { group: "huazhu", brand: "美爵" },
  美居: { group: "huazhu", brand: "美居" },
  mercure: { group: "huazhu", brand: "美居" },
  诺富特: { group: "huazhu", brand: "诺富特" },
  novotel: { group: "huazhu", brand: "诺富特" },
  施柏阁: { group: "huazhu", brand: "施柏阁" },
  steigenberger: { group: "huazhu", brand: "施柏阁" },
  全季: { group: "huazhu", brand: "全季" },
  "ji hotel": { group: "huazhu", brand: "全季" },
  桔子水晶: { group: "huazhu", brand: "桔子水晶" },
  "crystal orange": { group: "huazhu", brand: "桔子水晶" },
  桔子: { group: "huazhu", brand: "桔子" },
  orange: { group: "huazhu", brand: "桔子" },
  漫心: { group: "huazhu", brand: "漫心" },
  宜必思: { group: "huazhu", brand: "宜必思" },
  ibis: { group: "huazhu", brand: "宜必思" },
  星程: { group: "huazhu", brand: "星程" },
  starway: { group: "huazhu", brand: "星程" },
  汉庭: { group: "huazhu", brand: "汉庭" },
  hanting: { group: "huazhu", brand: "汉庭" },
  怡莱: { group: "huazhu", brand: "怡莱" },
  海友: { group: "huazhu", brand: "海友" },
  citigo: { group: "huazhu", brand: "CitiGO" },
  zleep: { group: "huazhu", brand: "Zleep" },
  // 万豪旅享家
  "jw万豪": { group: "marriott", brand: "JW万豪" },
  "jw marriott": { group: "marriott", brand: "JW万豪" },
  丽思卡尔顿: { group: "marriott", brand: "丽思卡尔顿" },
  "ritz-carlton": { group: "marriott", brand: "丽思卡尔顿" },
  "ritz carlton": { group: "marriott", brand: "丽思卡尔顿" },
  瑞吉: { group: "marriott", brand: "瑞吉" },
  "st. regis": { group: "marriott", brand: "瑞吉" },
  "st regis": { group: "marriott", brand: "瑞吉" },
  w酒店: { group: "marriott", brand: "W酒店" },
  艾迪逊: { group: "marriott", brand: "艾迪逊" },
  "edition hotel": { group: "marriott", brand: "艾迪逊" },
  "the edition": { group: "marriott", brand: "艾迪逊" },
  豪华精选: { group: "marriott", brand: "豪华精选" },
  "luxury collection": { group: "marriott", brand: "豪华精选" },
  福朋喜来登: { group: "marriott", brand: "福朋喜来登" },
  "four points": { group: "marriott", brand: "福朋喜来登" },
  喜来登: { group: "marriott", brand: "喜来登" },
  sheraton: { group: "marriott", brand: "喜来登" },
  威斯汀: { group: "marriott", brand: "威斯汀" },
  westin: { group: "marriott", brand: "威斯汀" },
  艾美: { group: "marriott", brand: "艾美" },
  "le meridien": { group: "marriott", brand: "艾美" },
  "le méridien": { group: "marriott", brand: "艾美" },
  万丽: { group: "marriott", brand: "万丽" },
  renaissance: { group: "marriott", brand: "万丽" },
  傲途格: { group: "marriott", brand: "傲途格精选" },
  "autograph collection": { group: "marriott", brand: "傲途格精选" },
  万怡: { group: "marriott", brand: "万怡" },
  courtyard: { group: "marriott", brand: "万怡" },
  万枫: { group: "marriott", brand: "万枫" },
  fairfield: { group: "marriott", brand: "万枫" },
  moxy: { group: "marriott", brand: "MOXY" },
  源宿: { group: "marriott", brand: "源宿" },
  "element by westin": { group: "marriott", brand: "源宿" },
  雅乐轩: { group: "marriott", brand: "雅乐轩" },
  aloft: { group: "marriott", brand: "雅乐轩" },
  万豪: { group: "marriott", brand: "万豪" },
  marriott: { group: "marriott", brand: "万豪" },
  // 凯悦天地
  柏悦: { group: "hyatt", brand: "柏悦" },
  "park hyatt": { group: "hyatt", brand: "柏悦" },
  君悦: { group: "hyatt", brand: "君悦" },
  "grand hyatt": { group: "hyatt", brand: "君悦" },
  安达仕: { group: "hyatt", brand: "安达仕" },
  andaz: { group: "hyatt", brand: "安达仕" },
  阿丽拉: { group: "hyatt", brand: "阿丽拉" },
  alila: { group: "hyatt", brand: "阿丽拉" },
  凯悦尚萃: { group: "hyatt", brand: "凯悦尚萃" },
  "hyatt centric": { group: "hyatt", brand: "凯悦尚萃" },
  凯悦臻选: { group: "hyatt", brand: "凯悦臻选" },
  "unbound collection": { group: "hyatt", brand: "凯悦臻选" },
  凯悦嘉轩: { group: "hyatt", brand: "凯悦嘉轩" },
  "hyatt place": { group: "hyatt", brand: "凯悦嘉轩" },
  凯悦嘉寓: { group: "hyatt", brand: "凯悦嘉寓" },
  "hyatt house": { group: "hyatt", brand: "凯悦嘉寓" },
  逸扉: { group: "hyatt", brand: "逸扉" },
  urcove: { group: "hyatt", brand: "逸扉" },
  凯悦: { group: "hyatt", brand: "凯悦" },
  hyatt: { group: "hyatt", brand: "凯悦" },
  // 洲际优悦会
  丽晶: { group: "ihg", brand: "丽晶" },
  "regent hotel": { group: "ihg", brand: "丽晶" },
  "the regent": { group: "ihg", brand: "丽晶" },
  金普顿: { group: "ihg", brand: "金普顿" },
  kimpton: { group: "ihg", brand: "金普顿" },
  六善: { group: "ihg", brand: "六善" },
  "six senses": { group: "ihg", brand: "六善" },
  英迪格: { group: "ihg", brand: "英迪格" },
  "hotel indigo": { group: "ihg", brand: "英迪格" },
  华邑: { group: "ihg", brand: "华邑" },
  hualuxe: { group: "ihg", brand: "华邑" },
  皇冠假日: { group: "ihg", brand: "皇冠假日" },
  "crowne plaza": { group: "ihg", brand: "皇冠假日" },
  智选假日: { group: "ihg", brand: "智选假日" },
  "holiday inn express": { group: "ihg", brand: "智选假日" },
  假日酒店: { group: "ihg", brand: "假日酒店" },
  "holiday inn": { group: "ihg", brand: "假日酒店" },
  逸衡: { group: "ihg", brand: "逸衡" },
  "even hotel": { group: "ihg", brand: "逸衡" },
  voco: { group: "ihg", brand: "voco" },
  洲际: { group: "ihg", brand: "洲际" },
  intercontinental: { group: "ihg", brand: "洲际" },
  // 雅高心悦界（保留华住大中华区代运营的美爵/美居/诺富特/宜必思映射，避免已有记录匹配回归）
  莱佛士: { group: "accor", brand: "莱佛士" },
  raffles: { group: "accor", brand: "莱佛士" },
  费尔蒙: { group: "accor", brand: "费尔蒙" },
  fairmont: { group: "accor", brand: "费尔蒙" },
  索菲特: { group: "accor", brand: "索菲特" },
  sofitel: { group: "accor", brand: "索菲特" },
  悦榕庄: { group: "accor", brand: "悦榕庄" },
  "banyan tree": { group: "accor", brand: "悦榕庄" },
  瑞士酒店: { group: "accor", brand: "瑞士酒店" },
  swissotel: { group: "accor", brand: "瑞士酒店" },
  "swissôtel": { group: "accor", brand: "瑞士酒店" },
  瑞享: { group: "accor", brand: "瑞享" },
  movenpick: { group: "accor", brand: "瑞享" },
  "mövenpick": { group: "accor", brand: "瑞享" },
  铂尔曼: { group: "accor", brand: "铂尔曼" },
  pullman: { group: "accor", brand: "铂尔曼" },
  美憬阁: { group: "accor", brand: "美憬阁" },
  mgallery: { group: "accor", brand: "美憬阁" },
  雅高: { group: "accor", brand: "雅高" },
  accor: { group: "accor", brand: "雅高" },
};

// 预排序：更长的键优先匹配，避免 "桔子" 抢先于 "桔子水晶"、"万豪" 抢先于 "JW万豪"
const SORTED_KEYS = Object.keys(BRAND_ALIASES).sort((a, b) => b.length - a.length);

/**
 * 从酒店名推断集团与子品牌。识别不出返回 null（保存不受影响，用户可手动选）。
 */
export function matchBrand(hotelName: string): BrandMatch | null {
  if (!hotelName.trim()) return null;
  const lower = hotelName.toLowerCase();
  for (const key of SORTED_KEYS) {
    if (lower.includes(key.toLowerCase())) {
      return BRAND_ALIASES[key];
    }
  }
  return null;
}

/** 校验某子品牌是否属于某集团（表单里辅助判断，暂留作扩展用） */
export function brandBelongsTo(group: LoyaltyGroup, brand: string): boolean {
  return GROUP_BRANDS[group]?.includes(brand) ?? false;
}
