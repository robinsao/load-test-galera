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

Here are some more grafana dashboards you may be interested in importing:

- https://grafana.com/api/dashboards/21821
- https://grafana.com/api/dashboards/24024

# Benchmarking

Make sure you have k6 binary installed: https://grafana.com/docs/k6/latest/set-up/install-k6/.

While running the benchmark, you should run `docker compose stats` to view the performance of each galera node.

You can run load test as follows:

```sh
# If you wanna test writes
k6 run --iterations 5000 write.js

# If you wanna test reads
k6 run test-reads/seed.js
k6 run --iterations 20000 test-reads/read.js
# You can always increase the iterations (# of SELECTs) count for read.js, but don't set iterations count for seed.js
```

(The package.json file only contains type hints. You don't actually need to install the dependencies with `npm install`)

You should expect to see that all writes go to node3. This is because in the docker compose file, node 3 has the highest IP address.

You can filter by node in the "Instance" dropdown at the top.

You can verify that write traffic went to node 3 and reads went to nodes 1 and 2 in two ways:

1. Grafana network graph: Filter the network graph to only show each specific node. You should see a couple kBps (not kbps!) inbound network IO for node 3, while node1 or node2 shows little or no inbound network IO.
2. Via the CPU, MEM, and NET I/O stat in `docker compose stats` while running the tests.

   Expect higher stats for node 3 during write tests.
   Expect higher stats for nodes 1 and 2 during read tests.

The `Command Counters` graph in Grafana is actually useless for tracking queries on a **_per-node basis_**. It instead tracks commands cluster-wide.
