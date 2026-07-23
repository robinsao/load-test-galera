import sql from "k6/x/sql";
import driver from "k6/x/sql/driver/mysql";
import { check } from "k6";

export const options = {
  scenarios: {
    writes: {
      executor: "constant-vus",
      vus: 50,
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

export function setup() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      txn_id BIGINT PRIMARY KEY,
      amount DECIMAL(10,2) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

export default function () {
  const txnId = __VU * 1000000000 + __ITER;
  try {
    db.exec(
      `INSERT INTO transactions (txn_id, amount, created_at)
        VALUES (?, ?, NOW())`,
      txnId,
      Math.random() * 1000,
    );

    check(true, {
      "insert succeeded": () => true,
    });
  } catch (err) {
    check(false, {
      "insert succeeded": () => false,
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
