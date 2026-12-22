# Partition Strategies

Slug: `34-partition-strategies`
Range: 03:46:48 → 03:57:20

[   0.00–   3.60] keys are the two major conditions of partitioning.
[   3.60–   5.56] Apart from this everything works fine.
[   5.56–   9.52] So the first condition makes sense it will take care of itself and in order to fulfill
[   9.52–  15.04] second condition we have to basically maintain some system where we will protect the database
[  15.04–  18.84] to get overloaded or to get underutilized like this.
[  18.84–  21.48] So now let's talk about those solutions.
[  21.48–  25.64] So the first thing here is we will partition using key.
[  25.64–  31.64] Let's say we have some table maybe user table we are handling these entities and then we
[  31.64–  37.16] have some ID here user1 or user2 and the series goes like this.
[  37.16–  42.72] So what we will do we will basically in the partitioning based on the keys will insert
[  42.72–  43.72] the values.
[  43.72–  50.36] Let's say this user entity can hold up to 10,000 or maybe 100,000 values.
[  50.36–  55.52] So what we will do we will divide these 100,000 to 50,000 here and 50,000 here.
[  55.52–  62.52] So that means from user1 to user 50,000 these data will go to the node 1 or we can say partition
[  62.52–  72.80] 1 and the users from user ID maybe 50,000, 1 to user ID 100,000 will go into partition
[  72.80–  73.80] 2.
[  73.80–  78.00] So this is how we will segregate our data so that it will be easier to retrieve the
[  78.00–  79.84] data afterwards as well.
[  79.84–  84.36] This may look fair on the surface value but it is quite messy.
[  84.36–  91.48] What if these users are from different regions what if half of them from 1 to 50,000 are from
[  91.48–  97.32] India and half of them are from US maybe here also they are distributed like this only so
[  97.32– 101.08] half of them are from India and half of them are from US.
[ 101.08– 104.52] So in that case both of these nodes will be busy.
[ 104.52– 108.36] This is a good scenario because both of the nodes will be used and will be busy in order
[ 108.36– 114.32] to provide the information and also it is possible that the node 1 is only taking care of
[ 114.84– 120.92] India request and the US request are being taken care by partition 2 or node 2.
[ 120.92– 122.72] So in this case what happens?
[ 122.72– 128.76] Let's say the application is very popular in US but is not that popular in India.
[ 128.76– 135.12] So maybe p1 is getting maybe 100 requests per second and on the other hand our partition
[ 135.12– 139.04] 2 is getting maybe 10,000 requests per second.
[ 139.04– 143.80] Now earlier this was looking good on the surface level but now this is messy because
[ 143.88– 148.08] one partition here is clearly becoming the hotspot.
[ 148.08– 149.64] Now what is hotspot?
[ 149.64– 155.04] A hotspot is that partition which is getting more requests compared to other ones.
[ 155.04– 158.92] So it is our duty to maintain this hotspot as well.
[ 158.92– 164.28] We don't want any node to become hotspot because eventually a hotspot can
[ 164.28– 169.72] leads to the node failure and if that node fails we have to basically distribute
[ 169.72– 174.28] the data into multiple nodes then and then do the configuration again or maybe
[ 174.28– 178.88] change this node or maybe transfer this data to other node all the things we
[ 178.88– 182.28] have to manage but that thing is surely not recommended.
[ 182.28– 185.96] So we avoid any node from becoming a hotspot.
[ 185.96– 188.12] I hope this is making sense to you.
[ 188.12– 194.60] So one way of handling the hotspot is let's say for every request we also
[ 194.60– 200.68] attach timestamp and if most of these requests are going to node 1 and very
[ 200.68– 206.84] less are going to node 2 that means the data distribution which we did is not good.
[ 206.84– 211.56] So we have to rearrange our data with some other methods.
[ 211.56– 213.88] So let's see what the other points are.
[ 213.88– 220.52] The second approach here can be partitioning the data with hash value of key.
[ 220.60– 229.08] What we will do here is let's say we have user 1, user 2 maybe user 3 as the ID or unique identifier
[ 229.08– 233.32] of the data and now we have to put that data into different partitions.
[ 233.32– 239.00] We will not here choose ID but we will use any hash function to basically
[ 239.00– 241.48] transfer the ID to a unique number.
[ 241.48– 247.16] Maybe this is 1, this is 2 and user 3 belongs to maybe 1 again because of the hash function
[ 247.16– 248.04] which we are using.
[ 248.04– 255.64] So based on this 1 and 1 will go to partition 1 and 2 will go here or maybe we are catering
[ 255.64– 256.52] some range here.
[ 256.52– 261.88] So maybe 1 to 10 can go into one direction and 10 to 15 can go into a red direction.
[ 261.88– 265.00] So this is also one way of doing the partition.
[ 265.00– 270.92] The challenge here is still same if the request bombarded at p1 we don't have any
[ 270.92– 274.92] other way but we have to rearrange like we discussed in the previous example.
[ 275.56– 280.68] So based on our discussion so far the hotspot is becoming a real issue.
[ 280.68– 285.80] Before solving it for partitions let's first see how do we solve this issue in a local DB.
[ 285.80– 291.24] Let's say we have a table for products and in products we have various attributes.
[ 291.24– 298.04] Let's say we have some name and color or maybe price we can have more filter values right
[ 298.04– 301.48] and like this we can have as many attributes as we want.
[ 301.48– 307.00] So name, color, price, material all these attributes basically are used in order to filter these products.
[ 307.64– 315.48] Name can be used in query parameters other than that color, price and range can be used in filter
[ 315.48– 316.28] easily.
[ 316.28– 321.80] So what we will do in normal scenario we will create indexes based on material,
[ 321.80– 327.40] based on color maybe based on price as well I am not sure about it because price normally
[ 327.40– 335.00] goes into a range but we can easily make a secondary index out of this and by that whenever
[ 335.00– 340.52] any user basically tries to search that particular product with material maybe material is good.
[ 340.52– 346.36] So what will happen we will not go to our table or this huge table directly where we will redirect
[ 346.36– 351.88] this query to it is going to redirect it to our second query which is maintained for material
[ 352.44– 359.40] and if that data or that value is here we will then rewrite those records particularly
[ 359.40– 360.44] to our display.
[ 360.44– 365.56] So this is how we manage the queries to find out if we have the data or not and if we have
[ 365.56– 368.20] the data where is that data particularly.
[ 368.20– 372.12] This is how we solve it in local DB or a single instance.
[ 372.12– 375.96] Now we are going to use the same way into partitioning as well.
[ 375.96– 381.40] So what we are going to do we are going to do the partitioning by the second re-index.
[ 381.40– 388.36] What do we mean by this is we are going to maintain secondary indexes in each partition.
[ 388.36– 394.36] So that means all the secondary indexes will be present in each partition respectively.
[ 394.36– 399.24] This way is also used by Cassandra and also by Elasticsearch.
[ 399.24– 403.48] What we are going to do here is let's say this is our partition one which has some data
[ 403.48– 411.16] maybe this partition have car data from ID let's say 200 to 400 and we have partition
[ 411.80– 418.28] where also we have some car data from ID let's say 500 to 700.
[ 418.28– 424.52] Here we are maintaining some secondary indexes maybe we are maintaining color as a secondary index
[ 424.52– 431.56] and for color we know that the blue color is for car maybe with ID 209 and 305.
[ 432.12– 439.72] Similarly for red we can say the ID is 350 or 359 anything.
[ 440.68– 446.92] For P2 also we are maintaining it like this only again for color we know that the blue color cars
[ 446.92– 455.00] are maybe ID 509 and 609 and red cars are 610, 690.
[ 455.00– 460.76] So these are the indexing which is done in both of these partitions so whenever a query comes
[ 460.76– 467.16] for a blue car we don't have to scan to all the records but we can directly see the blue car
[ 467.24– 474.44] here belongs to 209 and 305 and here we have blue car for 509 and 609 only.
[ 474.44– 481.00] Let's say a new request come for silver car so we don't have to basically indulge into all the
[ 481.00– 486.68] records but by seeing secondary indexes on colors only we will get that this partition
[ 486.68– 492.44] doesn't have any car which is of silver color. So we don't scan this partition entirely and
[ 492.44– 498.44] this request can now go to some other partition so this is how we are maintaining the request
[ 498.44– 503.16] so that our data doesn't get overloaded with a lot of requests but based on the request
[ 503.72– 507.96] if they are present in our secondary indexes then only we will entertain them
[ 507.96– 512.52] and show them the records or fetch some records otherwise we will directly skip them.
[ 512.52– 517.96] Now this kind of setup also have its challenges right because partitioning is done but
[ 518.52– 525.24] secondary indexes are also present in each partition that means even if the partition
[ 525.24– 530.44] doesn't have any value we still have to send our request to that particular partition.
[ 530.44– 536.12] This is again a drawback of the system which can make the system heavy which can send the request
[ 536.12– 541.08] to many partitions where the data is not there and we are still getting the request
[ 541.08– 546.92] so this is also wrong so that's why we have a fourth and final way of solving this which
[ 546.92– 555.24] is by having common global index. What we will do here is instead of having secondary indexes in each
[ 555.24– 562.04] and every partition we will choose a partition or any data center where we will maintain the secondary
[ 562.04– 569.08] indexes. So if we are saying that we want the car with color blue we should know that the blue
[ 569.08– 576.76] car colors according to the previous examples are only 209 305 and here we have 509 and 609
[ 576.84– 583.56] and basically this belongs to our P1 and this belongs to our P2 so we should know this first
[ 583.56– 590.20] handedly so that whenever anyone is requesting to get any information about blue color car
[ 590.20– 596.44] we will directly redirect it to P1 and P2 and suppose we have some other partitions P3,
[ 597.08– 604.60] P4 and others we don't send the request there so that these partitions can take care of other
[ 604.60– 611.16] requests so this is our fourth way of maintaining the global index so with this definitely we are
[ 611.16– 618.12] going to improve our reading but the writing becomes a challenge why because even if we are
[ 618.12– 624.60] working with partition 79 where we are adding some values and again have to update that okay we have
[ 624.60– 631.32] some new car maybe 1011 which is of blue color so like this it is handled so these are the
[ 631.32– 633.64] ways of handling partitioning into our
