import { LESSONS_1_5 } from './lessons-1-5.js';
import { LESSONS_6_10 } from './lessons-6-10.js';
import { LESSONS_11_15 } from './lessons-11-15.js';
import { LESSONS_16_20 } from './lessons-16-20.js';
import { LESSONS_21_25 } from './lessons-21-25.js';

export const LESSONS = [
  ...LESSONS_1_5,
  ...LESSONS_6_10,
  ...LESSONS_11_15,
  ...LESSONS_16_20,
  ...LESSONS_21_25
].map((lessonObj) => ({
  ...lessonObj,
  words: lessonObj.words.map((w, idx) => ({
    id: `L${lessonObj.lesson}-${idx}`,
    lesson: lessonObj.lesson,
    ...w
  }))
}));

export const ALL_WORDS = LESSONS.flatMap((l) => l.words);
