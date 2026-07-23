USERNAME=sysbench
PASSWORD=sysbench
DB_NAME=sysbench_test
TIME=20

sysbench oltp_write_only \
  --db-driver=mysql \
  --mysql-host=127.0.0.1 \
  --mysql-port=6033 \
  --mysql-user=$USERNAME \
  --mysql-password=$PASSWORD \
  --mysql-db=$DB_NAME \
  --tables=10 \
  --skip-trx=on \
  --mysql-ignore-errors=1062 \
  --table-size=100000 \
  --threads=16 \
  --time=20 \
  run
