/**
 * Initiate / repair a single-node MongoDB replica set (required by Prisma).
 *
 * Prerequisites in mongod.cfg:
 *   replication:
 *     replSetName: rs0
 * Then: Restart-Service MongoDB
 *
 * Usage: npm run db:replica -w backend
 */
import { MongoClient } from "mongodb";

const host = process.env.MONGO_HOST || "127.0.0.1:27017";
const replSetName = process.env.MONGO_REPLICA_SET || "rs0";
const uri = `mongodb://${host}/?directConnection=true`;

const client = new MongoClient(uri);

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForPrimary(admin, attempts = 40) {
  for (let i = 0; i < attempts; i++) {
    try {
      const status = await admin.command({ replSetGetStatus: 1 });
      const members = status.members || [];
      const primary = members.find((m) => m.stateStr === "PRIMARY");
      if (primary) return primary;
      const summary = members.map((m) => `${m.name}:${m.stateStr}`).join(", ");
      console.log(`Waiting for PRIMARY... (${summary || status.set || "no members"})`);
    } catch (err) {
      console.log(`Waiting for PRIMARY... (${String(err?.message || err).slice(0, 120)})`);
    }
    await sleep(500);
  }
  return null;
}

async function main() {
  await client.connect();
  const admin = client.db().admin();

  let needsInit = false;
  let needsForceReconfig = false;

  try {
    const status = await admin.command({ replSetGetStatus: 1 });
    const members = status.members || [];
    const primary = members.find((m) => m.stateStr === "PRIMARY");
    const ghosty = members.some(
      (m) => m.stateStr === "RsGhost" || m.stateStr === "(not reachable)/healthy" || m.health === 0
    );

    if (primary) {
      console.log(`Replica set already OK: ${status.set} primary=${primary.name}`);
      console.log(
        `DATABASE_URL should be: mongodb://127.0.0.1:27017/outschool?replicaSet=${replSetName}`
      );
      return;
    }

    console.log(
      `Replica set "${status.set}" has no PRIMARY (members: ${members
        .map((m) => `${m.name}:${m.stateStr}`)
        .join(", ") || "none"}).`
    );
    needsForceReconfig = true;
    if (ghosty) {
      console.log("Detected RsGhost / unhealthy member — forcing reconfig.");
    }
  } catch (err) {
    const msg = String(err?.message || err);
    console.log(`Status check: ${msg}`);
    needsInit = true;
  }

  const config = {
    _id: replSetName,
    members: [{ _id: 0, host }],
  };

  if (needsInit) {
    console.log(`Initiating replica set "${replSetName}" on ${host}...`);
    try {
      console.log("Initiate result:", await admin.command({ replSetInitiate: config }));
    } catch (err) {
      const msg = String(err?.message || err);
      if (msg.includes("already initialized")) {
        needsForceReconfig = true;
      } else {
        throw err;
      }
    }
  }

  if (needsForceReconfig) {
    console.log(`Force reconfiguring replica set "${replSetName}" on ${host}...`);
    // version bump helps when an incomplete config exists
    let version = 1;
    try {
      const conf = await admin.command({ replSetGetConfig: 1 });
      version = (conf?.config?.version || 1) + 1;
    } catch {
      // ignore
    }
    const result = await admin.command({
      replSetReconfig: { ...config, version },
      force: true,
    });
    console.log("Reconfig result:", result);
  }

  const primary = await waitForPrimary(admin);
  if (!primary) {
    throw new Error(
      "Replica set still has no PRIMARY. Restart MongoDB service and re-run: npm run db:replica"
    );
  }

  console.log(`Primary ready: ${primary.name}`);
  console.log(
    `Set DATABASE_URL=mongodb://127.0.0.1:27017/outschool?replicaSet=${replSetName}`
  );
  console.log("Then run: npm run db:seed");
}

main()
  .catch((err) => {
    console.error(err);
    console.error(`
Failed to repair replica set. On the VPS run:

1. Confirm mongod.cfg has:
     replication:
       replSetName: rs0

2. Restart-Service MongoDB

3. cd C:\\School-after
   npm run db:replica

4. backend\\.env must use:
   DATABASE_URL="mongodb://127.0.0.1:27017/outschool?replicaSet=rs0"

5. npm run db:seed -w backend
`);
    process.exit(1);
  })
  .finally(async () => {
    await client.close().catch(() => {});
  });
