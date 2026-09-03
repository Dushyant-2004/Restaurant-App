import { getMenuCollection } from "@/lib/db";
import type { MenuItem } from "./types";

export async function getAllMenuItems(): Promise<
  MenuItem[]
> {
  const collection =
    await getMenuCollection();

  const items = await collection
    .find({}, { projection: { _id: 0 } })
    .sort({
      sortOrder: 1,
      name: 1,
    })
    .toArray();

  return items.map((item) => ({
    ...item,
    price: Number(item.price ?? 0),
  }));
}

export async function getFeaturedMenuItems(): Promise<
  MenuItem[]
> {
  const items = await getAllMenuItems();

  return items.filter(
    (item) => item.featured
  );
}

export async function getMenuGroupedByCategory(): Promise<
  Record<string, MenuItem[]>
> {
  const items = await getAllMenuItems();

  return items.reduce<
    Record<string, MenuItem[]>
  >((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }

    acc[item.category].push(item);

    return acc;
  }, {});
}