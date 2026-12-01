# Ads: first campaign

The plan for MimiPets' first paid ads: one product, one channel, three videos, one week.

- **Product:** Warming Sleeping Bag Bed (Cama saco de dormir térmica), from €36.90.
  It's in season, it can be given as a present, a cat burrowing into it is a video people
  watch to the end, and its price leaves room to pay for ads. The paw washer is next, for
  January's rain and mud.
- **Channel:** Instagram + Facebook (Meta), Reels and Stories. One campaign runs on both.
- **Budget:** about €15 a day for 7 days (about €105), then keep what works.

## 1. Tracking (once, before the first ad)

The storefront side is built (see the README, "Ads and the Meta Pixel"). What's left is in
Shopify and Meta:

1. **Meta accounts.** Create a Business portfolio at business.facebook.com, with a Facebook
   page and an Instagram professional account for MimiPets. Then set
   `NEXT_PUBLIC_INSTAGRAM_HANDLE` so the site's Contact page shows it.
2. **Shopify's Facebook & Instagram app.** In Shopify admin: Sales channels → add
   "Facebook & Instagram". Connect the Business portfolio, page, Instagram account and ad
   account. Let it create the pixel (Meta calls it a "dataset") and set data sharing to
   **Maximum**. This sends **Purchase** events from Shopify's checkout, server to server, and
   syncs the products into a Meta catalog.
3. **Pixel ID on the site.** Copy the pixel ID from Meta Events Manager into
   `NEXT_PUBLIC_META_PIXEL_ID` on the host (Vercel or Railway) and redeploy. It is a
   `NEXT_PUBLIC_` value, so it only takes effect after a new build.
4. **Shopify's cookie banner for checkout.** Checkout runs on Shopify's domain, so the
   storefront's banner answer doesn't carry over. In Shopify admin: Settings → Customer
   privacy → turn on the cookie banner for the EU.
5. **Verify the domain.** In Meta Business settings → Brand safety → Domains, add
   `mimipets.shop` and verify it (DNS TXT record).
6. **Test.** Install the "Meta Pixel Helper" Chrome extension, open the site, click
   **Aceptar**, open a product and add it to the cart. Events Manager → Test events should
   show PageView, ViewContent and AddToCart. Then place a real order with a discount code and
   check that Purchase arrives.

**Catalog IDs.** Events use the IDs Shopify's app gives catalog products
(`shopify_ES_<product>_<variant>`). If Events Manager reports a low catalog match rate, open
the catalog in Commerce Manager, look at one product's "Content ID", and set
`NEXT_PUBLIC_META_CATALOG_COUNTRY` to the country in it.

## 2. Timing

Orders ship from China and take 9–21 days (1–3 days to process, 8–18 in transit).

| Dates | Angle | Can the ad promise a date? |
| --- | --- | --- |
| Now → 14 Dec | **Regalo de Reyes** (6 January), plus cold nights | "Pide antes del 14 de diciembre y llega para Reyes" |
| 15 Dec → February | **Noches frías** (cold nights), no gift deadline | No. Don't mention dates |

Don't promise Christmas (24–25 Dec) delivery: an order placed now may arrive on the 22nd,
but not reliably.

## 3. The three videos

Film them yourself with a phone and the real bed. Real videos earn more trust than
product photos or AI images. All three:

- **Vertical 9:16**, 12–20 seconds, daylight, the phone held at the cat's height.
- **Text on screen** (most people watch with the sound off): white, large, in the middle
  third, clear of the top and bottom edges where Instagram puts its buttons.
- **The first 2 seconds decide everything.** That's the only thing that changes between the
  three videos.
- End with the bed in shot and the text **"MimiPets · Cama saco térmica · mimipets.shop"**.

Name the ads exactly `A-frio`, `B-escondite`, `C-reyes`. The tracking tags below use these
names to show which video sold.

### A · `A-frio` ("the cold cat")

| Time | Shot | Text on screen |
| --- | --- | --- |
| 0–2 s | Cat curled up tight on a cold surface (floor, windowsill), shot from close | **¿Tu gato también busca calor por toda la casa?** |
| 2–6 s | You place the bed beside it. The cat sniffs, steps in | *Le pusimos esto…* |
| 6–12 s | Cat turns, burrows under the flap, only its face shows | **Forro de borreguito por dentro. Se mete solo.** |
| 12–16 s | Close-up of the bear ears, then the cat asleep | *Cama saco térmica · desde 36,90 €* |

