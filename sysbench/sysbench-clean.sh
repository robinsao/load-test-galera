USERNAME=sysbench
PASSWORD=sysbench
DB_NAME=sysbench_test

sysbench oltp_common \
  --db-driver=mysql \
  --mysql-host=127.0.0.1 \
  --mysql-port=6033 \
  --mysql-user=$USERNAME \
  --mysql-password=$PASSWORD \
  --mysql-db=$DB_NAME \
  --tables=10 \
  cleanup
