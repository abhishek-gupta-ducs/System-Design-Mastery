# Partition

Slug: `33-partition`
Range: 03:44:26 → 03:46:48

[   0.00–   3.52] So yeah, this is all about the replication which we need to know at this point.
[   3.52–   8.52] So after replication, the other way of segregating our data into multiple nodes in order to scale
[   8.52–  10.88] them properly is partition.
[  10.88–  16.20] Now before moving to partition, first see what can be the issue with replication.
[  16.20–  20.40] Replication basically suggests that we will copy entire data to other node.
[  20.40–  24.08] What if the data is so huge that we can't have them in one node?
[  24.08–  29.36] With this, the second concern is what if the data is so huge that even with secondary
[  29.36–  34.88] indexes, our time of searching any element is getting worse and worse.
[  34.88–  40.40] So with these two concerns, we can't really have all of the data in one database and same
[  40.40–  42.44] data in other database.
[  42.44–  43.68] What can we do then?
[  43.68–  47.64] We can easily or through some logic break the system.
[  47.64–  53.28] We will do the partitioning of data and maybe place some amount of data here and other
[  53.28–  55.68] amount of data in some other node.
[  55.68–  58.72] And then we can replicate this partition data.
[  58.72–  59.72] Why?
[  59.72–  64.60] Because this data is comparatively smaller and it will be easier to manage.
[  64.60–  71.28] Let's say in a particular node, we are only saying that we will store up to 10,000 records
[  71.28–  77.60] and then once we hit this point, we will again create a new partition and will add the new
[  77.60–  82.00] records there or maybe divide these records into 5,000.
[  82.00–  87.00] So these all things can be done only when we have a way of partitioning the data.
[  87.12–  89.80] So this is what partition really is.
[  89.80–  93.24] While partitioning the data, there is only a single rule.
[  93.24– 100.96] That is if we are doing the partitions like this, then if we combine them, it should give us
[ 100.96– 103.08] the entire data set.
[ 103.08– 107.64] This is the only condition which is required for partition and this makes sense too.
[ 107.64– 109.84] We don't want to lose any data, right?
[ 109.84– 115.36] So this is our first condition and the second condition is that let's say we have again
[ 115.36– 116.68] two partitions.
[ 116.68– 120.40] Now we want our data to be equally distributed among them.
[ 120.40– 126.80] We don't want any nodes to get let's say consumed by 90% of data and here we only have 10%
[ 126.80– 130.36] of data because this basically beats the reasoning of partitioning.
[ 130.36– 135.44] We are doing partitioning so that every node will be able to access some data and will
[ 135.44– 137.36] be able to work frequently.
[ 137.36– 142.36] So basically we are saying that the data should be evenly distributed.
[ 142.36– 144.40] So these are the two major conditions.