### B · `B-escondite` ("where's the cat?")

| Time | Shot | Text on screen |
| --- | --- | --- |
| 0–2 s | The bed with a lump moving inside, or just a tail sticking out | **¿Dónde está el gato? 👀** |
| 2–5 s | Head slowly peeks out of the opening | *Ah, ahí.* |
| 5–10 s | Pull back: the whole bed, ears, the cat settling in | **No ha salido en todo el día.** |
| 10–15 s | Hand pressing the soft lining, then the cat again | *Cama saco térmica · desde 36,90 €* |

### C · `C-reyes` ("the present")

Use only until 14 December.

| Time | Shot | Text on screen |
| --- | --- | --- |
| 0–2 s | Hands opening the parcel. The cat's head appears in the box immediately | **El regalo de Reyes que sí va a usar** |
| 2–7 s | Bed comes out, gets fluffed up, set on the sofa | *Cama saco térmica con orejitas* |
| 7–13 s | Cat claims it within seconds and curls up | **Pide antes del 14 de diciembre y llega para Reyes** |
| 13–16 s | Asleep inside | *Desde 36,90 € · envío gratis desde 40 €* |

**Creators.** Send a free bed to 5–10 small Spanish cat accounts (5k–50k followers) with this
brief and these three ideas, and ask permission to run their video as an ad ("partnership
ad"). Their videos often beat your own.

## 4. Ad text

Meta shows about 125 characters before "… más". Put three of each into the ad and let Meta
mix them.

**Main text**
1. Cuando bajan las temperaturas, tu gato busca un sitio calentito. Esta cama saco con forro
   de borreguito se lo da. 🐾
2. Se mete dentro y no sale. Cama saco térmica con orejitas, para gatos y perros pequeños.
3. *(until 14 Dec)* El regalo de Reyes que tu gato sí va a usar. Pide antes del 14 de
   diciembre y llega a tiempo. 🎁

**Headline**
1. Cama saco térmica · desde 36,90 €
2. Compra 2 y ahorra un 10 %
3. Envío gratis desde 40 € (talla M)

**Button:** Comprar (Shop now). **Link:** the product page,
`https://mimipets.shop/es/products/warming-sleeping-bag-bed` (check the handle matches the one
in Shopify).

**URL parameters** (Ad → Tracking → URL parameters). Meta fills in the `{{…}}` parts:

```
utm_source={{site_source_name}}&utm_medium=paid&utm_campaign={{campaign.name}}&utm_content={{ad.name}}
```

## 5. Campaign set-up in Ads Manager

- **Objective:** Sales (Ventas), conversion location Website, optimisation event
  **Purchase**, using the pixel from step 1.
- **Budget:** €15/day on the campaign (Advantage campaign budget).
- **Audience:** Spain, ages 25–60, everything else left broad (Advantage+ audience). Don't add
  interests: with a small budget, Meta finds buyers better on its own.
- **Placements:** Advantage+ (automatic).
- **Ads:** one ad set with the three videos `A-frio`, `B-escondite`, `C-reyes`.
- **Languages:** Spanish only. English visitors are a small share; a separate English ad isn't
  worth it yet.

## 6. Reading the results (after 7 days)

Don't change anything for the first 3–4 days: every change restarts Meta's learning.

Work out your **break-even cost per sale** first: average order (about €40) minus what you
pay the supplier, minus shipping, minus Shopify and payment fees. That's the most an ad can
spend to win one sale without losing money.

| What you see | What it means | Do |
| --- | --- | --- |
| A video's **hook rate** (3-second views ÷ impressions) under 25 % | The opening doesn't stop people scrolling | Pause it; film a new opening |
| Link click-through under 1 % | People watch but don't care | Change the text and the offer at the end |
| Clicks but almost no **AddToCart** | The product page or the price puts people off | Check the page on a phone; try "Compra 2" |
| AddToCart but few **Purchases** | Checkout surprises (shipping cost, delivery time) | Test free shipping above €35 |
| Cost per purchase under break-even | It works | Raise the budget by 20 % every 3 days, no more |

After week one: keep the winning video, film 2 new openings in its style, and add the paw
washer as a second campaign in January.
