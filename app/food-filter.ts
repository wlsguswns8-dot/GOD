import type { L10n } from "./i18n";

/**
 * 못 먹거나 싫어하는 음식 빼기.
 * 메뉴에는 재료 정보가 없어서 한국어·영어 이름에 들어 있는 낱말로 가려낸다.
 * 이름만 보고 고르는 것이라 알레르기를 완전히 막지는 못한다. 화면에도 그렇게 알린다.
 */
export type AvoidGroup = {
  id: string;
  emoji: string;
  label: L10n;
  /** 이름(한국어 + 영어, 소문자)에 이 낱말이 있으면 뺀다. */
  words: string[];
  /** 이 낱말은 먼저 지우고 본다. 붕어빵(fish-shaped bread)이 해산물로 잡히지 않게 하는 식이다. */
  not?: string[];
};

export const AVOID_GROUPS: AvoidGroup[] = [
  {
    id: "seafood",
    emoji: "🦐",
    label: { ko: "해산물", en: "Seafood", ja: "海鮮", zh: "海鲜" },
    words: [
      "seafood", "fish", "squid", "octopus", "pollock", "tuna", "monkfish", "hairtail", "mackerel", "cockle", "clam",
      "crab", "shrimp", "oyster", "eel", "hagfish", "sea urchin", "uni-", "sea squirt", "abalone", "salmon", "flounder",
      "sashimi", "sushi", "fish roe", "anchovy", "croaker", "mudskipper", "loach", "nogari", "jjamppong", "tom yum",
      "paella", "gambas", "vongole", "chowder", "palbochae", "takoyaki", "laksa", "omakase", "해물", "회",
    ],
    not: ["fish-fragrant", "fish-shaped", "회식"],
  },
  {
    id: "raw",
    emoji: "🍣",
    label: { ko: "날것(회·육회)", en: "Raw food", ja: "生もの", zh: "生食" },
    words: ["raw ", "sashimi", "sushi", "tartare", "yukhoe", "mulhoe", "mungtigi", "omakase", "uni-", "gejang", "live ", "육회", "회"],
    not: ["회식"],
  },
  {
    id: "spicy",
    emoji: "🌶️",
    label: { ko: "매운 음식", en: "Spicy food", ja: "辛い料理", zh: "辣的" },
    words: [
      "spicy", "chili", "kimchi", "mala", "tteokbokki", "rabokki", "jjolbokki", "jjamppong", "tom yum", "gochujang",
      "sundubu", "budae", "gamjatang", "som tam", "kra pao", "dandan", "tantan", "huoguo", "jjolmyeon", "매운", "마라",
    ],
  },
  {
    id: "pork",
    emoji: "🐷",
    label: { ko: "돼지고기", en: "Pork", ja: "豚肉", zh: "猪肉" },
    words: [
      "pork", "bacon", "pig", "jokbal", "bossam", "sundae", "tonkotsu", "katsu", "cutlet", "pepperoni", "hawaiian",
      "combination pizza", "hot dog", "corn dog", "budae", "bbq ribs", "blt", "mapo tofu", "jajang", "black bean",
      "dandan", "xiaolongbao", "dumpling", "mandu", "makchang", "돼지", "삼겹",
    ],
    not: ["ojingeo sundae", "chicken cutlet"],
  },
  {
    id: "beef",
    emoji: "🐮",
    label: { ko: "소고기", en: "Beef", ja: "牛肉", zh: "牛肉" },
    words: [
      "beef", "bulgogi", "short rib", "wanggalbi", "idong galbi", "hanwoo", "steak", "ox ", "gyudon", "yukhoe",
      "mungtigi", "gopchang", "daechang", "sukiyaki", "shabu", "tteokgalbi", "lasagna", "ragù", "pho", "hayashi",
      "burger", "소고기", "한우",
    ],
    not: ["chicken steak", "salmon steak", "pork bulgogi", "shrimp burger", "chicken burger", "fish burger"],
  },
  {
    id: "chicken",
    emoji: "🐔",
    label: { ko: "닭고기", en: "Chicken", ja: "鶏肉", zh: "鸡肉" },
    words: ["chicken", "dakgalbi", "jjimdak", "samgyetang", "karaage", "yakitori", "oyakodon", "tikka", "tandoori", "닭"],
  },
  {
    id: "wheat",
    emoji: "🌾",
    label: { ko: "밀가루(면·빵)", en: "Wheat (noodles, bread)", ja: "小麦（麺・パン）", zh: "面粉（面·面包）" },
    words: [
      "noodle", "pasta", "pizza", "bread", "buns", "burger", "ramen", "ramyeon", "udon", "soba", "dumpling", "mandu",
      "sandwich", "waffle", "croffle", "pancake", "toast", "croissant", "bagel", "donut", "cake", "cookie", "tart",
      "pie", "crepe", "churros", "éclair", "tempura", "cutlet", "katsu", "fried chicken", "jajang", "jjamppong",
      "kalguksu", "sujebi", "gnocchi", "lasagna", "naan", "taco", "burrito", "quesadilla", "fish and chips",
      "okonomiyaki", "takoyaki", "hotteok", "bungeoppang", "panini", "wrap", "yakisoba", "tsukemen", "면", "빵",
    ],
    not: ["tartare", "rice cake", "glass noodles", "rice noodle", "lettuce wrap"],
  },
  {
    id: "dairy",
    emoji: "🥛",
    label: { ko: "유제품", en: "Dairy", ja: "乳製品", zh: "乳制品" },
    words: [
      "cheese", "cream", "milk", "butter", "latte", "gelato", "yogurt", "carbonara", "risotto", "gratin", "rosé",
      "tikka", "parfait", "tiramisu", "crème", "pizza", "quesadilla", "lasagna", "bingsu", "치즈", "크림",
    ],
    not: ["soy milk"],
  },
];

