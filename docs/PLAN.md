# Open-source family workout app: research and system design

Status: plan only. Nothing is built yet. The look waits for your reference sites.
Working name: **Roz** ("daily"). Easy to change.

---

## 1. The idea in one line

Someone who lives away from their parents (or partner) spends 40 seconds answering a few questions.
After that the app shows only **MON TUE WED THU FRI SAT SUN**.
Tap a day to see three things: **the moves, the water, and one food tip.** That's all.

---

## 2. What the research says

### The most common health problems (these become the setup checkboxes)

| Problem | How common in India | Source |
|---|---|---|
| High BP | 35.5% of adults | ICMR-INDIAB 2023, 113,043 people aged 20+ |
| Belly fat | 39.5% of adults | same study |
| Diabetes / pre-diabetes | 11.4% / 15.3% | same study |
| Thyroid (low) | about 11% of adults, more in women and older people | 8-city study, 2013 |
| Knee pain (osteoarthritis) | about 47% of people over 60 | meta-analysis, 14 Indian studies |
| Back pain, weak bones, fear of falling | very common in 50+ | LASI (India's ageing study), osteoporosis guidance |

The picture is clear: **sugar, BP, belly fat, thyroid and knees** cover most Indian parents.
Back pain, weak bones (osteoporosis) and balance are the next most common.

### Exercise guidance from official sources

| Source | What it says | How the app uses it |
|---|---|---|
| **WHO 2020** | 150–300 min a week of moderate activity, plus strength 2+ days, **including people with long-term illness**. 65+: balance and strength 3+ days a week. Some activity is better than none. | The weekly totals. Balance moves for 60+. |
| **ACR 2019 (knee)** | Exercise is *strongly* recommended for knee arthritis: walking, strength, tai chi. | Knee pain changes the moves; it doesn't remove exercise. |
| **ADA (diabetes)** | 150 min a week, strength 2–3 days, no more than 2 days in a row off, break up sitting every 30 min, check feet daily. | Diabetes adds a short walk after a meal, no long gaps, and a foot check. |
| **ACSM (BP)** | Aerobic 5–7 days, strength 2–3 days. **Never hold your breath while lifting.** | BP adds a breathing cue to every strength move and a slower pace. |
| **UK osteoporosis consensus** | Strength + balance + "stand tall" moves. Avoid deep forward bending and twisting. Hinge at the hips. | Weak bones removes toe-touches, crunches and twists, and adds back strength. |
| **Otago programme (falls)** | Simple home strength + balance moves reduce falls in older adults. | Balance moves done holding a chair or wall. |
| **NICE (back pain)** | Exercise is recommended for back pain. | Back pain swaps in gentle core moves and walking. |
| **PAR-Q+ (safety screen)** | Chest pain, fainting/dizziness, or a doctor saying "supervised only" means talk to a doctor first. | One safety question in setup (see below). |

### Food guidance (Indian sources)

**ICMR-NIN Dietary Guidelines for Indians 2024** is the official Indian source. It recommends:
- Half the plate should be vegetables, greens and fruit. The rest is grains or millets, then dal or pulses, milk or curd, and nuts.
- Salt under 5 g a day. Less sugar, less oil, fewer packaged foods.
- **Protein from food, not protein powders.** This matches what you wanted: no shakes, no supplements.

The app never asks anyone to change their diet. It gives **one small swap a day** inside what they already eat.
For example: "add a katori of curd at lunch", "one fruit instead of biscuits with tea", "no extra salt on the salad".

### Water

The European Food Safety Authority recommends about 2.0 L total water a day for women and 2.5 L for men, with about 80% of it from drinks.
That works out to **about 7 glasses for women and 8 for men**, plus 2 more on hot days or walking days.
Older people feel less thirsty, so a glass counter helps.
**Heart or kidney problems often come with a fluid limit.** If that box is ticked, the app hides the number and says "drink what your doctor told you".

---

## 3. Setup: 5 taps, about 30 seconds

One question per screen, big buttons, no typing except an optional name.

1. **Who is this for?** Mom · Dad · My partner · Me
   (This sets the wording, and the look: simple for parents, cute for partners.)
2. **Age:** 30–39 · 40–49 · 50–59 · 60–69 · 70+
   (I added 60+. Most parents are over 60, and their plan needs to be very different.)
3. **Any of these?** (tick all, or "None")
   Knee pain · Back pain · Sugar · BP · Thyroid · Weak bones · Worried about falling · Want to lose weight · Heart or kidney problem
4. **Food:** Veg · Egg · Non-veg (changes the protein ideas in the food tips)
5. **Safety:** "In the last year, any chest pain, fainting, or a doctor saying exercise only with supervision?" Yes / No
   If **Yes**: the app gives only a gentle walk and stretch plan and shows "Please show this to your doctor first."

Language is picked on the very first screen (English, Hindi; more later).

### The best part for your use case: **set it up for them**
The son or daughter fills it in on their own phone. Then they tap **"Send to Mom on WhatsApp"**.
This makes a link like `roz.app/#k=50s,knee,sugar,veg,hi`. Mom taps it once and her week is ready.
The answers sit after the `#`, which never reaches any server. Mom doesn't fill anything in.

---

## 4. What they see every day

```
        ( MON )  ( TUE )  ( WED )  ( THU )
           ( FRI )  [ SAT ]  ( SUN )
```
- Today's circle is filled in. Days marked done get a tick.
- Tap a circle and the day opens with three blocks:
  1. **Moves**: 4–6 moves, each with a short demo, plus "10 times" or "30 seconds" in big text. One **Done** button at the bottom.
  2. **Water**: 8 glass icons to tap.
  3. **Food tip**: one line, one small swap.
- One button: **"Tell my son I finished"**. It opens WhatsApp with the message ready, and they send it themselves.
  This gives the child the "they actually did it" moment, with no server needed.
- **No day is ever empty.** Sunday is an "easy day" (short walk and stretch), so the habit doesn't break.

---

## 5. How the plan is made (the dynamic part)

The plan is **calculated on the phone each time** from the answers and the exercise library.
Nothing is generated by AI, so the same answers always give the same safe plan.
When we improve the library on GitHub, everyone's plan improves too.

### Step A: Pick the week by age

| Age | Strength days | Walk days | Balance | Daily time | Style |
|---|---|---|---|---|---|
| 30–39 | 3 | 3 (brisk) | — | 30–35 min | Standing, floor, water bottles or dumbbells if they have them |
| 40–49 | 3 | 3 | 1 | 25–30 min | Same, slower pace, more mobility |
| 50–59 | 3 | 3 | 2 | 20–25 min | Chair and wall moves, less floor work |
| 60–69 | 3 | 3 | 3+ (WHO) | 20 min | Chair-based, holding support |
| 70+ | 2–3 | daily short walks | 3+ | 15 min | Seated and supported only |

Example week for 50–59: Mon strength, Tue walk + balance, Wed strength, Thu walk + stretch, Fri strength, Sat longer walk, Sun easy day.

### Step B: Each health condition swaps, adds, or adds a note

Every exercise in the library has tags. Each condition is a small rule:

| Tick | Removes | Adds | Shows a note |
|---|---|---|---|
| Knee pain | jumps, deep squats, lunges, floor kneeling | sit-to-stand from a high chair, straight-leg raise, seated knee extension | "A little ache is OK. Sharp pain means stop." |
| Back pain | toe touches, sit-ups | bridge, bird-dog, cat-cow, walking | — |
| Weak bones | forward bending, crunches, twists | standing back extension, heel raises, balance | "Bend at the hips, not the back." |
| BP | breath-holding, head-down moves | — | "Breathe out as you push. Never hold your breath." on every strength move |
| Sugar | — | 10-min walk after the biggest meal, every day | "Check your feet tonight." No 3 days off in a row. |
| Thyroid | — | starts one level easier and increases more slowly | "Tired today? Do the short version." |
| Worried about falling | standing moves without support | wall- and chair-supported balance (Otago-style) | "Stand next to a wall." |
| Want to lose weight | — | +10 min walking on walk days | — |
| Heart or kidney | strength intensity capped at easiest level | — | water number hidden, doctor note |

### Step C: Small progress
- Every 2 weeks, reps go up by 2 or walk time by 5 minutes, up to a limit for each age.
- Each day has two small buttons: **"Too easy"** and **"Too hard"**, which move the level up or down by one.
- That's the only extra input after setup.

### Step D: Food tip and water
- The food tip rotates through a list filtered by food type and condition. For example, sugar → "tea with half the sugar this week"; BP → "skip the pickle and papad today".
- Water is a fixed daily number from the rules above, or hidden.

---

## 6. System design (small but solid)

### Architecture: **no server, no database, no login**

```
GitHub repo ──(free)──> GitHub Pages / Vercel / Netlify   (static files only)
                              │
                     Phone browser (PWA, works offline)
                              │
              localStorage: answers, start date, ticks, water
```

Why this is the right size:
- **Free forever, for anyone who copies it.** No Upstash, no keys, no accounts.
- **Health data never leaves the phone.** Nothing is collected, so there are no privacy-law worries (India's DPDP Act) and no "we store your BP" fears.
- Anyone can fork it, change the moves or translate it, and host their own copy in 2 minutes.
- Works on a cheap Android phone with poor internet. Target is under 200 KB plus videos, and it opens offline after the first visit.

### Files

```
index.html            one page: setup screens + week circles + day view
app.js                screens and taps
engine.js             answers + library  →  this week's plan   (pure function, tested)
data/exercises.json   every move: name, demo link, tags, levels, swaps
data/weeks.json       week templates for each age band
data/rules.json       condition rules (the table in 5B)
data/food.json        food tips by food type and condition
lang/en.json, hi.json all words on screen
sw.js, manifest.json  offline + "add to home screen"
tests/                engine tests: "knee pain never gets a jump", etc.
```

### Data shapes

```json
// exercises.json (one move)
{ "id": "sit-to-stand",
  "name": { "en": "Sit to stand", "hi": "कुर्सी से उठना-बैठना" },
  "video": "youtube-id", "start": 3,
  "area": "legs", "position": "chair", "impact": "none",
  "levels": [ {"reps": 6}, {"reps": 8}, {"reps": 10}, {"reps": 12} ],
  "avoid": [], "bendsSpine": false, "needsBalance": false }

// rules.json (one condition)
{ "knee": { "remove": {"impact": ["jump"], "tags": ["deep-knee"]},
            "add": ["straight-leg-raise"], "note": "knee-pain-note" } }

// saved on the phone
{ "who": "mom", "age": "50s", "conds": ["knee","sugar"], "food": "veg",
  "lang": "hi", "safe": true, "start": "2027-01-04",
  "done": {"2027-01-04": true}, "water": {"2027-01-04": 6}, "level": 0 }
```

### Demo videos
- **Version 1:** curated YouTube embeds (no-cookie, muted, looping, starting at the move).
  This is free and legal to embed, but videos can disappear. A small script checks every link weekly with GitHub Actions (free).
- **Later (great for your social video):** record your own 10-second clips of each move, maybe with your parents.
  You'd own them, there would be no YouTube ads or suggestions, and they'd play offline.

### Reminders without a server
- A button that **adds a daily reminder to their phone calendar** (an .ics file) at a time they pick. Free, works on every phone.
- Real push notifications need a server, so they're left out on purpose.

### Safety and honesty built in
- First-screen line: "Made by a family, for families. Not medical advice. Check with your doctor if you're unsure."
- Every workout ends with **"Stop and rest if you feel chest pain, dizziness, can't talk while moving, or sharp joint pain."**
- No medicines, no supplements, no weight or calorie targets, no shaming.
- The safety question gives a gentle plan, not a block.

### Open source
- Code: MIT licence. Text and plans: CC BY 4.0, so people can reuse them with credit.
- README in simple words: "Use this template" → turn on GitHub Pages → done. Plus a one-click Vercel button.
- A `SOURCES.md` listing every guideline above, so people can see where each rule comes from.

---

## 7. Two looks, same engine

| | Parents look | Partner look |
|---|---|---|
| Feel | Calm, big, plain, like a good medicine-box label | Soft and playful, but never childish |
| Text | 20px+, few words, Hindi first if picked | Normal size, a few cute lines |
| Colours | High contrast, 2 colours | Pastel, rounded |
| Extras | Read-aloud button (the phone's own voice, free) | Little celebration when a day is done |

The look is picked by the first question ("Who is this for?"). Your reference sites will decide the details.

---

## 8. Build order (when you say go)

1. Engine + data + tests (the brain). About 25 moves cover every age and condition.
2. Setup screens + week circles + day view, plain style.
3. WhatsApp setup link and "Tell my son" button.
4. Offline + add to home screen + calendar reminder.
5. Hindi.
6. Apply your design (both looks).
7. GitHub repo, README, SOURCES, licence, live demo link for your video.

---

## 9. Decisions for you

1. **Name** (Roz is a placeholder).
2. **Languages for launch:** English + Hindi? Any others (Tamil, Telugu, Malayalam, Kannada…)?
3. **Keep the 60–69 and 70+ groups?** (Strongly recommended.)
4. **Videos:** YouTube embeds first, or record your own?
5. **Design references** for both looks.

---

## Sources
- ICMR-INDIAB 2023 (Lancet Diabetes & Endocrinology): https://www.downtoearth.org.in/health/india-s-diabetes-epidemic-just-got-more-grim-lancet-report-reveals-why-89946
- LASI Wave 1, chronic conditions 45+: https://pmc.ncbi.nlm.nih.gov/articles/PMC10086019/table/Tab2
- Hypothyroidism in 8 Indian cities (2013): https://pmc.ncbi.nlm.nih.gov/articles/PMC3743364
- Knee osteoarthritis in elderly Indians, meta-analysis: https://openaccess.library.uitm.edu.my/find/Record/doaj-art-3573dda2da824746b0bb5aa7de26e76a
- WHO 2020 physical activity guidelines: https://www.who.int/news/item/25-11-2020-every-move-counts-towards-better-health-says-who and https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/
- ACR/Arthritis Foundation 2019 osteoarthritis guideline: https://www.aafp.org/pubs/afp/issues/2021/0115/p120.html
- ADA/ACSM exercise and type 2 diabetes: https://pmc.ncbi.nlm.nih.gov/articles/PMC2992214/table/T2 and https://pmc.ncbi.nlm.nih.gov/articles/PMC6908414
- ACSM exercise and hypertension: https://acsm.org/exercise-for-the-prevention-and-treatment-of-hypertension/
- Strong, Steady and Straight (osteoporosis): https://pubmed.ncbi.nlm.nih.gov/35577538/
- NICE NG59 low back pain: https://www.nice.org.uk/guidance/ng59/chapter/Recommendations
- Otago exercise programme: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9631473/
- PAR-Q+ 2023: https://hfjc.library.ubc.ca/index.php/HFJC/article/view/839
- ICMR-NIN Dietary Guidelines for Indians 2024: https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf
- EFSA water intake, older adults: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7694182/
- PCOS 2023 international guideline: https://pubmed.ncbi.nlm.nih.gov/37580861/
