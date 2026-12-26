# India catalog sources

The catalog contains 14 products from 6 brands. The links below go directly to the brand's India website. Select the named variant if the page opens with a different default.

## What was checked

A manual review on 26 December 2026 matched model names, available variant identifiers, the stated INR amounts and selected specifications to the linked pages. **Listed** is the displayed product price before any extra coupon. **MRP** is the maximum retail price and can differ from a sale price. The ASUS TUF row uses MRP only. Battery figures are manufacturer claims under stated conditions.

The catalog cannot authenticate a physical item or a third-party seller. It does not track stock, store policies, current prices, delivery dates or reviews. Check the brand page and confirm the variant, seller, amount, applicable warranty and return terms before buying. These are direct links with no affiliate parameters.

| Official brand page | Variant or product code | INR | Basis | Selected specifications |
| --- | --- | ---: | --- | --- |
| [boAt Rockerz Plus 450 ANC](https://www.boat-lifestyle.com/products/boat-rockerz-plus-450-anc) | Black Sabre | ₹2,999 | Listed | ANC · Bluetooth 6.0 · 40 mm |
| [boAt Rockerz 425](https://www.boat-lifestyle.com/products/rockerz-425-wireless-bluetooth-headphone) | Black | ₹1,399 | Listed | Bluetooth 5.2 · 40 mm · Dual pairing |
| [JBL Tune 520BT](https://in.jbl.com/JBLT520BTBLK.html) | JBLT520BTBLK · Black | ₹2,999 | Listed | Bluetooth 5.3 · On-ear · 157 g |
| [JBL Tune 770NC](https://in.jbl.com/TUNE770NC.html) | JBLT770NCBLU · Blue | ₹5,499 | Listed | Adaptive ANC · Over-ear · 232 g |
| [ASUS Vivobook 15](https://in.store.asus.com/light-weight-laptop-asus-vivobook-15-x1504vap-bq1543ws.html) | X1504VAP-BQ1543WS | ₹79,990 | Listed | Core 5 120U · 16 GB RAM · 512 GB SSD |
| [ASUS Vivobook Go 15](https://in.store.asus.com/asus-vivobook-go-15-e1504fa-bq5489ws-amd-ryzen-student-laptop.html) | E1504FA-BQ5489WS | ₹47,990 | Listed | Ryzen 3 · 8 GB RAM · 256 GB SSD |
| [ASUS TUF Gaming F16](https://in.store.asus.com/gaming-laptop-asus-tuf-gaming-f16-fx607vb-rl087ws.html) | FX607VB-RL087WS | ₹96,990 | MRP | RTX 3050A · 16 GB RAM · 512 GB SSD |
| [Amazfit Bip 6](https://in.amazfit.com/products/bip-6) | Black | ₹8,999 | Listed | 1.97″ AMOLED · GPS · Bluetooth calls |
| [Amazfit Active 2 Square](https://in.amazfit.com/products/active-2-square) | Black · Extra red strap | ₹13,999 | Listed | 1.75″ AMOLED · GPS · Sapphire |
| [boAt Wave Call 3](https://www.boat-lifestyle.com/products/wave-call-3-bluetooth-calling-smartwatch) | Bold Black | ₹1,199 | Listed | 1.83″ HD · IP68 · Bluetooth calls |
| [boAt Lunar Oasis](https://www.boat-lifestyle.com/products/lunar-oasis-amoled-display-smartwatch) | Olive Green | ₹2,499 | Listed | 1.43″ AMOLED · IP68 · Bluetooth calls |
| [adidas Brace Walk](https://www.adidas.co.in/brace-walk-shoes/IU6251.html) | IU6251 · Green | ₹2,400 | Listed | Men’s · Walking · Sportswear |
| [PUMA Fade Pro](https://in.puma.com/in/en/pd/pro-fade-running-shoes/310476) | 310476_01 · Navy-Bluemazing | ₹5,039 | Listed | Mesh · 6 mm drop · Rubber |
| [PUMA Softride Frequence Street](https://in.puma.com/in/en/pd/softride-frequence-street-running-shoes/311727) | 311727_01 · Black-Glacial Gray | ₹3,359 | Listed | Textile · Rubber · Laces |

## Refresh procedure

1. Open the link, check the domain and select the precise variant. Remove the record from recommendations if the brand retires the page or the variant cannot be verified. Avoid marketplaces, third-party redirects, search results and inferred prices.
2. Check identifiers, specifications and the displayed price type, including mobile and desktop defaults. Update the English, Hindi and Telugu notes and the individual review date in [the catalog](../src/catalog.ts). Keep IDs stable for the same variant. Give different variants new IDs.
3. Revise this table and the matching benchmarks. Run `npm test`, `npm run build` and `npm run e2e`. Check links, budget filtering, chat, exports and comparisons in the production build. Tests enforce source domains and data consistency. They cannot establish that an external page is unchanged.
4. Review monthly or earlier if the brand changes a listing. The UI flags older prices as historical after 30 days. This is a reminder, not a live price feed.
