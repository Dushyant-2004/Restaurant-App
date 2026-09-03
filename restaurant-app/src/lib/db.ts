import { promises as fs } from "node:fs";
import path from "node:path";

import { seedMenu } from "./seed-data";
import type {
  ContactMessage,
  MenuItem,
  Reservation,
} from "./types";

const dbPath = path.join(process.cwd(), "data", "db.json");

export interface DbShape {
  menuItems: MenuItem[];
  reservations: Reservation[];
  contactMessages: ContactMessage[];
}

type Document = Record<string, unknown>;
type Filter = Record<string, unknown>;

function matches(document: Document, filter: Filter): boolean {
  if (Array.isArray(filter.$or)) {
    return filter.$or.some((condition) => matches(document, condition as Filter));
  }

  return Object.entries(filter).every(([key, expected]) => {
    if (key.startsWith("$")) {
      return true;
    }

    const actual = document[key];

    if (expected && typeof expected === "object" && !Array.isArray(expected)) {
      const condition = expected as Document;

      if (Array.isArray(condition.$in)) {
        return condition.$in.includes(actual);
      }

      if ("$regex" in condition) {
        const flags = condition.$options === "i" ? "i" : "";
        return new RegExp(String(condition.$regex), flags).test(String(actual));
      }
    }

    return actual === expected;
  });
}

class JsonCursor<T extends object> {
  private projection?: Record<string, 0 | 1>;
  private sortFields?: Record<string, 1 | -1>;
  private resultLimit?: number;

  constructor(private readonly documents: T[]) {}

  sort(fields: Record<string, 1 | -1>) {
    this.sortFields = fields;
    return this;
  }

  limit(value: number) {
    this.resultLimit = value;
    return this;
  }

  withProjection(projection: Record<string, 0 | 1>) {
    this.projection = projection;
    return this;
  }

  async toArray(): Promise<T[]> {
    let result = [...this.documents];

    if (this.sortFields) {
      const fields = Object.entries(this.sortFields);
      result.sort((left, right) => {
        for (const [field, direction] of fields) {
          const leftValue = (left as Document)[field];
          const rightValue = (right as Document)[field];

          if (leftValue === rightValue) {
            continue;
          }

          return (leftValue ?? "") < (rightValue ?? "")
            ? -direction
            : direction;
        }

        return 0;
      });
    }

    if (this.resultLimit !== undefined) {
      result = result.slice(0, this.resultLimit);
    }

    if (this.projection) {
      result = result.map((document) => {
        const projected = { ...(document as Document) };

        for (const [field, mode] of Object.entries(this.projection!)) {
          if (mode === 0) {
            delete projected[field];
          }
        }

        return projected as T;
      });
    }

    return result;
  }
}

class JsonCollection<T extends object> {
  constructor(
    private readonly database: JsonDatabase,
    private readonly name: keyof DbShape
  ) {}

  find(filter: Filter = {}, options?: { projection?: Record<string, 0 | 1> }) {
    const documents = this.database
      .getCollection(this.name)
      .filter((document) => matches(document, filter)) as T[];
    const cursor = new JsonCursor(documents);

    return options?.projection
      ? cursor.withProjection(options.projection)
      : cursor;
  }

  async insertOne(document: T) {
    this.database.getCollection(this.name).push(document as Document);
    await this.database.save();
  }

  async updateOne(filter: Filter, update: { $set: Partial<T> }) {
    const documents = this.database.getCollection(this.name);
    const document = documents.find((item) => matches(item, filter));

    if (!document) {
      return { matchedCount: 0 };
    }

    Object.assign(document, update.$set);
    await this.database.save();
    return { matchedCount: 1 };
  }

  async deleteMany(filter: Filter = {}) {
    const documents = this.database.getCollection(this.name);
    const remaining = documents.filter((document) => !matches(document, filter));
    documents.splice(0, documents.length, ...remaining);
    await this.database.save();
  }
}

export class JsonDatabase {
  private data!: DbShape;

  async initialize() {
    try {
      this.data = JSON.parse(await fs.readFile(dbPath, "utf8")) as DbShape;
    } catch {
      this.data = {
        menuItems: [...seedMenu],
        reservations: [],
        contactMessages: [],
      };
      await this.save();
    }
  }

  getCollection(name: keyof DbShape): Document[] {
    return this.data[name] as unknown as Document[];
  }

  replaceData(data: DbShape) {
    this.data = data;
  }

  collection<T extends object>(name: keyof DbShape) {
    return new JsonCollection<T>(this, name);
  }

  async save() {
    await fs.mkdir(path.dirname(dbPath), { recursive: true });
    await fs.writeFile(dbPath, JSON.stringify(this.data, null, 2) + "\n", "utf8");
  }
}

let databasePromise: Promise<JsonDatabase> | undefined;

export async function getDatabase(): Promise<JsonDatabase> {
  databasePromise ??= (async () => {
    const database = new JsonDatabase();
    await database.initialize();
    return database;
  })();

  return databasePromise;
}

export async function getMenuCollection() {
  const database = await getDatabase();
  const collection = database.collection<MenuItem>("menuItems");
  const currentItems = await collection.find().toArray();

  if (currentItems.length === 0) {
    for (const item of seedMenu) {
      await collection.insertOne(item);
    }
  }

  return collection;
}

export async function readDb(): Promise<DbShape> {
  const database = await getDatabase();
  const [menuItems, reservations, contactMessages] = await Promise.all([
    (await getMenuCollection()).find().toArray(),
    database.collection<Reservation>("reservations").find().toArray(),
    database.collection<ContactMessage>("contactMessages").find().toArray(),
  ]);

  return { menuItems, reservations, contactMessages };
}

export async function saveDb(data: DbShape): Promise<void> {
  const database = await getDatabase();
  database.replaceData(data);
  await database.save();
}
