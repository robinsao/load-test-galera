import sql from "k6/x/sql";
import driver from "k6/x/sql/driver/mysql";

export const options = {
  scenarios: {
    seed: {
      executor: "shared-iterations",
      vus: 1,
      iterations: 1,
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

const ROWS = 20000;

export default function () {
  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      txn_id BIGINT PRIMARY KEY,
      amount DECIMAL(10,2) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  for (let i = 1; i <= ROWS; i++) {
    db.exec(
      `INSERT INTO transactions
      (txn_id, amount, created_at)
      VALUES (?, ?, NOW())`,
      i,
      Math.random() * 1000,
    );

    if (i % 10000 === 0) {
      console.log(`Inserted ${i} rows`);
    }
  }

  db.close();
}
