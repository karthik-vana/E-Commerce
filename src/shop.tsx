import {
  Heart,
  Scale,
  Check,
  X,
  ExternalLink,
  Headphones,
  Footprints,
  Watch,
  Laptop,
  BadgeCheck,
} from "lucide-react";
import {
  type Lang,
  product,
  type Product,
  checkedOn,
  needsReview,
  money,
} from "./catalog.ts";
export type Selection = {
  saved: string[];
  compare: string[];
  toggle: (id: string, list: "saved" | "compare") => void;
};
const icons = {
  Headphones,
  Sneakers: Footprints,
  Smartwatches: Watch,
  Laptops: Laptop,
};
function BrandLink({ p }: { p: Product }) {
  return (
    <a
      className="brandlink"
      href={p.source}
      target="_blank"
      rel="noopener noreferrer"
      referrerPolicy="no-referrer"
      aria-label={
        "View on " +
        p.brand +
        " " +
        p.name +
        " on " +
        new URL(p.source).hostname +
        " (opens in a new tab)"
      }
    >
      View on {p.brand}
      <ExternalLink aria-hidden="true" />
    </a>
  );
}
function Price({ p }: { p: Product }) {
  return (
    <div className="price">
      <b>{money(p.price)}</b>
      <small>
        {needsReview(p) ? "Historical · " : ""}
        {p.priceType} · <time dateTime={p.checked}>{checkedOn(p)}</time>
      </small>
    </div>
  );
}
export function Cards({
  ids,
  lang = 0,
  state,
}: {
  ids: string[];
  lang?: Lang;
  state: Selection;
}) {
  return (
    <div className="cards">
      {ids.map((id) => {
        const p = product(id),
          Icon = icons[p.category],
          liked = state.saved.includes(id),
          selected = state.compare.includes(id);
        return (
          <article className="card" key={id}>
            <div className={"cardpic " + p.category}>
              <div className="typeMark" aria-hidden="true">
                <Icon />
                <span>{p.brand}</span>
              </div>
              <button
                className="icon heart"
                aria-label={"Save " + p.name}
                aria-pressed={liked}
                onClick={() => state.toggle(id, "saved")}
              >
                <Heart fill={liked ? "currentColor" : "none"} />
              </button>
            </div>
            <div className="details">
              <small className="variant">{p.variant}</small>
              <h3>
                {p.brand} {p.name}
              </h3>
              <Price p={p} />
              <p>{p.spec}</p>
              <div className="why">
                <Check />
                {p.pro[lang]}
              </div>
              <div className="why">
                <X />
                {p.con[lang]}
              </div>
              <BrandLink p={p} />
              <button
                className="outline"
                aria-pressed={selected}
                onClick={() => state.toggle(id, "compare")}
              >
                {selected ? <Check /> : <Scale />}
                {selected ? "Selected" : "Compare"}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
export function Comparison({
  ids,
  lang = 0,
  state,
}: {
  ids: string[];
  lang?: Lang;
  state: Selection;
}) {
  const products = ids.map(product);
  return (
    <div
      tabIndex={0}
      className="comparison"
      role="region"
      aria-label="Product comparison"
    >
      <table>
        <caption>
          <BadgeCheck aria-hidden="true" /> Official brand listings · Check
          today’s price and stock on the brand site
        </caption>
        <thead>
          <tr>
            <th>Product</th>
            {products.map((p) => (
              <th key={p.id} scope="col">
                {p.brand} {p.name}
                <small className="variant">{p.variant}</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[
            "Price",
            "Category",
            "Specs",
            "Strength",
            "Trade-off",
            "Source",
          ].map((k, i) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              {products.map((p) => (
                <td key={p.id}>
                  {
                    [
                      <Price key="price" p={p} />,
                      p.category,
                      p.spec,
                      p.pro[lang],
                      p.con[lang],
                      <BrandLink key="brand" p={p} />,
                    ][i]
                  }
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row">Wishlist</th>
            {ids.map((id) => (
              <td key={id}>
                <button
                  className="outline"
                  aria-pressed={state.saved.includes(id)}
                  onClick={() => state.toggle(id, "saved")}
                >
                  <Heart />
                  {state.saved.includes(id) ? "Saved" : "Save"}
                </button>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
