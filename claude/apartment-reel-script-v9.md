# Apartment-price Reel: script v9 (mock-up v9)

Based on v8 (v6 chart + v7 first frame). Changes from Sharon's Nov 28 notes:
- Hook question: **כמה שנות משכורת צריך כדי לקנות דירה בישראל?**, on the outro's torn paper strip
  (`public/brand/torn_strip.png` = end-card asset `tag_photo.png`, same 1200 × 256 size and tape piece), highlighter on
  "שנות משכורת".
- Price on the tag slightly smaller; the tag hangs from the 2nd-floor balcony of the right-hand building.
- Across the cut the same tag slaps onto the notebook page (paper sound), then leaves after about 2 s (soft whoosh).
- 1995-2007 in 4 s, then about 1 s per year from 2008.
- DISCREPANCY → **DISPARITY**. It lands only once prices lead salaries by 45 index points (2016-17), with a soft thump.
- The gap bar: yellow highlighter while prices lead; pale blue, hatched and dashed while salaries lead (1996-2011).
- The y-axis now has a value every 50%. The value of the last threshold passed by the top line of the gap is bold (red
  when prices lead, blue when salaries lead); the previous one goes back to normal.
- Payoff: push-in on the gap from 2018 to 2025 and a shake + stamp thud at the 2021-2022 break-away.
- The small EXORBITANT callback tag at the end is removed.
- Last 2 s before the end card: sticky note **תייגו חבר שחוסך לדירה** (tape sound), chart dimmed slightly.
- Total 33.4 s (story 29.2 s + end card 4.2 s).

## Spoken lines
1. כמה שנות משכורת צריך כדי לקנות דירה בישראל?  *(0-3.2 s, on the strip)*
2. Apartment prices in Israel have become exorbitant.  *(after the cut)*
3. Watch the disparity between prices and salaries.  *(as DISPARITY lands, about 2016-17)*
4. ואז המחירים זינקו.  *(over 2021-2022, with the shake)*
5. תייגו חבר שחוסך לדירה.  *(last 2 s)*

## Open
- The new hook asks *how many years of salary*, but the chart never answers it. The verified answer is 14.3 years
  (CBS, 2025: average price ₪2,330,800 ÷ 12 × ₪13,592). Suggest adding it as one short line or a note at 2025.
- No Hebrew gloss under DISPARITY in this version (the v6 chart had none); the series rule asks for one (פער).

## Mock-up v10 (Sharon, Nov 28; same script as v9)
- The hook strip is taller (350 px image, text inside it) and tears on exactly like the outro's handle strip: a ragged
  tear line rips across left to right in 12 frames while the free end lifts, then it bobs and settles and the tape
  stretches on (ported from `end-card/src/card.html`, frames 40-58 there = 0-18 here).
