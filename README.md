# JLPT N5 Vocab Master (বাংলা & Japanese)

Minna no Nihongo **Lesson 1–25** এর সম্পূর্ণ JLPT N5 ভোকাবুলারি পড়ার ও পরীক্ষা দেওয়ার ওয়েব অ্যাপ।

## বৈশিষ্ট্য (Features)

1. **Lesson-wise Study (পাঠ)**:
   - Lesson 1 থেকে Lesson 25 পর্যন্ত সব শব্দ পরিষ্কার বাংলা অর্থ, Romaji এবং ব্যবহারের নোটসহ।
   - Japanese / Romaji / বাংলা / English দিয়ে সার্চ করার সুবিধা।
   - জাপানি শব্দের উচ্চারণ শোনার জন্য **🔊 Audio** বাটন।
   - বাংলা বা জাপানি লুকিয়ে নিজে নিজে প্র্যাকটিস করার টগল।
2. **Important Vocabulary (⭐ না পড়লেই নয়)**:
   - প্রতিটা Lesson-এর সবচেয়ে গুরুত্বপূর্ণ (Must-Know) শব্দগুলো আলাদা সেকশনে সাজানো।
   - আপনি চাইলে যেকোনো শব্দে `★` ক্লিক করে নিজের Important লিস্টে যোগ বা বাদ দিতে পারবেন।
   - শুধু Important শব্দগুলোর ওপর আলাদাভাবে **Lesson-wise বা Multi-lesson পরীক্ষা** দেওয়ার সুবিধা।
3. **Flexible Exam / Test (পরীক্ষা)**:
   - **১টি Lesson** অথবা **একসাথে ২–৩টি (বা সব) Lesson** সিলেক্ট করে পরীক্ষা।
   - **বাংলা → জাপানি**, **জাপানি → বাংলা**, এবং **মিশ্র (Mixed)** মোড।
   - **Smart Meaning-Based Grading**: টাইপিং পরীক্ষায় ১০০% হুবহু বানান মিলতে হবে না!
     - বাংলা বানানের সাধারণ ভিন্নতা (যেমন: `ভাল`/`ভালো`, `সাঁতার`/`সাতার`, `বিশ্ববিদ্যালয়`/`বিস্ববিদ্যালয়`), **Banglish** (`ami`, `bhalo`), **English** (`good`, `university`), এবং **Romaji / Hiragana / Katakana** সবই গ্রহণ করে।
     - পরীক্ষার শেষে রিভিউ স্ক্রিনে **Override** বাটনও রয়েছে।
   - দ্রুত প্র্যাকটিসের জন্য **MCQ (৪ অপশন)** মোডও রয়েছে।
4. **Progress & Weak Words**:
   - ভুল হওয়া শব্দগুলো অটোমেটিক সংরক্ষিত হয় এবং আলাদাভাবে রিভিশন পরীক্ষা দেওয়া যায়।

## লোকালভাবে চালানোর নিয়ম (Run Locally)

```bash
cd n5-vocab-master
python3 -m http.server 8080
```
তারপর ব্রাউজারে খুলুন: `http://localhost:8080`

## টেস্ট চালানো (Run Tests)

```bash
node --test tests/matcher.test.mjs
```

## GitHub-এ পুশ ও ফ্রি হোস্টিং (GitHub Pages)

```bash
git remote add origin https://github.com/<your-username>/n5-vocab-master.git
git branch -M main
git push -u origin main
```
GitHub রেপোতে **Settings → Pages → Source: GitHub Actions** সিলেক্ট করলেই অটোমেটিক লাইভ হয়ে যাবে!
