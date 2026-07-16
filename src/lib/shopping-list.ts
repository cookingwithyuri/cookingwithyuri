import type { Recipe, Ingredient } from "./schema";
import { formatScaledQty } from "./scale";

function formatLine(item: Ingredient, factor: number): string {
  const parts: string[] = [];
  if (item.qty !== undefined) parts.push(formatScaledQty(item.qty, factor));
  if (item.unit) parts.push(item.unit);
  parts.push(item.item);
  const base = parts.join(" ");
  return item.note ? `${base} (${item.note})` : base;
}

/** Builds the plain-text shopping list (§9 phase 1). If any items are
 * checked, only the unchecked ones are included; otherwise all items are. */
export function buildShoppingListText(
  recipe: Recipe,
  factor: number,
  checkedKeys: Set<string>
): string {
  const anyChecked = checkedKeys.size > 0;
  const lines: string[] = [`${recipe.title} — cookingwithyuri.com`];

  recipe.ingredients.forEach((group, groupIndex) => {
    const groupLines: string[] = [];
    group.items.forEach((item, itemIndex) => {
      const key = `${groupIndex}-${itemIndex}`;
      const isChecked = checkedKeys.has(key);
      if (anyChecked && isChecked) return; // only unchecked when some are checked
      groupLines.push(`- ${formatLine(item, factor)}`);
    });
    if (groupLines.length === 0) return;
    lines.push("");
    if (group.section) lines.push(group.section);
    lines.push(...groupLines);
  });

  return lines.join("\n");
}
