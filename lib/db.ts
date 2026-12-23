import mongoose from "mongoose";

type Cache = { promise?: Promise<typeof mongoose> };
const g = globalThis as unknown as { __parkezDb?: Cache };
const cache: Cache = (g.__parkezDb ??= {});

/**
 * Connects once per server process (survives dev hot reloads).
 * Without MONGODB_URI in development, starts an in-memory MongoDB seeded with demo data.
 */
export function connectDB() {
  cache.promise ??= open().catch((err) => {
    cache.promise = undefined;
    throw err;
  });
  return cache.promise;
}

async function open() {
  let uri = process.env.MONGODB_URI;
  let inMemory = false;
  if (!uri) {
    if (process.env.NODE_ENV === "production") throw new Error("MONGODB_URI must be set in production");
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    const server = await MongoMemoryServer.create();
    uri = server.getUri("parkez");
    inMemory = true;
    console.warn("[db] MONGODB_URI not set: using an in-memory MongoDB. Data is lost on restart.");
  }

  await mongoose.connect(uri);

  // Make sure indexes (notably the 2dsphere index used by search) exist before the first query.
  const { User, Parking, Booking, Otp } = await import("@/models");
  await Promise.all([User.init(), Parking.init(), Booking.init(), Otp.init()]);

  if (inMemory || process.env.SEED_DEMO_DATA === "true") {
    const { seedDemoData } = await import("@/lib/seed");
    await seedDemoData();
  }
  return mongoose;
}

export function isValidId(id: string) {
  return mongoose.isValidObjectId(id) && /^[a-f\d]{24}$/i.test(id);
}
