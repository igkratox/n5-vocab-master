/**
 * Smart Meaning-Based & Fuzzy Answer Matcher
 * Allows minor spelling mistakes, Bangla phonetic variants, Banglish, English meanings,
 * and Romaji/Kana flexibility so learners are tested on meaning rather than 100% rigid spelling.
 */

const KANA_MAP = {
  // Digraphs (must be checked first)
  きゃ: "kya", きゅ: "kyu", きょ: "kyo",
  しゃ: "sha", しゅ: "shu", しょ: "sho",
  ちゃ: "cha", ちゅ: "chu", ちょ: "cho",
  にゃ: "nya", にゅ: "nyu", にょ: "nyo",
  ひゃ: "hya", ひゅ: "hyu", ひょ: "hyo",
  みゃ: "mya", みゅ: "myu", みょ: "myo",
  りゃ: "rya", りゅ: "ryu", りょ: "ryo",
  ぎゃ: "gya", ぎゅ: "gyu", ぎょ: "gyo",
  じゃ: "ja", じゅ: "ju", じょ: "jo",
  びゃ: "bya", びゅ: "byu", びょ: "byo",
  ぴゃ: "pya", ぴゅ: "pyu", ぴょ: "pyo",
  // Basic Hiragana
  あ: "a", い: "i", う: "u", え: "e", お: "o",
  か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
  さ: "sa", し: "shi", す: "su", せ: "se", そ: "so",
  た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to",
  な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no",
  は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
  ま: "ma", み: "mi", む: "mu", め: "me", も: "mo",
  や: "ya", ゆ: "yu", よ: "yo",
  ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro",
  わ: "wa", を: "wo", ん: "n",
  が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go",
  ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo",
  だ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do",
  ば: "ba", び: "bi", ぶ: "bu", べ: "be", ボ: "bo", ぼ: "bo",
  ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po",
  ぁ: "a", ぃ: "i", ぅ: "u", ぇ: "e", ぉ: "o",
  ゃ: "ya", ゅ: "yu", ょ: "yo", ー: ""
};

function katakanaToHiragana(str) {
  return str.replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

export function kanaToRomaji(input) {
  let s = katakanaToHiragana(input.trim());
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === "っ" && i + 1 < s.length) {
      const nextTwo = s.slice(i + 1, i + 3);
      const nextOne = s[i + 1];
      const nextRom = KANA_MAP[nextTwo] || KANA_MAP[nextOne] || "";
      if (nextRom) out += nextRom[0];
      continue;
    }
    const two = s.slice(i, i + 2);
    if (KANA_MAP[two]) {
      out += KANA_MAP[two];
      i++;
    } else if (KANA_MAP[ch] !== undefined) {
      out += KANA_MAP[ch];
    } else {
      out += ch;
    }
  }
  return out;
}

