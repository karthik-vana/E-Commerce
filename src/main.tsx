import { createRoot } from "react-dom/client";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Plus,
  Heart,
  Scale,
  LayoutGrid,
  Search,
  PanelLeft,
  Menu,
  MessageSquare,
  Trash2,
  Settings,
  Sun,
  Moon,
  SlidersHorizontal,
  Globe2,
  SendHorizontal,
  Square,
  Headphones,
  Gift,
  Download,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Copy,
  X,
  Package,
  Info,
  ChevronDown,
  LockKeyhole,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";
import {
  catalog,
  brands,
  checkedOn,
  money,
  categories,
  photo,
  languages,
  matches,
  emptyFilters,
  product,
  type Question,
  type Answer,
} from "./catalog.ts";
import {
  load,
  ask,
  persist,
  fresh,
  eraseDeviceData,
  type Store,
  type Turn,
} from "./session.ts";
import { Select, FilterFields } from "./filters.tsx";
import { privateText, plan } from "./engine.ts";
import "./style.css";
const Cards = lazy(() =>
  import("./shop.tsx").then((m) => ({ default: m.Cards })),
);
const Comparison = lazy(() =>
  import("./shop.tsx").then((m) => ({ default: m.Comparison })),
);
const pages = ["Shopping assistant", "Explore", "Wishlist", "Compare"];
const initial = [
  "Headphones under ₹5,000",
  "Compare smartwatches",
  "Gift ideas under ₹3,000",
];
const labels = ["Auto", "English", "हिन्दी", "తెలుగు"];
function Loading() {
  return (
    <div className="loading" role="status" aria-label="Preparing results">
      <i />
      <i />
      <i />
    </div>
  );
}
function App() {
  const [store, update] = useState(load),
    [page, setPage] = useState(0),
    [active, setActive] = useState("");
  const [collapsed, collapse] = useState(false),
    [drawer, openDrawer] = useState(false),
    [dialog, open] = useState("");
  const [search, setSearch] = useState(""),
    [question, draft] = useState(""),
    [filter, setFilter] = useState(emptyFilters),
    [form, setForm] = useState(emptyFilters);
  const [pending, wait] = useState(""),
    [partial, stream] = useState(""),
    [error, fail] = useState(""),
    [notice, notify] = useState("");
  const [providers, configure] = useState<string[]>([]),
    [target, setTarget] = useState(""),
    [term, find] = useState("");
  const modal = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLTextAreaElement>(null),
    main = useRef<HTMLElement>(null),
    request = useRef<AbortController | null>(null),
    nav = useRef<HTMLDialogElement>(null);
  const chat = store.chats.find((c) => c.id === active),
    turns = chat?.turns ?? [],
    last = turns.at(-1);
  const home = !page && !chat && !pending;
  const count = Object.values(filter).filter(Boolean).length;
  function patch(values: Partial<Store>) {
    update((old) => ({ ...old, ...values }));
  }
  useEffect(() => {
    try {
      persist(store);
    } catch {
      notify("Device storage unavailable. Changes are temporary.");
    }
  }, [store]);
  useEffect(() => {
    document.documentElement.dataset.theme = store.dark ? "dark" : "light";
  }, [store.dark]);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => notify(""), 3000);
      return () => clearTimeout(t);
    }
  }, [notice]);
  useEffect(() => {
    if (dialog) modal.current?.showModal();
    else modal.current?.close();
  }, [dialog]);
  useEffect(() => {
    if (drawer) nav.current?.showModal();
    else nav.current?.close();
  }, [drawer]);
  useEffect(() => {
    const c = new AbortController();
    fetch("/api/chat", { signal: c.signal })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.providers)) configure(d.providers);
      })
      .catch(() => {});
    const resize = () => {
      if (innerWidth > 780) openDrawer(false);
    };
    const shortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (innerWidth <= 780) openDrawer(true);
        else collapse(false);
        setTimeout(
          () =>
            document
              .querySelector<HTMLInputElement>(
                innerWidth <= 780
                  ? "dialog[open].drawer input"
                  : "aside:not([hidden]) input",
              )
              ?.focus(),
          50,
        );
      }
    };
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", shortcut);
    return () => {
      c.abort();
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", shortcut);
    };
  }, []);
  useEffect(() => {
    const viewport = main.current;
    if (!viewport || page || home) return;
    const row = viewport.querySelector(".thread > section:last-of-type .user");
    const latest = pending ? viewport.querySelector(".thread > .user") : row;
    if (latest)
      viewport.scrollTop +=
        latest.getBoundingClientRect().top -
        viewport.getBoundingClientRect().top -
        12;
  }, [pending, active, page, turns.length]);
  function stop() {
    if (pending) draft(pending);
    request.current?.abort();
    request.current = null;
    wait("");
    stream("");
  }
  function go(n: number, id = "") {
    stop();
    setPage(n);
    setActive(id);
    openDrawer(false);
    setSearch("");
    open("");
    fail("");
    draft("");
    find("");
    setFilter(
      store.chats.find((c) => c.id === id)?.turns.at(-1)?.q.filters ??
        emptyFilters,
    );
    main.current?.scrollTo({ top: 0 });
    setTimeout(() => {
      if (!n && !id) input.current?.focus();
      else main.current?.focus();
    }, 0);
  }
  function toggle(id: string, key: "compare" | "saved") {
    const list = store[key],
      added = !list.includes(id);
    if (added && key === "compare" && list.length === 3) {
      notify("Compare up to three. Remove a selection to add another.");
      return;
    }
    patch({ [key]: added ? [...list, id] : list.filter((v) => v !== id) });
    if (key === "saved")
      notify(added ? "Saved to wishlist" : "Removed from wishlist");
  }
  const selection = { saved: store.saved, compare: store.compare, toggle };
  function finish(id: string, turn: Turn, previous: Turn[]) {
    update((s) => ({
      ...s,
      chats: [
        { id, turns: [...previous, turn].slice(-24) },
        ...s.chats.filter((c) => c.id !== id),
      ].slice(0, 20),
    }));
    setActive(id);
  }
  async function send(raw: string, regen = false) {
    const query = raw.trim();
    if (!query || request.current) return;
    const previous = regen ? turns.slice(0, -1) : turns;
    const q: Question = {
      query,
      language: store.language,
      style: store.style,
      cloud: store.cloud && !!providers.length,
      filters: regen && last ? last.q.filters : filter,
      history: previous
        .map((t) => t.q.query)
        .filter((s) => !privateText(s))
        .slice(-6),
    };
    const controller = new AbortController();
    request.current = controller;
    wait(query);
    draft("");
    stream("");
    fail("");
    const id = active || crypto.randomUUID();
    try {
      let a: Answer;
      if (privateText(query)) a = plan(q).answer;
      else
        try {
          a = await ask(q, controller.signal, (s) => stream((old) => old + s));
        } catch (e) {
          if (controller.signal.aborted) return;
          if (e instanceof Error && e.message.startsWith("Too many")) {
            fail(e.message);
            draft(query);
            return;
          }
          a = { ...plan(q).answer, source: "Offline · saved catalog" };
        }
      if (!controller.signal.aborted) finish(id, { q, a }, previous);
    } finally {
      if (request.current === controller) {
        request.current = null;
        wait("");
        stream("");
      }
    }
  }
  function vote(i: number, v: number) {
    if (!chat) return;
    patch({
      chats: store.chats.map((c) =>
        c.id !== chat.id
          ? c
          : {
              ...c,
              turns: c.turns.map((t, j) =>
                i === j ? { ...t, vote: t.vote === v ? 0 : v } : t,
              ),
            },
      ),
    });
    notify("Feedback updated on this device");
  }
  function answerWithSources(a: Answer) {
    return [
      a.text,
      ...a.ids.map((id) => {
        const p = product(id);
        return (
          p.brand +
          " " +
          p.name +
          " · " +
          p.variant +
          " · " +
          p.priceType +
          " " +
          money(p.price) +
          " · Checked " +
          checkedOn(p) +
          " · " +
          p.source
        );
      }),
    ].join("\n");
  }
  function exportChat() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          turns
            .map(
              (t) =>
                "You · " + t.q.query + "\nShopMind · " + answerWithSources(t.a),
            )
            .join("\n\n"),
        ],
        { type: "text/plain" },
      ),
    );
    a.download = "ShopMind-chat.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const history = store.chats.filter((c) =>
    c.turns.some((t) =>
      (t.q.query + " " + t.a.text).toLowerCase().includes(search.toLowerCase()),
    ),
  );
  const sidebar = (
    <>
      <div className="brand">
        <img src="/mark.svg" width="34" height="36" alt="" />
        ShopMind <span>AI</span>
        <button
          aria-label="Close navigation"
          className="icon mobile"
          onClick={() => openDrawer(false)}
        >
          <X />
        </button>
      </div>
      <button className="primary new" onClick={() => go(0)}>
        <Plus />
        New chat
      </button>
      <nav>
        {[LayoutGrid, Heart, Scale].map((Icon, i) => (
          <button
            key={i}
            aria-current={page === i + 1 ? "page" : undefined}
            onClick={() => go(i + 1)}
          >
            <Icon />
            {pages[i + 1]}
            {i > 0 && (
              <span>{i === 1 ? store.saved.length : store.compare.length}</span>
            )}
          </button>
        ))}
      </nav>
      <div className="recent">
        <h2>Recent chats</h2>
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="Search chats"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search chats"
          />
        </label>
      </div>
      <div className="history">
        {history.map((c) => (
          <div key={c.id} className={c.id === active ? "selected" : ""}>
            <button onClick={() => go(0, c.id)}>
              <MessageSquare />
              <span>{c.turns[0].q.query}</span>
            </button>
            <button
              aria-label="Delete chat"
              className="icon"
              onClick={() => {
                setTarget(c.id);
                openDrawer(false);
                open("Delete chat?");
              }}
            >
              <Trash2 />
            </button>
          </div>
        ))}
        {!history.length && (
          <p>
            {search
              ? "No matching chats"
              : store.remember
                ? "Your conversations will appear here."
                : "History clears on reload."}
          </p>
        )}
      </div>
      <div className="bottom">
        <button
          onClick={() => {
            openDrawer(false);
            open("Shopping help");
          }}
        >
          <Package />
          Order & return help
        </button>
        <button
          onClick={() => {
            openDrawer(false);
            open("Settings");
          }}
        >
          <Settings />
          Settings
        </button>
      </div>
    </>
  );
  const composer = (
    <form
      className="composer"
      onSubmit={(e) => {
        e.preventDefault();
        send(question);
      }}
    >
      <textarea
        aria-label="Shopping question"
        ref={input}
        rows={2}
        maxLength={600}
        placeholder={
          home
            ? "Ask about a product, budget, or gift idea…"
            : "Ask a follow-up…"
        }
        value={question}
        onChange={(e) => draft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send(question);
          }
        }}
      />
      <div className="tools">
        <button
          type="button"
          className="filter"
          onClick={() => {
            setForm(filter);
            open("Shopping filters");
          }}
        >
          <SlidersHorizontal />
          Filters{count ? " (" + count + ")" : ""}
        </button>
        <label className="language">
          <Globe2 />
          {labels[languages.indexOf(store.language)]}
          <ChevronDown />
          <select
            aria-label="Response language"
            value={store.language}
            onChange={(e) =>
              patch({ language: e.target.value as Question["language"] })
            }
          >
            {languages.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        {question.length > 500 && <small>{600 - question.length}</small>}
        {pending ? (
          <button
            className="primary send"
            type="button"
            aria-label="Stop generation"
            onClick={stop}
          >
            <Square fill="currentColor" />
          </button>
        ) : (
          <button
            className="primary send"
            type="submit"
            disabled={!question.trim()}
            aria-label="Send question"
          >
            <SendHorizontal />
          </button>
        )}
      </div>
    </form>
  );
  const results = catalog
    .filter(
      (p) =>
        (page === 2 ? store.saved.includes(p.id) : matches(p, filter)) &&
        [p.brand, p.name, p.category, p.spec, p.variant, ...p.tags]
          .join(" ")
          .toLowerCase()
          .includes(term.trim().toLowerCase()),
    )
    .map((p) => p.id);
  return (
    <div className={"app " + (collapsed ? "collapsed" : "")}>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <aside hidden={collapsed}>{sidebar}</aside>
      <dialog
        ref={nav}
        className="drawer"
        onCancel={() => openDrawer(false)}
        aria-label="Navigation"
      >
        {drawer && sidebar}
      </dialog>
      <div className="workspace">
        <header>
          <button
            className="icon desktop"
            aria-label={collapsed ? "Show sidebar" : "Hide sidebar"}
            aria-expanded={!collapsed}
            onClick={() => collapse(!collapsed)}
          >
            <PanelLeft />
          </button>
          <button
            className="icon mobile"
            aria-label="Open navigation"
            onClick={() => openDrawer(true)}
          >
            <Menu />
          </button>
          <strong className="desktop">{pages[page]}</strong>
          <strong className="mobile">
            {page ? pages[page] : "ShopMind AI"}
          </strong>
          <div className="headerActions">
            {providers.length > 0 && !chat && !page && (
              <button
                className="badge ai"
                onClick={() => open("Settings")}
                aria-label="AI ranking settings"
              >
                <Sparkles />
                {store.cloud ? "AI on" : "Try AI"}
              </button>
            )}
            {chat && (
              <button
                className="icon"
                title="Export chat"
                aria-label="Export chat"
                onClick={exportChat}
              >
                <Download />
              </button>
            )}
            <button
              className="badge"
              onClick={() => open("About this catalog")}
            >
              <Info />
              Brand sources
            </button>
            <button
              className="icon"
              aria-label={store.dark ? "Light theme" : "Dark theme"}
              onClick={() => patch({ dark: !store.dark })}
            >
              {store.dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </header>
        <main id="main" tabIndex={-1} ref={main}>
          {home ? (
            <div className="welcome">
              <div className="intro">
                <img src="/bag.svg" width="144" height="102" alt="" />
                <h1>
                  What are you <em>shopping for?</em>
                </h1>
                <p>Explore products from official brand pages in India.</p>
              </div>
              {composer}
              <div className="suggestions">
                {[Headphones, Scale, Gift].map((Icon, i) => (
                  <button onClick={() => send(initial[i])} key={i}>
                    <Icon />
                    <span className="long">{initial[i]}</span>
                    <span className="short">
                      {["Under ₹5k", "Compare", "Gift ideas"][i]}
                    </span>
                  </button>
                ))}
              </div>
              <div className="section">
                <h2>Explore categories</h2>
                <button onClick={() => go(1)}>
                  View all
                  <ChevronRight />
                </button>
              </div>
              <div className="tiles">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => {
                      go(1);
                      setFilter({ ...emptyFilters, category });
                    }}
                  >
                    <img
                      width="200"
                      height="200"
                      src={photo(category)}
                      alt=""
                    />
                    <span>
                      {category}
                      <ArrowUpRight />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : page === 0 ? (
            <div className="thread">
              {turns.map(({ q, a, vote: v }, i) => (
                <section key={i}>
                  <div className="user">{q.query}</div>
                  <div className="author">
                    <img src="/mark.svg" alt="" width="26" />
                    ShopMind AI <small>{a.source}</small>
                  </div>
                  <p lang={["en", "hi", "te"][a.lang]}>{a.text}</p>
                  <Suspense fallback={<Loading />}>
                    {a.ids.length > 0 &&
                      (a.compare && a.ids.length > 1 ? (
                        <Comparison
                          ids={a.ids}
                          lang={a.lang}
                          state={selection}
                        />
                      ) : (
                        <Cards ids={a.ids} state={selection} lang={a.lang} />
                      ))}
                  </Suspense>
                  <div className="actions">
                    <button
                      className="icon"
                      aria-label="Copy answer"
                      onClick={() =>
                        navigator.clipboard
                          ? navigator.clipboard
                              .writeText(answerWithSources(a))
                              .then(() => notify("Copied"))
                              .catch(() =>
                                notify("Select the text to copy it."),
                              )
                          : notify("Select the text to copy it.")
                      }
                    >
                      <Copy />
                    </button>
                    {[ThumbsUp, ThumbsDown].map((Icon, j) => (
                      <button
                        key={j}
                        className="icon"
                        aria-label={j ? "Not helpful" : "Helpful"}
                        aria-pressed={v === (j ? -1 : 1)}
                        onClick={() => vote(i, j ? -1 : 1)}
                      >
                        <Icon />
                      </button>
                    ))}
                    {i === turns.length - 1 && !pending && (
                      <button
                        className="icon"
                        aria-label="Regenerate"
                        onClick={() => send(q.query, true)}
                      >
                        <RefreshCw />
                      </button>
                    )}
                  </div>
                </section>
              ))}
              {pending && (
                <>
                  <div className="user">{pending}</div>
                  {partial ? <p>{partial}</p> : <Loading />}
                </>
              )}
              <div className="sr" role="status">
                {pending ? "Working" : last?.a.text}
              </div>
            </div>
          ) : (
            <div className="browse">
              <h1>{pages[page]}</h1>
              {page === 3 ? (
                <>
                  <p>
                    Select up to three products for a side-by-side comparison.
                  </p>
                  <div className="suggestions">
                    {store.compare.map((id) => (
                      <button key={id} onClick={() => toggle(id, "compare")}>
                        {product(id).name}
                        <X />
                      </button>
                    ))}
                    <button onClick={() => go(1)}>
                      <Plus />
                      Explore products
                    </button>
                  </div>
                  {store.compare.length > 1 && (
                    <Suspense fallback={<Loading />}>
                      <Comparison ids={store.compare} state={selection} />
                    </Suspense>
                  )}
                </>
              ) : (
                <>
                  <p>
                    {page === 2 ? "Saved on this device. " : ""}
                    {results.length} of{" "}
                    {page === 2 ? store.saved.length : catalog.length} products
                    · Dated India prices. Check current offers on the brand’s
                    site.
                  </p>
                  {page === 1 && (
                    <>
                      <label className="search">
                        <Search />
                        <input
                          type="search"
                          aria-label="Search products"
                          value={term}
                          onChange={(e) => find(e.target.value)}
                          placeholder="Search products or features"
                        />
                      </label>
                      <FilterFields value={filter} change={setFilter} />
                      <button
                        className="link"
                        onClick={() => {
                          setFilter(emptyFilters);
                          find("");
                        }}
                      >
                        Reset filters
                      </button>
                    </>
                  )}
                  {!results.length ? (
                    <div className="empty">
                      <Heart />
                      <h2>
                        {page === 2
                          ? "No saved products yet"
                          : "No products match"}
                      </h2>
                      <button onClick={() => go(1)} className="primary">
                        Browse all products
                      </button>
                    </div>
                  ) : (
                    <Suspense fallback={<Loading />}>
                      <Cards ids={results} state={selection} />
                    </Suspense>
                  )}
                </>
              )}
            </div>
          )}
        </main>
        {error && <p role="alert">{error}</p>}
        {!!store.compare.length && page !== 3 && (
          <div className="tray">
            <button className="primary" onClick={() => go(3)}>
              <Scale />
              Compare ({store.compare.length})
            </button>
            <button
              className="icon"
              aria-label="Clear comparison"
              onClick={() => patch({ compare: [] })}
            >
              <X />
            </button>
          </div>
        )}
        {!home && !page && (
          <div className="dock">
            {last && !pending && last.a.ids.length > 1 && (
              <div className="suggestions">
                {(last.a.compare
                  ? ["Show the cheapest", "Show products"]
                  : ["Compare these", "Show the cheapest"]
                ).map((s) => (
                  <button key={s} onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
            {composer}
          </div>
        )}
        {!page && (
          <footer>
            <LockKeyhole />{" "}
            {store.cloud && providers.length
              ? "AI ranking enabled · Keep personal details private"
              : "Private by default · No account required"}
          </footer>
        )}
      </div>
      <div className={"toast " + (notice ? "visible" : "")} role="status">
        {notice}
      </div>
      <dialog
        ref={modal}
        aria-labelledby="modalTitle"
        onCancel={() => open("")}
      >
        <div className="section">
          <h2 id="modalTitle">{dialog}</h2>
          <button className="icon" aria-label="Close" onClick={() => open("")}>
            <X />
          </button>
        </div>
        {dialog === "Shopping filters" ? (
          <>
            <FilterFields value={form} change={setForm} />
            <div className="row">
              <button className="outline" onClick={() => setForm(emptyFilters)}>
                Reset
              </button>
              <button
                className="primary"
                onClick={() => {
                  setFilter(form);
                  open("");
                  input.current?.focus();
                }}
              >
                Apply filters
              </button>
            </div>
          </>
        ) : dialog === "Settings" ? (
          <>
            <Select
              name="Answer style"
              options={["Friendly", "Concise", "Expert"]}
              current={store.style}
              change={(style) => patch({ style })}
            />
            <label>
              <input
                type="checkbox"
                checked={store.remember}
                onChange={(e) => patch({ remember: e.target.checked })}
              />{" "}
              Save chat history on this device
            </label>
            <p>
              Turning this off removes persisted conversations. Current chats
              remain until reload.
            </p>
            {providers.length ? (
              <>
                <label>
                  <input
                    type="checkbox"
                    checked={store.cloud}
                    onChange={(e) => patch({ cloud: e.target.checked })}
                  />{" "}
                  Allow AI ranking
                </label>
                <p>
                  AI chooses between equally matched products. Clear matches
                  stay local. The current request and up to two recent questions
                  may go to {providers.join(" or ")}. Avoid personal
                  information.
                </p>
              </>
            ) : (
              <p>Catalog mode. No external AI provider is configured.</p>
            )}
            <button
              className="outline danger"
              onClick={() => open("Erase local data?")}
            >
              Erase local data
            </button>
          </>
        ) : dialog === "Shopping help" ? (
          <>
            <p>
              General guidance only. ShopMind has no access to store accounts.
            </p>
            {[
              "Track an order",
              "Delivery is late",
              "Request a return",
              "Check refund status",
            ].map((s) => (
              <button
                key={s}
                className="outline help"
                onClick={() => {
                  go(0);
                  draft(s);
                }}
              >
                {s}
              </button>
            ))}
          </>
        ) : dialog === "About this catalog" ? (
          <>
            <p>
              We checked {catalog.length} products against {brands.length}{" "}
              official brand stores in India. Open each product’s brand link to
              verify its model, photos and current offer.
            </p>
            <p>
              Prices are snapshots in INR. MRP means maximum retail price. We do
              not track live stock, discounts or reviews, or authenticate
              sellers or individual units. Illustrations on the home screen
              represent categories.
            </p>
            <ul className="sources">
              {brands.map((brand) => (
                <li key={brand}>
                  <strong>{brand}</strong> ·{" "}
                  {
                    new URL(catalog.find((p) => p.brand === brand)!.source)
                      .hostname
                  }
                </li>
              ))}
            </ul>
            <p>
              Older demo lists are kept separate. Erase local data clears both
              versions.
            </p>
            <p>
              Chats, wishlist, and feedback are stored in this browser. Your
              questions are processed by the app server. AI ranking is optional
              when configured.
            </p>
          </>
        ) : dialog ? (
          <>
            <p>
              This permanently removes{" "}
              {dialog.startsWith("Delete")
                ? "this conversation"
                : "chats, saved products, selections and preferences"}{" "}
              from this browser.
            </p>
            <div className="row">
              <button className="outline" onClick={() => open("")}>
                Cancel
              </button>
              <button
                className="primary"
                onClick={() => {
                  if (dialog.startsWith("Delete")) {
                    patch({
                      chats: store.chats.filter((c) => c.id !== target),
                    });
                    if (target === active) go(0);
                  } else {
                    try {
                      eraseDeviceData();
                    } catch {
                      notify(
                        "Could not clear browser storage. Check your browser settings.",
                      );
                    }
                    update(fresh);
                    go(0);
                    setSearch("");
                  }
                  open("");
                }}
              >
                Confirm
              </button>
            </div>
          </>
        ) : null}
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
