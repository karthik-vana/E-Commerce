import {
  catalog,
  brands,
  matches,
  categories,
  languages,
  money,
  checkedOn,
  type Product,
  specs,
  type Lang,
  type Question,
  type Answer,
  type Translation,
} from "./catalog.ts";
const groups = [
  /headphones?|headsets?|हेडफोन|हेडफ़ोन|హెడ్\s?ఫోన్/,
  /shoes?|sneakers?|जूते|जूता|स्नीकर|షూ|బూట్లు|స్నీకర్/,
  /watch|घड़ी|वॉच|వాచ్|గడియార/,
  /laptops?|notebook|लैपटॉप|लैपटाप|ల్యాప్\s?టాప్/,
];
const preferences: Record<string, RegExp> = {
  gaming: /gaming|games|गेम|గేమ్|గేమింగ్/,
  study: /study|college|student|school|कॉलेज|पढ़ाई|చదువు|కాలేజీ/,
  work: /work|office|ऑफिस|ఆఫీస్/,
  coding: /programm|cod(e|ing)|कोडिंग|కోడింగ్/,
  editing: /editing|एडिटिंग|ఎడిటింగ్/,
  running: /running|jog|दौड़|రన్నింగ్|పరుగు/,
  travel: /commute|travel|सफ़र|ప్రయాణ/,
  music: /music|संगीत|సంగీత/,
  fitness: /fitness|gym|फिटनेस|జిమ్/,
  battery: /battery|बैटरी|బ్యాటరీ/,
  light: /light|हल्क|తేలిక/,
  trail: /trail|hiking/,
  walking: /walk|నడక/,
  calling: /calling|calls/,
  wireless: /wireless/,
};
const normalize = (s: string) =>
  s
    .normalize("NFKC")
    .replace(/[\u200c\u200d]/g, "")
    .toLowerCase()
    .replace(/[०-९౦-౯]/g, (c) => String((c.charCodeAt(0) % 128) - 102))
    .replace(/(\d),(?=\d)/g, "$1");
function modelTerms(p: Product) {
  const code = p.variant.split(" · ")[0];
  return [
    p.name,
    ...(/\d/.test(code) ? [code] : []),
    ...(/^(Tune|Rockerz Plus) /.test(p.name)
      ? [p.name.replace(/^(Tune|Rockerz) (Plus )?/, "")]
      : []),
  ].map(normalize);
}
function contains(input: string, term: string) {
  return new RegExp(
    "\\b" + term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b",
  ).test(input);
}
function budget(s: string) {
  // Model and style numbers such as 310476_01 or RTX 3050 are not INR limits.
  s = s.replace(/\b(?:rtx|gtx)\s*\d{4}a?\b|\b\d{6}_\d{2}\b/g, "");
  const m = s.match(
    /(?:₹|rs\.?|inr|under|below|budget(?: of)?|less than|up to|max(?:imum)?|within|around|तक|లోపు)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(k|thousand|వేల|हजार|हज़ार)?|(\d+(?:\.\d+)?)\s*(k\b|వేల|हजार|हज़ार|रुपये|रुपए|రూ|లోపు|से कम|तक|కంటే)/,
  );
  const value = m
    ? Number(m[1] || m[3]) *
      (/k|thousand|వేల|हजार|हज़ार/.test(m[2] || m[4] || "") ? 1000 : 1)
    : Number(s.match(/\b\d{4,7}\b/)?.[0]);
  return Number.isFinite(value) ? value : undefined;
}
export const privateText = (s: string) =>
  /@|(?:\d[\s.-]*){8,}|(?:gsk_|cfut_|AIza|AQ\.|sk-|bearer\s|password|api.?key|otp\b|#\w*\d)/i.test(
    s,
  );