export function cleanText(str) {
  return (str || "")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\([^)]*\)/g, " ")
    .replace(/「[^」]*」/g, (m) => m.slice(1, -1))
    .replace(/[～〜―~…・、。？！?!.,:;"'’‘“”]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeBangla(str) {
  let s = cleanText(str).toLowerCase();
  // Remove spaces and normalize common Bangla spelling variations
  s = s
    .replace(/ী/g, "ি")
    .replace(/ূ/g, "ু")
    .replace(/[শষ]/g, "স")
    .replace(/ণ/g, "ন")
    .replace(/[ড়ঢ়]/g, "র")
    .replace(/য/g, "জ")
    .replace(/ঙ/g, "ং")
    .replace(/য়/g, "ই")
    .replace(/[ঁঃ]/g, "")
    .replace(/ো/g, "")
    .replace(/ে/g, "ে")
    .replace(/\s+/g, "");
  return s;
}

export function normalizeRoman(str) {
  return cleanText(str)
    .toLowerCase()
    .replace(/ou/g, "o")
    .replace(/oo/g, "o")
    .replace(/uu/g, "u")
    .replace(/aa/g, "a")
    .replace(/ii/g, "i")
    .replace(/ee/g, "e")
    .replace(/bh/g, "v")
    .replace(/ph/g, "f")
    .replace(/chh/g, "ch")
    .replace(/sh/g, "s")
    .replace(/si/g, "shi")
    .replace(/tu/g, "tsu")
    .replace(/hu/g, "fu")
    .replace(/wo/g, "o")
    .replace(/\s+/g, "");
}

export function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

export function similarity(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  return (maxLen - levenshtein(a, b)) / maxLen;
}

function splitAlternatives(str) {
  const cleaned = cleanText(str);
  const parts = cleaned
    .split(/[/,;]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  return Array.from(new Set([cleaned, ...parts]));
}

export function checkAnswer(userInput, word, direction) {
  const raw = (userInput || "").trim();
  if (!raw) {
    return { correct: false, matchType: "wrong", feedback: "উত্তর খালি রাখা হয়েছে।" };
  }

  if (direction === "jp-to-bn") {
    const userBn = normalizeBangla(raw);
    const userRom = normalizeRoman(raw);

    const bnTargets = splitAlternatives(word.bn);
    const enTargets = (word.en || []).flatMap((e) => splitAlternatives(e));

    // 1. Exact or near-exact Bangla match
    for (const t of bnTargets) {
      const normT = normalizeBangla(t);
      if (!normT) continue;
      if (userBn === normT) {
        return { correct: true, matchType: "exact", feedback: "সঠিক উত্তর!" };
      }
      if (normT.length >= 3 && (userBn.includes(normT) || normT.includes(userBn)) && Math.min(userBn.length, normT.length) >= 3) {
        return { correct: true, matchType: "meaning", feedback: `অর্থ মিলেছে (${t})` };
      }
      const sim = similarity(userBn, normT);
      if (sim >= 0.68) {
        return { correct: true, matchType: "fuzzy", feedback: `বানান সামান্য ভিন্ন হলেও অর্থ সঠিক (${t})` };
      }
    }

    // 2. Banglish / English meaning match
    for (const e of enTargets) {
      const normE = normalizeRoman(e);
      if (!normE) continue;
      if (userRom === normE) {
        return { correct: true, matchType: "meaning", feedback: `অর্থ সঠিক (${e})` };
      }
      const sim = similarity(userRom, normE);
      if (normE.length >= 3 && sim >= 0.75) {
        return { correct: true, matchType: "fuzzy", feedback: `কাছাকাছি অর্থ মিলেছে (${e})` };
      }
    }

    return {
      correct: false,
      matchType: "wrong",
      feedback: `সঠিক অর্থ: ${word.bn}`
    };
  }

  // direction === 'bn-to-jp'
  const userHasKana = /[\u3040-\u30ff]/.test(raw);
  const userRomFromKana = userHasKana ? normalizeRoman(kanaToRomaji(raw)) : normalizeRoman(raw);

  // Extract Japanese variants (both full and inside/without 「」)
  const jpRawVariants = [
    word.jp,
    word.jp.replace(/「[^」]*」/g, ""),
    ...(word.jp.split("/"))
  ].map((s) => cleanText(s)).filter(Boolean);

  const romTargets = Array.from(
    new Set([
      word.romaji,
      ...jpRawVariants.map((j) => kanaToRomaji(j))
    ])
  ).map((r) => normalizeRoman(r)).filter(Boolean);

  for (const t of romTargets) {
    if (userRomFromKana === t) {
      return { correct: true, matchType: "exact", feedback: "সঠিক জাপানি শব্দ!" };
    }
    if (t.length >= 4 && similarity(userRomFromKana, t) >= 0.78) {
      return { correct: true, matchType: "fuzzy", feedback: `বানান সামান্য ভিন্ন হলেও সঠিক (${word.jp})` };
    }
  }

  // Also check if user typed exact kana substring (e.g. without particle prefix)
  const cleanUserKana = cleanText(raw).replace(/\s+/g, "");
  for (const j of jpRawVariants) {
    const cleanJ = j.replace(/\s+/g, "");
    if (cleanUserKana && cleanJ && cleanUserKana === cleanJ) {
      return { correct: true, matchType: "exact", feedback: "সঠিক জাপানি শব্দ!" };
    }
  }

  return {
    correct: false,
    matchType: "wrong",
    feedback: `সঠিক উত্তর: ${word.jp} (${word.romaji})`
  };
}
