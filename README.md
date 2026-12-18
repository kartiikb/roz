# Roz

**A little movement, every day.** A free, simple daily plan for parents: a few safe exercises, normal Indian home food, and water. In English, Hindi and Telugu.

You live away from your parents. You send them exercise videos on WhatsApp, and they don't watch them. Roz is the other way round:
you answer 5 quick questions for your mother or father, send them one link, and from then on their phone shows just their week:
**Monday to Sunday**. They tap today and see 2 or 3 moves with a short video, what to eat, and how much water to drink.

- **Made for their body.** Age group (30 to 85) and health problems (knee pain, back pain, sugar, BP, thyroid, weak bones,
  fear of falling, weight, heart or kidney) change which moves they get, how many, and the small notes they see.
- **Their own food.** India eats very differently from place to place, so Roz never names dishes. It shows what a good plate needs (half vegetables, a quarter roti or rice, a quarter dal, curd, paneer, eggs or meat) and they make it in their own way. Veg, egg or non-veg. One small change a day. No supplements, no diets.
- **Right for their age.** 30–59 lift dumbbells (or water bottles), 60–69 do body-weight moves, 70–85 do short chair exercises and walks. "Too easy" or "Too hard" after a workout changes the next days.
- **Nothing to sign up for.** No account, no app store, no server. Answers stay on their phone.
- **"Tell my son I did it."** After their exercise, one button opens WhatsApp with the message ready for you.
- **Gets a little harder over time**, and "too hard" makes it easier.
- **Works offline** after the first visit, and can be added to the home screen like an app.

> Made by a family, for families. Roz is not medical advice and is not made by doctors.
> If someone has a health problem, show them the plan and ask their doctor first.

---

## Use it

1. Open the Roz link and pick a language.
2. Choose **My mother** or **My father**, then answer 4 more taps (age, health, food, one safety question).
3. Type your name (and, if you like, your WhatsApp number) and tap **Send on WhatsApp**.
4. They open the link. Done. Show them how to "Add to Home Screen" once, and it opens like an app.

To use it yourself, choose **Myself**.

## Put up your own copy (free, about 2 minutes)

Roz is just files: no server, no database, no keys.

**GitHub Pages**
1. Click **Use this template** (or fork) on GitHub.
2. In your copy: **Settings → Pages → Deploy from a branch → main → / (root) → Save**.
3. After a minute your link is `https://<your-name>.github.io/roz/`.

**Netlify or Vercel:** import the repo; there is no build step and the output folder is the root.

**On your computer:** `npm start` (or `python3 -m http.server 4199`), then open http://localhost:4199.

## Change it

Everything is plain JavaScript files you can edit without any tools:

| To change | Edit |
|---|---|
| Exercises, their demo videos, who may get them | `data/moves.js` |
| What each health problem changes | `data/rules.js` |
| The weekly food | `data/food.js` |
| How a week is built (days, minutes, amounts) | `js/engine.js` |
| Every word on screen | `lang/en.js`, `lang/hi.js`, `lang/te.js` |

**Add a language:** copy `lang/en.js` to `lang/xx.js`, translate the text (keep the ids and the `{n}` blanks),
add it to `js/i18n.js`, and run `npm test`. The tests fail if any line is missing.

After publishing changes, bump `VERSION` in `sw.js` so phones fetch the new files.

## Tests

```bash
npm test
```

They check every combination of age, health answers and safety answer (10,240 people, 2 weeks each). For example:
knee pain never gets a deep squat or a kneeling move, weak bones never gets forward rounding, fear of falling never
stands on one leg without support, the safety answer gives only walking and stretching, and every language has every line.

## Privacy

Roz has no server. The answers, ticks and water count are saved only in the phone's browser.
The setup link carries the answers after the `#`, which browsers never send to any server.
Demo videos play from YouTube (privacy-enhanced mode) only when someone taps **Show me**.

## Please help

- **Translations** were written carefully but should be checked by native Hindi and Telugu speakers. Corrections are very welcome.
- **More languages:** Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati…
- **Your own demo videos:** short, clear clips of each move with no talking would be even better than YouTube.

## Where the rules come from

See [SOURCES.md](SOURCES.md): WHO 2020, ICMR-NIN Dietary Guidelines for Indians 2024, ICMR-INDIAB, ACR 2019 (knee arthritis),
ADA and ACSM (diabetes, blood pressure), the UK osteoporosis consensus, the Otago falls programme, NICE (back pain) and PAR-Q+.
The research and design notes are in [docs/PLAN.md](docs/PLAN.md).

## Licence

Code: [MIT](LICENSE). Plans, food and text: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Use them freely, with credit.
Fonts: Archivo, IBM Plex Mono and Noto Sans (SIL Open Font License). Demo videos belong to their YouTube channels and are only embedded.