- Colours: while salaries lead, the bold y value and the hatched gap bar are **green** (#2E8B57); once prices lead, the
  bold y value, the gap bar and the DISPARITY label are **crimson** (#D7153A). Line colours unchanged.
- The slow-down around 7-8 s was the hard switch from fast to slow plus an ease-in that nearly stopped the counter. The
  year now follows a speed curve that eases from fast to slow over about 1.3 s, so it never stalls.
- The push-in (zoom) is removed completely; the shake and thud at 2021-2022 stay.
- The tag's drop is damped so it no longer flashes at the bottom of the frame.

## Mock-up v11 (Sharon, Nov 28)
- The hook is answered: when the chart reaches 2025 (25.2 s) a paper note pops in with a soft thump:
  **14.3 שנות משכורת** (highlighted) / **לדירה ממוצעת (למ״ס, 2025)**. It stays through the share note.
  Source: CBS Table 2.2 2025 average price ₪2,330,800 ÷ (12 × CBS 2025 average monthly wage ₪13,592) = 14.29 years,
  gross wage per employee job.
- Suggested spoken line at that moment: "התשובה: יותר מארבע עשרה שנות משכורת." (to record with the others).
- DISPARITY label back to its v9 look (white paper, dark ink border and text, dark pointer).
- The crimson gap bar now looks and moves like the green one: hatched, dashed outline, steady width (no pulsing).

## Mock-up v12 (Sharon, Nov 29)
- Crimson gap bar fixed: its stripe pattern had been defined inside the price tag's SVG, which is not on screen during
  the chart, so it rendered empty. Both bars (green while salaries lead, crimson once prices lead) are now filled,
  20 px wide, with diagonal stripes that slide continuously, and the same dashed outline.
- Crossover moment (early 2012, 11.9 s): when the price line passes the salary line, three rings pulse out of the
  crossing point with a burst of ink strokes, a short white flash, a stamp thud, and a crimson callout
  "מחיר הדירה עוקף את השכר / 2012" for about 2 s. The bar switches from green to crimson at the same moment.
  Data check: price index 201.6 vs wage index 201.8 in 2012 (1995 = 100), 219.9 vs 206.8 in 2013; the lines meet in
  the first weeks of 2012 on the annual-average interpolation.
- Axis check: x-axis year labels (every 5 years, shown as reached and kept 95 px apart as the axis stretches) and
  tick marks; a y-axis caption "% growth since 1995". The y values (0% to +300% in steps of 50), the tip labels
  (+X% since 1995) and the year slider all describe the same thing: growth since 1995, CBS data, annual averages.

## Mock-up v13 (Sharon, Nov 29)
- y-axis caption "% growth / since 1995" moved to the left of the axis, above the values.
- Crossover: the ink burst around the dot is removed (rings and flash stay); the callout is white with black text.
- Title redesigned: "Apartment Prices" in the red of its line, a small grey "vs.", "Salaries" in the blue of its line
  (the title doubles as the legend), a hand-drawn underline, and a smaller "Israel · 1995–2025 · CBS data".
- Sound: no thump when DISPARITY appears and no hit at the 2021-2022 break-away (the animations stay). Remaining
  effects: tag thud and tick, page slap, tag whoosh, crossover thud, answer thump, room tone, end-card sound.
- The tag-a-friend note is removed (and its sound and dimming).
- The answer is a big centred banner on the same torn paper as the hook, torn on the same way at 2025 (25.2 s):
  "14.3 שנות משכורת" (104 px, highlighted) / "לדירה ממוצעת (למ״ס, 2025)".
- The Hebrew gloss "פער" appears in crimson under DISPARITY for the last 2.7 s of the chart.
- Total 33.4 s (story 29.2 s + end card 4.2 s).
- Spoken lines now: 1. hook question; 2. Apartment prices in Israel have become exorbitant.; 3. Watch the disparity
  between prices and salaries.; 4. ואז המחירים זינקו.; 5. התשובה: יותר מארבע עשרה שנות משכורת. (the tag-a-friend line is dropped)

## Mock-up v14 (Sharon, Nov 29)
- DISPARITY gets a yellow highlighter swipe about 0.5 s after it appears.
- Chart title back to the v12 look (one ink colour, handwriting font), wrapped as "Apartment Prices / vs. Salaries";
  the hand-drawn underline is removed; the small line "Israel · growth since 1995 · CBS data" stays.
- The dashed horizontal gridlines at +100/+200/+300% are removed.
- The notebook grid is much fainter (#F0F1F3, 1 px lines).
- Text centred on both torn strips (the hook question and the 14.3 answer), horizontally on the frame and vertically
  on the paper band of the strip image (rows 16-128 of 148).

## Mock-up v15 (Sharon, Nov 29)
- Title: "Apartment Prices / vs. Salaries in Israel"; the small grey line under it is removed.
- The gloss פער under DISPARITY is black.
- No sound when the answer page tears on.
- The answer page is much thicker (about 520 px) and covers the bottom of the chart (from just below the +212% label
  to below the year labels). It is built from the outro strip itself: its real torn top and bottom edges
  (`public/brand/torn_strip_top.png`, `torn_strip_bottom.png`, cut from `torn_strip.png`) with plain paper (#F4F4F4,
  the strip's own colour) between, so the texture is not stretched. Same tear-on animation. Text centred on the page.

## Mock-up v16 (Sharon, Nov 29)
- Chart title moved lower (top at y 205) and centred on the full frame width.
- All sound effects removed, including the room tone. The only sound left is the brand end card's own sound
  (part of the fixed card). Sound design will be redone with Sharon's voiceover in the final build.
- The price tag that slaps onto the page leaves sooner (1.3 s after the cut instead of 2.1 s) and faster (0.23 s).

## Mock-up v17 (Sharon, Nov 29)
- The 14.3-years page moved down: it now starts at y 1130 (was 985) and is a little shorter (430 px), so the chart
  shows down to about +150% above it. The text stays centred on the page and above the safe-area line (y 1480).

## Mock-up v18 (Sharon, Nov 29)
- The whole chart moved 20 px to the right (axes, lines, y values and caption, year labels, bars, DISPARITY).
- To keep the tip labels inside the right safe zone (they already reached x 977 in v17), they are a little smaller
  (number 42 px, name 32 px) and sit closer to the gap bar; they now end at x 950.

## Mock-up v19 (Sharon, Nov 29)
- "vs." in the title is regular weight (the rest of the title stays bold).
- Tip labels back to full size (number 52 px, name 38 px), as in v17; the chart keeps the 20 px shift to the right.
  The plot itself never changed size (550 × 800 px); only the labels had been reduced in v18.
- Open: with full-size labels and the shift, the labels end at x ≈ 997, about 47 px inside the right-hand area where
  Instagram shows its buttons (the safe zone ends at x 950; v17 reached 977).
