import { Heart, Scale, Check, X } from "lucide-react";
import { type Lang, product, photo, money } from "./catalog.ts";
export type Selection = {
  saved: string[];
  compare: string[];
  toggle: (id: string, list: "saved" | "compare") => void;
};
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
          liked = state.saved.includes(id),
          selected = state.compare.includes(id);
        return (
          <article className="card" key={id}>
            <div className={"cardpic " + p.category}>
              <img
                loading="lazy"
                src={photo(p.category)}
                alt={p.category + " illustration"}
              />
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
              <small>{p.category}</small>
              <h3>
                {p.brand} {p.name}
              </h3>
              <b>{money(p.price)}</b>
              <p>{p.spec}</p>
              <div className="why">
                <Check />
                {p.pro[lang]}
              </div>
              <div className="why">
                <X />
                {p.con[lang]}
              </div>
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
        <caption>Sample products · INR</caption>
        <thead>
          <tr>
            <th>Product</th>
            {products.map((p) => (
              <th key={p.id} scope="col">
                <img src={photo(p.category)} alt="" />
                {p.brand} {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {["Price", "Category", "Specs", "Strength", "Trade-off"].map(
            (k, i) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                {products.map((p) => (
                  <td key={p.id}>
                    {
                      [
                        money(p.price),
                        p.category,
                        p.spec,
                        p.pro[lang],
                        p.con[lang],
                      ][i]
                    }
                  </td>
                ))}
              </tr>
            ),
          )}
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
