import { Db, MongoClient } from "mongodb";

import { seedMenu } from "./seed-data";
import type {
  ContactMessage,
  MenuItem,
  Reservation,
} from "./types";

const mongoUri = process.env.MONGODB_URI;
const mongoDbName = process.env.MONGODB_DB ?? "restaurant";

let mongoClientPromise: Promise<MongoClient> | undefined;


export interface DbShape {
  menuItems: MenuItem[];
  reservations: Reservation[];
  contactMessages: ContactMessage[];
}

export async function getDatabase(): Promise<Db> {
  if (!mongoUri) {
    throw new Error("MONGODB_URI is not configured");
  }

  mongoClientPromise ??= new MongoClient(mongoUri).connect();

  return (await mongoClientPromise).db(mongoDbName);
}

export async function getMenuCollection() {
  const database = await getDatabase();
  const collection = database.collection<MenuItem>("menuItems");
  const currentItems = await collection.countDocuments();

  if (currentItems === 0) {
    await collection.insertMany(seedMenu);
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

  await Promise.all([
    database.collection<MenuItem>("menuItems").deleteMany({}),
    database.collection<Reservation>("reservations").deleteMany({}),
    database.collection<ContactMessage>("contactMessages").deleteMany({}),
  ]);

  await Promise.all([
    data.menuItems.length
      ? database.collection<MenuItem>("menuItems").insertMany(data.menuItems)
      : Promise.resolve(),
    data.reservations.length
      ? database.collection<Reservation>("reservations").insertMany(data.reservations)
      : Promise.resolve(),
    data.contactMessages.length
      ? database.collection<ContactMessage>("contactMessages").insertMany(data.contactMessages)
      : Promise.resolve(),
  ]);
}

