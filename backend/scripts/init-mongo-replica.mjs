/**
 * Initiate a single-node MongoDB replica set (required by Prisma for writes).
 * Safe to re-run: skips if already initiated.
 *
 * Prerequisites: mongod.cfg must include:
 *   replication:
 *     replSetName: rs0
 * Then restart the MongoDB Windows service.
 */
import { MongoClient } from "mongodb";

const host = process.env.MONGO_HOST || "127.0.0.1:27017";
const replSetName = process.env.MONGO_REPLICA_SET || "rs0";
const uri = `mongodb://${host}/?directConnection=true`;

const client = new MongoClient(uri);

async function main() {
  await client.connect();
  const admin = client.db().admin();

  try {
    const status = await admin.command({ replSetGetStatus: 1 });
    console.log(`Replica set already OK: ${status.set} (ok=${status.ok})`);
    return;
  } catch (err) {
    const msg = String(err?.message || err);
    if (!msg.includes("no replset config") && !msg.includes("NotYetInitialized")) {
      // Not initiated yet is expected; other errors still try initiate below.
      console.log(`Status check: ${msg}`);
    }
  }

  console.log(`Initiating replica set "${replSetName}" on ${host}...`);
  try {
    const result = await admin.command({
      replSetInitiate: {
        _id: replSetName,
        members: [{ _id: 0, host }],
      },
    });
    console.log("Initiate result:", result);
  } catch (err) {
    const msg = String(err?.message || err);
    if (msg.includes("already initialized")) {
      console.log("Replica set already initialized.");
      return;
    }
    throw err;
  }

  // Wait until primary is elected
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 500));
    try {
      const status = await admin.command({ replSetGetStatus: 1 });
      const primary = (status.members || []).find((m) => m.stateStr === "PRIMARY");
      if (primary) {
        console.log(`Primary ready: ${primary.name}`);
        console.log(
          `Set DATABASE_URL=mongodb://127.0.0.1:27017/outschool?replicaSet=${replSetName}`
        );
        return;
      }
    } catch {
      // still electing
    }
  }
  console.log("Replica set initiated; wait a few seconds then re-run seed if needed.");
}

main()
  .catch((err) => {
    console.error(err);
    console.error(`
Failed to init replica set. On Windows VPS:

1. Edit mongod.cfg (usually under "C:\\Program Files\\MongoDB\\Server\\<ver>\\bin\\mongod.cfg")
   and ensure:
     replication:
       replSetName: rs0

2. Restart-Service MongoDB

3. npm run db:replica -w backend

4. Set DATABASE_URL="mongodb://127.0.0.1:27017/outschool?replicaSet=rs0"
`);
    process.exit(1);
  })
  .finally(async () => {
    await client.close().catch(() => {});
  });