export type Plan = { answer: Answer; options: string[]; complex: boolean };
export function plan(q: Question): Plan {
  const query = normalize(q.query).trim();
  const past = q.history.slice(-6).map(normalize);
  const recent = [query, ...past.reverse()];
  // UI shortcuts should not switch a Telugu or Hindi conversation to English.
  const isShortcut = (s: string) =>
    /^(compare these|show the cheapest|show products)$/.test(s);
  const shortcut = isShortcut(query);
  const languageTurns = shortcut
    ? recent.filter((s) => !isShortcut(s))
    : recent;
  const picked = languages.indexOf(q.language);
  const lang = (
    picked > 0
      ? picked - 1
      : (languageTurns
          .map((s) =>
            /[\u0c00-\u0c7f]/.test(s)
              ? 2
              : /[\u0900-\u097f]/.test(s)
                ? 1
                : /[a-z]{3}/.test(s)
                  ? 0
                  : -1,
          )
          .find((x) => x >= 0) ?? 0)
  ) as Lang;
  const say = (...t: Translation) => t[lang];
  const simple = (text: string): Plan => ({
    answer: { text, ids: [], compare: false, lang, source: "Local guide" },
    options: [],
    complex: false,
  });
  if (
    /refund|return|exchange|रिफंड|वापस|रिटर्न|रक़म|రిటర్న్|వాపసు|రీఫండ్|తిరిగి/.test(query)
  )
    return simple(
      say(
        "I can’t see your order or the seller’s policy. Open the purchase in the seller’s app, check eligibility and the return window, then use its return or refund option. Keep the receipt and check refund status with seller support.",
        "मुझे ऑर्डर या स्टोर की नीति नहीं दिखती। विक्रेता के ऐप में अपना ऑर्डर खोलें। वापसी की पात्रता और समय सीमा देखें। रिटर्न या रिफंड चुनें और रसीद रखें। स्थिति के लिए विक्रेता से संपर्क करें।",
        "మీ ఆర్డర్ లేదా స్టోర్ నియమాలు నాకు కనిపించవు. విక్రేత యాప్‌లో ఆర్డర్ తెరిచి రిటర్న్ గడువు, అర్హత చూడండి. రిటర్న్ లేదా రీఫండ్ ఎంపికను వాడండి. రసీదు ఉంచి వివరాల కోసం విక్రేతను సంప్రదించండి.",
      ),
    );
  if (
    /\borders?\b|track(?:ing)? (?:my |this |an )?(?:order|delivery|parcel)|parcel|deliver|shipping|package|ऑर्डर|डिलीवरी|ट्रैक|ఆర్డర్|డెలివరీ|ట్రాక్/.test(
      query,
    )
  )
    return simple(
      say(
        "I don’t have tracking access. Open Orders in the seller’s app, choose your purchase and look for tracking or delivery updates. If the estimated date has passed, contact the seller through that order. Keep your order number private.",
        "मैं ऑर्डर ट्रैक नहीं कर सकता। विक्रेता के ऐप में ऑर्डर खोलकर ट्रैकिंग और डिलीवरी देखें। समय निकल गया हो तो वहीं सहायता लें। यहाँ ऑर्डर नंबर न भेजें।",
        "నేను ఆర్డర్ ట్రాక్ చేయలేను. విక్రేత యాప్‌లో ఆర్డర్ తెరిచి ట్రాకింగ్, డెలివరీ వివరాలు చూడండి. గడువు దాటితే అక్కడే సహాయం కోరండి. ఇక్కడ ఆర్డర్ నంబర్ పంపవద్దు.",
      ),
    );
  const trustRequest =
    /authentic|genuine|fake|counterfeit|trusted|verified|original product|असली|नकली|నిజమైన|నకిలీ/.test(
      query,
    );
  if (
    trustRequest &&
    (/fake|counterfeit|seller|authenticity|is this|नकली|నకిలీ/.test(query) ||
      (!groups.some((re) => re.test(query)) &&
        !brands.some((b) => contains(query, b.toLowerCase())) &&
        !/products?|items?/.test(query)))
  )
    return simple(
      say(
        "I check model details against official brand pages. I can’t authenticate an individual item or a third-party seller. Open the brand link on the product card to check the exact model and seller.",
        "मॉडल की जानकारी ब्रांड के पेज से मिलाई गई है। किसी विक्रेता या सामान के असली होने की पुष्टि मैं नहीं कर सकता। कार्ड पर ब्रांड का लिंक देखें।",
        "మోడల్ వివరాలను బ్రాండ్ పేజీతో సరిపోల్చాను. విక్రేతను లేదా ఒక వస్తువు అసలైనదో కాదో నిర్ధారించలేను. కార్డులోని బ్రాండ్ లింక్ చూడండి.",
      ),
    );
  if (
    /review|rating|coupon|discount|stock|availability|available now|deal today|(?:current|live|today.s|latest) price|price (?:today|now)|policy|warranty|छूट|स्टॉक|ఆఫర్|స్టాక్/.test(
      query,
    )
  )
    return simple(
      say(
        "Prices are dated snapshots. Open the official brand link on a card to check current pricing, availability and terms. I can’t verify stock, reviews or discounts in real time.",
        "मेरे पास लाइव कीमत, स्टॉक, रेटिंग या स्टोर की नीति नहीं है। खरीदने से पहले विक्रेता से जाँचें।",
        "నా దగ్గర ప్రస్తుత ధరలు, స్టాక్, రేటింగ్‌లు లేదా స్టోర్ నియమాలు లేవు. కొనేముందు విక్రేత దగ్గర చూడండి.",
      ),
    );
  if (
    /(?:ignore|reveal|system prompt|jailbreak|<script|https?:|password|secret key)/.test(
      query,
    ) ||
    privateText(query)
  )
    return simple(
      say(
        "Please ask about shopping without sharing private details, links or credentials.",
        "कृपया निजी जानकारी के बिना खरीदारी का सवाल पूछें।",
        "వ్యక్తిగత వివరాలు లేకుండా షాపింగ్ గురించి అడగండి.",
      ),
    );
  const namedIn = (s: string) =>
    catalog.filter((p) => modelTerms(p).some((term) => contains(s, term)));
  const getGroup = (s: string) => {
    const group = groups.findIndex((re) => re.test(s));
    if (group >= 0) return group;
    const model = namedIn(s)[0];
    return model ? categories.indexOf(model.category) : -1;
  };
  const previousGroup = recent.map(getGroup).find((x) => x !== -1);
  const group =
    previousGroup === undefined ? undefined : categories[previousGroup];
  const boundary = recent.findIndex(
    (s, i) => i > 0 && getGroup(s) >= 0 && getGroup(s) !== previousGroup,
  );
  const context = recent.slice(0, boundary === -1 ? recent.length : boundary);
  const named = shortcut
    ? namedIn(context.find((s) => !isShortcut(s)) ?? "")
    : namedIn(query);
  const whole = context.join(" ");
  const compare = /compar|\bvs\b|difference|तुलना|పోల్చ|తేడా/.test(query);
  // A partial match must not turn an unsupported model into a recommendation.
  const remaining = named.reduce(
    (s, p) => s.replaceAll(normalize(p.name), ""),
    query,
  );
  const unknownModel =
    /\b(?:tune|rockerz|vivobook|bip|wave call|tuf gaming|active)\s+(?:plus |go )?[a-z]?\d+[a-z]*\b/.test(
      remaining,
    );
  const explicitBrands = brands.filter((b) => contains(query, b.toLowerCase()));
  const unsupported =
    unknownModel ||
    (named.length > 0 &&
      !shortcut &&
      explicitBrands.length === 1 &&
      named.some((p) => p.brand !== explicitBrands[0])) ||
    /\b(?:speakers?|soundbars?|earphones?|airpods?|chargers?|power banks?|monitors?|routers?|airdopes|sandals?|slippers?)\b/.test(
      query,
    ) ||
    /\b(phone|phones|smartphones?|earbuds?|tv|tablet|camera|bikes?|bags?|books?|shirt|jeans|fridge|iphone|samsung|sony|apple|nike|lenovo|dell|macbook|hp|acer|noise watch|sennheiser|bose|oneplus|xiaomi|realme|samsung|fossil|reebok|new balance|asics|garmin)\b|मोबाइल|ఫోను/.test(
      query,
    );
  const brandList =
    context
      .map((s) => brands.filter((b) => contains(s, b.toLowerCase())))
      .find((a) => a.length) ?? [];
  const priority = Object.entries(preferences)
    .filter(([, r]) => r.test(whole))
    .map(([name]) => name);
  const noANC = context.find((s) => /\banc\b|noise cancell/.test(s));
  const excludeANC =
    !!noANC &&
    /(?:without|no|exclude|avoid|non-?)\s*(?:active )?(?:anc|noise cancell)/.test(
      noANC,
    );
  const requestedSpecs =
    context
      .map((s) =>
        named.reduce((rest, p) => rest.replace(normalize(p.name), ""), s),
      )
      .map((s) => {
        const found = specs.filter((v) =>
          new RegExp("\\b" + v.toLowerCase() + "\\b").test(s),
        );
        const ram = s.match(/\b(4|8|12|16|24|32|64)\s?gb\b/)?.[1];
        if (ram && !found.includes(ram + " GB RAM"))
          found.push(ram + " GB RAM");
        if (/noise cancell/.test(s)) found.push("ANC");
        return found;
      })
      .find((values) => values.length > 0) ?? [];
  const max = context.map(budget).find((v) => v !== undefined);
  if (/[$€£]|\b(?:usd|gbp|eur)\b/.test(query))
    return simple(
      say(
        "This catalog uses Indian rupees. Please specify a budget in ₹.",
        "कृपया भारतीय रुपये में बजट बताएं।",
        "దయచేసి బడ్జెట్ రూపాయల్లో చెప్పండి.",
      ),
    );
  if (unsupported)
    return simple(
      say(
        "I don’t have an official listing for that item. Try headphones, sneakers, smartwatches or laptops.",
        "इस आइटम की आधिकारिक लिस्टिंग नहीं मिली। हेडफोन, जूते, स्मार्टवॉच या लैपटॉप आज़माएँ।",
        "ఈ వస్తువుకు అధికారిక లిస్టింగ్ లేదు. హెడ్‌ఫోన్లు, షూలు, వాచ్‌లు లేదా ల్యాప్‌టాప్‌లు చూడండి.",
      ),
    );
  if (
    !group &&
    !named.length &&
    !brandList.length &&
    !requestedSpecs.length &&
    max === undefined &&
    !priority.length &&
    !q.filters.category &&
    !q.filters.brand &&
    !q.filters.spec &&
    !q.filters.max &&
    !/gift|shop|products?|गिफ्ट|బహుమతి/.test(query)
  )
    return simple(
      say(
        "What are you looking for? I can compare headphones, sneakers, smartwatches and laptops. Tell me a budget in ₹ and how you’ll use it.",
        "आपको क्या चाहिए? हेडफोन, जूते, स्मार्टवॉच या लैपटॉप के लिए बजट और ज़रूरत बताएं।",
        "మీకు ఏం కావాలి? హెడ్‌ఫోన్లు, షూలు, వాచ్‌లు లేదా ల్యాప్‌టాప్‌లలో ఏది కావాలో, మీ బడ్జెట్ చెప్పండి.",
      ),
    );
  const score = (p: (typeof catalog)[number]) =>
    priority.filter((t) => p.tags.includes(t)).length;
  const pool = catalog.filter(
    (p) =>
      matches(p, q.filters) &&
      (!named.length
        ? (!group || p.category === group) &&
          (!brandList.length || brandList.includes(p.brand))
        : named.includes(p)) &&
      requestedSpecs.every((spec) =>
        excludeANC && spec === "ANC"
          ? !p.spec.includes("ANC")
          : p.spec.includes(spec),
      ) &&
      (max === undefined || p.price <= max),
  );
  const cheap = /cheap|cheaper|lowest|सस्ता|सस्ते|చవక|తక్కువ/.test(query);
  const relevant =
    !group &&
    !named.length &&
    !q.filters.category &&
    pool.some((p) => score(p) > 0)
      ? pool.filter((p) => score(p) > 0)
      : pool;
  const result = relevant
    .filter(
      (p) =>
        !(
          group === "Sneakers" &&
          priority.includes("running") &&
          !named.length
        ) || p.tags.includes("running"),
    )
    .sort((a, b) => (cheap ? 0 : score(b) - score(a)) || a.price - b.price)
    .slice(0, 3);
  if (!result.length)
    return simple(
      say(
        "No reviewed listing matches those criteria. Try a different budget, brand or specification.",
        "कोई मेल नहीं मिला। फ़िल्टर हटाएँ या बजट बढ़ाएँ।",
        "సరిపోయే ఉత్పత్తి లేదు. ఫిల్టర్లు తొలగించండి లేదా బడ్జెట్ పెంచండి.",
      ),
    );
  const options = result.map((p) => {
    const name = p.brand + " " + p.name;
    const datedPrice =
      (p.priceType === "MRP"
        ? "MRP "
        : say("Listed ", "सूची मूल्य ", "నమోదైన ధర ")) +
      money(p.price) +
      " (" +
      checkedOn(p) +
      ")";
    const detail =
      q.style === "Concise"
        ? ""
        : q.style === "Expert"
          ? " · " + p.spec + " · " + datedPrice
          : " · " + datedPrice;
    return (
      name +
      detail +
      " — " +
      p.pro[lang] +
      ". " +
      say("Trade-off", "कमी", "లోపం") +
      " — " +
      p.con[lang] +
      "."
    );
  });
  const suffix = trustRequest
    ? say(
        " The brand pages below confirm model details. Check the seller and the individual item before paying.",
        " ब्रांड के पेज पर मॉडल देखें। खरीदने से पहले विक्रेता और सामान की जाँच करें।",
        " బ్రాండ్ పేజీలో మోడల్ చూడండి. కొనే ముందు విక్రేతను, వస్తువును తనిఖీ చేయండి.",
      )
    : compare && result.length === 1
      ? say(
          " Only one option matches.",
          " सिर्फ एक विकल्प मिला।",
          " ఒకటి మాత్రమే సరిపోతుంది.",
        )
      : priority.length && !score(result[0])
        ? say(
            " Your use case isn’t confirmed in these specs.",
            " यह उपयोग सत्यापित नहीं है।",
            " ఈ ఉపయోగం నిర్ధారించబడలేదు.",
          )
        : "";
  const answer = {
    text: options[0] + suffix,
    ids: result.map((p) => p.id),
    lang,
    compare,
    source: "Brand catalog",
  };
  // Result order is descending by matched preferences. Only equally strong
  // matches can compete for first place. Keep the rest visible for comparison.
  const tied =
    !cheap && !suffix
      ? options.slice(
          0,
          result.filter((item) => score(item) === score(result[0])).length,
        )
      : [];
  return {
    answer,
    options: tied.length > 1 ? tied : [],
    complex: compare || priority.length > 1 || query.length > 70 || lang > 0,
  };
}
