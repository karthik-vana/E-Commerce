import { categories, brands, specs, type Filters } from "./catalog.ts";
import { ChevronDown } from "lucide-react";
export function Select({
  name,
  options,
  current,
  change,
}: {
  name: string;
  options: readonly string[];
  current: string;
  change: (v: any) => void;
}) {
  return (
    <label>
      {name}
      <span className="select">
        <select value={current} onChange={(e) => change(e.target.value)}>
          {options.map((o) => (
            <option value={o} key={o}>
              {o || "All"}
            </option>
          ))}
        </select>
        <ChevronDown />
      </span>
    </label>
  );
}
export function FilterFields({
  value,
  change,
}: {
  value: Filters;
  change: (v: Filters) => void;
}) {
  return (
    <div className="fields">
      {(["category", "brand", "spec"] as const).map((key, i) => (
        <Select
          key={key}
          name={["Category", "Brand", "Specification"][i]}
          options={["", ...[categories, brands, specs][i]]}
          current={value[key]}
          change={(v) => change({ ...value, [key]: v })}
        />
      ))}
      <label>
        Max price (₹)
        <input
          type="text"
          value={value.max}
          placeholder="Any budget"
          inputMode="numeric"
          onChange={(e) =>
            change({
              ...value,
              max: e.target.value.replace(/\D/g, "").slice(0, 7),
            })
          }
        />
      </label>
    </div>
  );
}
