# How to run

## Galera

Run the first node first. Once it starts successfully, you can start the other nodes.

```sh
docker compose up -d galera1

# Once you galera1 is up, you can start all other nodes
docker compose up -d galera2 galera3

# Once everything is ok, you can run proxysql
docker compose up -d proxysql
```

## Monitoring

For Grafana monitoring, you must make sure the Galera cluster is up first. Then run the monitoring containers:

```sh
cd monitoring
docker compose up -d

# This script connects the mysql metrics exporter nodes to the Galera's docker network
# Find your network by running `docker network ls`
./connect-network.sh YOUR_GALERA_NETWORK
```

How it works:

```
Node 1 -> Metrics Exporter 1 -----|
                                  |
Node 2 -> Metrics Exporter 2 -----|---> Prometheus -----> Grafana
                                  |
Node 3 -> Metrics Exporter 3 -----|
```

Go to `localhost:3000` to access Grafana. Default username and password are both `admin`. Click on the "dashboards" tab import this dashoard: https://grafana.com/grafana/dashboards/14057

You can do this by:

1. Going to the dashboards tab
2. Click on New > Import
3. In the json URL field, paste in the dashboard template URL above, and click "Load"
4. On the next page, click "Import" at the bottom

After a few minutes, you should see some data. You may see some selects; this is probably from proxysql.

Then, you can run load test with WRITE queries ass follows:

```sh
# If you wanna test writes
k6 run --iterations 5000 write.js

# If you wanna test reads
k6 run --iterations 5000 read.js
```

You should expect to see that all writes go to node3. This is because in the docker compose file, node 3 has the highest IP address.

You can filter by node in the "Instance" dropdown at the top.

Here are some more grafana dashboards you may be interested in importing:

- https://grafana.com/api/dashboards/21821
- https://grafana.com/api/dashboards/24024

# Benchmarking

While running sysbench, you should run `docker compose stats` to view the performance of each galera node.

You can try to

sysbench --skip-trx=on \

# Sample

```
Creating table 'sbtest1'...
Creating table 'sbtest2'...
Inserting 100000 records into 'sbtest1'
Inserting 100000 records into 'sbtest2'
Creating table 'sbtest4'...
Creating table 'sbtest8'...
Creating table 'sbtest5'...
Creating table 'sbtest7'...
Creating table 'sbtest10'...
Inserting 100000 records into 'sbtest4'
Creating table 'sbtest9'...
Creating table 'sbtest6'...
Creating table 'sbtest3'...
Inserting 100000 records into 'sbtest8'
Inserting 100000 records into 'sbtest5'
Inserting 100000 records into 'sbtest7'
Inserting 100000 records into 'sbtest10'
Inserting 100000 records into 'sbtest9'
Inserting 100000 records into 'sbtest6'
Inserting 100000 records into 'sbtest3'
Creating a secondary index on 'sbtest2'...
Creating a secondary index on 'sbtest4'...
Creating a secondary index on 'sbtest1'...
Creating a secondary index on 'sbtest5'...
Creating a secondary index on 'sbtest7'...
Creating a secondary index on 'sbtest9'...
Creating a secondary index on 'sbtest10'...
Creating a secondary index on 'sbtest8'...
Creating a secondary index on 'sbtest6'...
Creating a secondary index on 'sbtest3'...
sysbench 1.0.20 (using system LuaJIT 2.1.0-beta3)

Running the test with following options:
Number of threads: 16
Initializing random number generator from current time


Initializing worker threads...

Threads started!

SQL statistics:
    queries performed:
        read:                            432558
        write:                           94636
        other:                           28946
        total:                           556140
    transactions:                        30891  (514.62 per sec.)
    queries:                             556140 (9264.87 per sec.)
    ignored errors:                      6      (0.10 per sec.)
    reconnects:                          0      (0.00 per sec.)

General statistics:
    total time:                          60.0256s
    total number of events:              30891

Latency (ms):
         min:                                    4.60
         avg:                                   31.08
         max:                                  136.55
         95th percentile:                       44.98
         sum:                               960155.22

Threads fairness:
    events (avg/stddev):           1930.6875/19.14
    execution time (avg/stddev):   60.0097/0.01

sysbench 1.0.20 (using system LuaJIT 2.1.0-beta3)

Dropping table 'sbtest1'...
Dropping table 'sbtest2'...
Dropping table 'sbtest3'...
Dropping table 'sbtest4'...
Dropping table 'sbtest5'...
Dropping table 'sbtest6'...
Dropping table 'sbtest7'...
Dropping table 'sbtest8'...
Dropping table 'sbtest9'...
Dropping table 'sbtest10'...
```
