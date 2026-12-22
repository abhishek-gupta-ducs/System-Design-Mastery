# Distributed Databases

Slug: `30-distributed-databases`
Range: 03:20:25 → 03:23:25

[   0.02–   4.02] and plus how do it check the health of every server.
[   4.02–   8.58] Now that we have understood load balancer, it is very important to know that in terms
[   8.58–  11.86] of scaling we also need to scale our databases, right?
[  11.86–  16.90] So in databases what normally happens is suppose we have 100 GB of data and we have
[  16.90–  18.90] a storage of maybe 200 GB.
[  18.90–  20.54] This is still fine, right?
[  20.54–  24.90] Maybe we have 1 terabyte of data, maybe 100 terabyte of data, doesn't matter.
[  24.90–  31.22] The thing which matters is this data will eventually get full and there will come a
[  31.22–  35.42] stage where you can't expand your databases vertically.
[  35.42–  41.78] You have to add more databases into our system whenever it comes to scaling.
[  41.78–  46.94] Also now that we know about load balancers, we know that our server can be placed into
[  46.94–  49.10] different regions of our world, right?
[  49.10–  54.22] This can be placed into US region, this can be placed into India region only and what
[  54.22–  58.54] we were doing is we were adding both of these data into single database.
[  58.54–  63.42] This is effective if the user count is 1, the request we are catering are minimal but if
[  63.42–  68.42] the user increases, the traffic increases, the data increases, it will be hard to cater
[  68.42–  71.54] both of these servers from the single database.
[  71.54–  76.62] This is where we need to segregate this data into multiple databases.
[  76.62–  81.26] One may be catering Indian server and the other might be catering the US server.
[  81.30–  86.42] Now this way we segregated our data into two databases so that the request can be faster
[  86.42–  92.26] and also with that the data will be segregated in such a manner that it will be easy to maintain.
[  92.26–  98.42] Now this can be one of the case where we don't need to have same data into two databases.
[  98.42– 102.42] In this case what we are doing, we are assuming that the data in this data table will be
[ 102.42– 105.54] different from the data into this database.
[ 105.54– 107.46] Normally this is not the case, right?
[ 107.46– 113.18] Normally what can happen is suppose we have multiple servers for Indian region only.
[ 113.18– 116.18] So this is also Indian region, this is also Indian region.
[ 116.18– 119.82] And we can have multiple databases to cater the same server.
[ 119.82– 124.82] Why? Because if we have a single database and if that fails, we don't have anywhere to go
[ 124.82– 126.42] and recover the data from.
[ 126.42– 131.62] That's why we manage multiple databases in order to recover the data, maybe maintain the data
[ 131.62– 136.06] and also it increase the efficiency of our system by reducing the latency.
[ 136.06– 140.66] And also we may have some portion of data here and some portion of data here.
[ 140.66– 142.70] Both of these things are possible.
[ 142.70– 147.94] These things are basically named as replication and partitioning.
[ 147.94– 154.14] In replication what we do, we basically copy the data from one database to other database
[ 154.14– 159.94] so that even if anything happens to database one, we are able to retrieve the data from database two.
[ 159.94– 166.38] Also if database one is handling so much calls, we can redirect those requests to database two as well.
[ 166.38– 171.30] And in partitioning what we do is we basically divide the data into single database
[ 171.30– 176.30] and put one part here into other database and the other part anywhere else.
[ 176.30– 181.34] So that if they are getting different request, it will be easier to cater each and every request
[ 181.34– 183.10] with their specific database.
[ 183.10– 183.94] We are going to cover
