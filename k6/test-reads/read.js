import sql from "k6/x/sql";
import driver from "k6/x/sql/driver/mysql";
import { check } from "k6";

export const options = {
  scenarios: {
    reads: {
      executor: "constant-vus",
      vus: 4,
      duration: "20s",
    },
  },

  thresholds: {
    checks: ["rate>0.99"],
  },
};

const db = sql.open(
  driver,
  "sysbench:sysbench@tcp(localhost:6033)/sysbench_test",
);

const MAX_ID = 20000;

export default function () {
  const txnId = Math.floor(Math.random() * MAX_ID) + 1;

  try {
    const rows = db.query(
      "SELECT txn_id, amount FROM transactions WHERE txn_id = ?",
      txnId,
    );

    check(rows, {
      "read succeeded": (r) => r.length === 1,
    });
  } catch (err) {
    check(false, {
      "read succeeded": () => false,
    });

    console.error(err);
  }
}

export function teardown() {
  db.exec(`
    DROP TABLE IF EXISTS transactions
  `);
  db.close();
}
