NETWORK=$1

docker network connect $NETWORK exporter_node1
docker network connect $NETWORK exporter_node2
docker network connect $NETWORK exporter_node3