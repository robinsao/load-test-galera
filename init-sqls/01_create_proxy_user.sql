CREATE USER IF NOT EXISTS 'proxysql' @'%' IDENTIFIED BY 'monitor_password';

GRANT USAGE ON *.* TO 'proxysql' @'%';

GRANT REPLICATION CLIENT ON *.* TO 'proxysql' @'%';

CREATE USER 'exporter' @'%' IDENTIFIED BY 'StrongExporterPassword123!';

GRANT PROCESS,
REPLICATION CLIENT,
SLAVE MONITOR ON *.* TO 'exporter' @'%';

GRANT
SELECT
    ON performance_schema.* TO 'exporter' @'%';

FLUSH PRIVILEGES;

FLUSH PRIVILEGES;