/** 고른 재료 묶음과 하나씩 뺀 음식(한국어 이름) */
export type Avoid = { groups: string[]; foods: string[] };

export const NO_AVOID: Avoid = { groups: [], foods: [] };

/** 하나씩 뺄 수 있는 음식 수. 저장소와 서버로 보내는 값이 끝없이 커지지 않게 막는다. */
export const MAX_AVOID_FOODS = 100;

/** 브라우저나 서버 액션으로 들어온 값을 믿지 않고 다시 만든다. */
export function cleanAvoid(raw: unknown): Avoid {
  if (!raw || typeof raw !== "object") return NO_AVOID;
  const { groups, foods } = raw as Record<string, unknown>;
  const ids = new Set(AVOID_GROUPS.map((g) => g.id));
  return {
    groups: Array.isArray(groups) ? [...new Set(groups.filter((g): g is string => typeof g === "string" && ids.has(g)))] : [],
    foods: Array.isArray(foods)
      ? [...new Set(foods.filter((f): f is string => typeof f === "string" && f.length > 0 && f.length <= 40))].slice(
          0,
          MAX_AVOID_FOODS,
        )
      : [],
  };
}

export function avoidCount(avoid: Avoid) {
  return avoid.groups.length + avoid.foods.length;
}

/** 이 음식을 빼야 하는지. name 은 한국어 이름과 영어 이름이다. */
export function isAvoided(name: { ko: string; en: string }, avoid: Avoid) {
  if (avoid.foods.includes(name.ko)) return true;
  if (avoid.groups.length === 0) return false;
  const base = `${name.ko} ${name.en} `.toLowerCase();
  return AVOID_GROUPS.some((g) => {
    if (!avoid.groups.includes(g.id)) return false;
    let text = base;
    for (const n of g.not ?? []) text = text.split(n).join(" ");
    return g.words.some((w) => text.includes(w));
  });
}

/** 빼고 남은 것. 다 빠지면 빈 목록이다. */
export function withoutAvoided<T>(list: T[], nameOf: (item: T) => { ko: string; en: string }, avoid: Avoid): T[] {
  if (avoidCount(avoid) === 0) return list;
  return list.filter((item) => !isAvoided(nameOf(item), avoid));
}
