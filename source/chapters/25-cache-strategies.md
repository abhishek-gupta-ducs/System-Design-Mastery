# Cache Strategies

Slug: `25-cache-strategies`
Range: 02:38:07 → 02:47:10

[   0.00–   6.12] refresh the content again and again. Now it's time to go a bit deeper. Let's go into the
[   6.12–  12.20] strategies through which we can update the cache data. The first strategy is read through
[  12.20–  18.30] cache. As the name suggests read through cache strategy is designed to handle the
[  18.30–  23.44] reads from the cache only not the writes. So let me create a diagram. Let's say this
[  23.44–  29.16] is our server. Here we have our backend and our cache and with this we have our
[  29.28–  34.88] actual database here. So read through the query suggests that every time we have a
[  34.88–  41.40] request of getting any information we are only going to read through cache. We are
[  41.40–  47.28] not going to hit database. We are only going to read the information from cache
[  47.28–  52.00] and if and only if the data is not present in our cache then only we will
[  52.00–  57.88] need to hit our database. Again for write we are not going to write any value in
[  57.88–  63.76] our cache. We are directly going to write our data into our database. So in order
[  63.76–  68.32] to read we are going to hit our cache and in order to write we are going to hit our
[  68.32–  75.00] databases. Here clearly we can have two cases. The first case is cache hit. In
[  75.00–  79.60] case of cache hit that means we are trying to get some information the backend
[  79.60–  84.68] is going to hit our cache and cache have that value right cache returns that
[  84.72–  89.40] value to our backend system. So this is good. This means that we are going to have
[  89.40–  95.68] a faster retrieval. Then we have our case two for cache miss. What happens here
[  95.68– 100.68] is our backend is again going to ask our cache whether they have the
[ 100.68– 105.28] information or not and in this case as this is cache miss that means we don't
[ 105.28– 110.04] have that information into our cache. So here cache itself is going to ask
[ 110.08– 115.68] to our database and fetch that particular data. So database is going to give that
[ 115.68– 121.04] information to our cache and then cache will return the data again to be. So
[ 121.04– 126.56] clearly it adds a next level step to get the data from database which is going
[ 126.56– 131.60] to make this request call slower. So that means whenever we are reading any
[ 131.60– 136.52] data we are not going to go to database directly. Our cache will be
[ 136.52– 140.16] connecting to database and getting the value which is required for our
[ 140.16– 144.96] backend and from cache we are going to give that value again to backend in order
[ 144.96– 149.36] to process it. So here if you see what we are doing we are not adding any
[ 149.36– 153.92] recently added data directly to our cache. We are adding data directly to
[ 153.92– 159.28] our databases and only the data which is getting retrieved from our users are
[ 159.28– 163.84] going to be in our cache. Let's say from our backend we are making an order
[ 163.88– 168.16] replacement and that data we are not seeing that again. So that means that
[ 168.16– 172.60] data is never going to come to our cache because no one is accessing that.
[ 173.24– 177.64] Only the data which user is accessing are going to come to our cache which
[ 177.64– 181.88] makes our cache always ready with the information which user wants.
[ 182.16– 186.92] So this is all about RTC. Let's move to the second strategy which is WTC.
[ 187.28– 193.28] WTC stands for write through cache. As in RTC the strategy is
[ 193.44– 198.76] only for reading. Here this strategy is only for writing. So that means we have
[ 198.76– 203.68] again our client application. Here we have our backend and our cache with our
[ 203.68– 208.56] database. Now whenever we are going to write any data we are going to write
[ 208.56– 213.36] it into cache and then eventually from cache the data is going to be there
[ 213.36– 217.52] into our databases. So this means whenever we are writing any data we
[ 217.52– 222.20] are going to write it into our cache first and from cache the data is going
[ 222.24– 226.80] to be written into databases finally. So by doing this our cache data is
[ 227.12– 231.32] always going to be updated with the latest value where it can be used.
[ 231.36– 235.64] It can be used if we talk about stock values where we always want to see
[ 235.64– 239.48] the latest data and with this it can be used to any other application where
[ 239.48– 243.16] we want to see the latest data first. With this let's move to the third
[ 243.16– 249.52] strategy which is WAC. WAC basically stands for write around cache.
[ 249.92– 255.08] So up to now we have only talked about either read or write. With WAC we
[ 255.08– 259.96] are going to talk about read and write both into one strategy. So read
[ 259.96– 264.48] around cache. So when it comes to write we are going to write the data
[ 264.48– 268.64] from any query from our client. It is going to call our backend
[ 268.64– 272.36] services and from backend we are directly going to write the data
[ 272.88– 277.48] into our databases. No cache is in between. So that means all the
[ 277.52– 281.64] writes will be directly dumped into our database and we haven't
[ 281.64– 286.60] updated any cache here. So this is about write and with read what
[ 286.60– 289.96] we are doing whenever we are reading any data we are going to
[ 289.96– 294.68] read it always from cache. If the data is there in our cache
[ 294.68– 299.24] that is a cache hit situation then we are going to get this
[ 299.24– 302.88] information directly. So this is good if we get any cache a
[ 302.88– 306.52] miskind of situation where the data is not there in our cache
[ 306.72– 310.36] the cache is going to call database and update the value in
[ 310.36– 315.04] the cache first and then we'll give the value to our backend.
[ 315.44– 318.88] So this is how WAC works. You may think that it is a
[ 318.88– 324.12] combination of RTC and WTC which is correct. So in RTC and WTC
[ 324.12– 328.52] we are only talking about read and write respectively. But in
[ 328.52– 333.00] WAC we are talking about the entire flow of data. So it is
[ 333.04– 336.92] heavily used in applications like Twitter. Now it is called
[ 336.92– 342.12] X. So here the scenario is we have a lot of users who are
[ 342.12– 346.80] going to create tweets but we can't directly create those
[ 346.80– 350.40] tweets and save them in our cache. And whenever the
[ 350.40– 354.68] users are trying to access any tweet at this point it is
[ 354.68– 359.32] decided to keep this tweet in cache memory because now it
[ 359.32– 363.96] can be used by some other users as well. So we don't decide
[ 363.96– 368.12] the importance of any tweet at the time of its creation. We
[ 368.12– 371.16] decide the importance at the time of reading those tweets.
[ 371.24– 377.16] Right. So with WAC we also have one more strategy which is WBC.
[ 377.28– 382.28] WBC basically stands for write back cache which basically
[ 382.28– 386.28] means whenever we are trying to write any data it is going to
[ 386.28– 389.80] be written into our cache and at this point our write
[ 389.80– 393.24] operation is completed. We are going to write this data into
[ 393.24– 397.56] our database but this is an async process. So that
[ 397.56– 401.80] means while writing our data we don't care about consistency
[ 401.80– 406.36] much but we care about speed. We want to get the update
[ 406.36– 409.88] faster. So whenever we write any data into our cache it is
[ 409.88– 414.52] going to give us the okay response maybe. And after
[ 414.60– 418.60] that the data will be dropped into our databases eventually.
[ 418.60– 423.72] Now as this is async process it is very possible that we may
[ 423.72– 427.72] get some or other error here. So we have to handle this
[ 427.72– 431.40] kind of scenario or strategy very carefully. And now let's
[ 431.40– 434.68] talk about read. While reading the data again we are
[ 434.68– 437.48] going to read the entire data from our cache itself.
[ 437.48– 440.68] Right. That is the whole point of having a cache.
[ 440.68– 445.00] So as most of our data is directly written into cache it is
[ 445.00– 448.84] most likely to have the most updated values. So normally it
[ 448.84– 452.68] is going to give cache a hit and if we get cache a miss
[ 452.68– 456.84] kind of situation. So we are again going to call our database
[ 456.84– 460.76] update our cache and from cache we are again going to
[ 460.76– 465.80] read the value from our application. So as you can see the WAC and WVC
[ 465.80– 470.60] are pretty common but here we are using async to write the data.
[ 471.08– 477.08] That means we are trading off between speed and consistency.
[ 477.08– 480.60] So even if our data is not consistent we are making sure
[ 480.60– 486.68] that the speed of application remains fast. Now WVCs are basically used where we
[ 486.68– 492.20] have a high write traffic. The most common example of this can be
[ 492.20– 496.44] any food delivery application let's say suigi or zomato.
[ 496.44– 500.60] So in zomato or suigi kind of application what normally happens is
[ 500.60– 504.20] at a particular time we may be handling multiple orders
[ 504.20– 509.48] with multiple status and the status keeps on changing. So instead of
[ 509.48– 512.92] saving all the data changes into our database
[ 512.92– 517.80] we choose to save them into cache because we know that the status of this
[ 517.80– 522.20] particular order will change very fast. So we use
[ 522.20– 525.80] WAL here because we need to update the information
[ 525.80– 529.72] fast and also the user who have created the order
[ 529.72– 533.48] are also going to see the latest information through this cache only
[ 533.48– 537.72] and in the back process or in the back end or async manner
[ 537.72– 541.64] we are going to keep updating our databases. So this way it is going to
[ 541.64– 547.64] handle million of requests and status updates at a particular time.
