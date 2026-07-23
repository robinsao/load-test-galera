CREATE DATABASE sysbench_test;

CREATE USER IF NOT EXISTS 'sysbench' @'%' IDENTIFIED BY 'sysbench';

GRANT ALL PRIVILEGES ON sysbench_test.* TO 'sysbench' @'%';