import test from "node:test";
import assert from "node:assert/strict";
import { LESSONS, ALL_WORDS } from "../js/data/index.js";
import { checkAnswer, kanaToRomaji } from "../js/matcher.js";

test("All 25 lessons are loaded with valid entries and important words", () => {
  assert.equal(LESSONS.length, 25);
  assert.ok(ALL_WORDS.length > 750, `Expected >750 words, got ${ALL_WORDS.length}`);

  for (const lesson of LESSONS) {
    assert.ok(lesson.words.length > 0, `Lesson ${lesson.lesson} has no words`);
    const impCount = lesson.words.filter((w) => w.important).length;
    assert.ok(impCount > 0, `Lesson ${lesson.lesson} has no important words`);
    for (const w of lesson.words) {
      assert.ok(w.jp && w.romaji && w.bn, `Missing fields in ${w.id}`);
    }
  }
});

test("kanaToRomaji converts hiragana and katakana accurately", () => {
  assert.equal(kanaToRomaji("わたし"), "watashi");
  assert.equal(kanaToRomaji("コーヒー"), "kohi");
  assert.equal(kanaToRomaji("きょうしつ"), "kyoushitsu");
});

test("Japanese to Bangla accepts exact, phonetic Bangla variants, Banglish, English, and minor typos", () => {
  const goodWord = { jp: "いい「よい」", romaji: "ii yoi", bn: "ভাল", en: ["good", "bhalo", "valo"] };
  assert.equal(checkAnswer("ভাল", goodWord, "jp-to-bn").correct, true);
  assert.equal(checkAnswer("ভালো", goodWord, "jp-to-bn").correct, true);
  assert.equal(checkAnswer("bhalo", goodWord, "jp-to-bn").correct, true);
  assert.equal(checkAnswer("good", goodWord, "jp-to-bn").correct, true);

  const swimWord = { jp: "およぎます", romaji: "oyogimasu", bn: "সাঁতার কাটা", en: ["swim", "shatar kata"] };
  assert.equal(checkAnswer("সাতার কাটা", swimWord, "jp-to-bn").correct, true);
  assert.equal(checkAnswer("swim", swimWord, "jp-to-bn").correct, true);

  const uniWord = { jp: "だいがく", romaji: "daigaku", bn: "বিশ্ববিদ্যালয়", en: ["university", "college", "bishwabidyaloy"] };
  assert.equal(checkAnswer("বিস্ববিদ্যালয়", uniWord, "jp-to-bn").correct, true);
  assert.equal(checkAnswer("university", uniWord, "jp-to-bn").correct, true);

  assert.equal(checkAnswer("ভুল উত্তর", uniWord, "jp-to-bn").correct, false);
});

test("Bangla to Japanese accepts Kana, Romaji, and minor Romaji/long-vowel variations", () => {
  const thanksWord = {
    jp: "「どうも」ありがとう「ございます」",
    romaji: "doumo arigatou gozaimasu",
    bn: "অশেষ ধন্যবাদ",
    en: ["thank you"]
  };
  assert.equal(checkAnswer("どうもありがとうございます", thanksWord, "bn-to-jp").correct, true);
  assert.equal(checkAnswer("domo arigato gozaimasu", thanksWord, "bn-to-jp").correct, true);

  const coffeeWord = { jp: "コーヒー", romaji: "koohii", bn: "কফি", en: ["coffee"] };
  assert.equal(checkAnswer("コーヒー", coffeeWord, "bn-to-jp").correct, true);
  assert.equal(checkAnswer("kohi", coffeeWord, "bn-to-jp").correct, true);
});
