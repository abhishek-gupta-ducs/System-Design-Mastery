# API Handling Monitoring

Slug: `40-api-handling-monitoring`
Range: 04:36:59 → 04:41:38

[   0.00–   5.52] as the API's at the same time. Now let's talk about both of them one by one. So if we talk about
[   5.52–  11.12] API monitoring, the first thing we need to check is our throughput. Now what is throughput?
[  11.12–  17.68] Thruput basically means how many requests can our server handle? Let's say our server can handle
[  17.68–  26.56] 10k requests per second. So that means if our server is already hitting 9k or maybe 8k responses,
[  26.64–  32.16] we have to configure some alerts in order to know whether we are going to hit our throughput or not
[  32.16–  37.28] and maybe we will migrate the data or the request to some other servers at the particular time
[  37.28–  42.88] because we need this server to perform or to be alive. The other thing which we can monitor while
[  42.88–  51.52] using the API's can be our error codes. Like we all know about 500 issues and 400 issues
[  51.52–  57.52] and maybe we are using some redirects also. So 300 issues as well. We need to know how many
[  57.52–  63.20] 500s are we getting? How many 400 requests are we getting? How many 300 requests are we getting?
[  63.20–  69.36] So the first thing is when we are getting too many error things, we need to know the RCA of it. So
[  69.36–  74.16] that means our logging should be in places so that our developer can work. One thing is that
[  74.16–  79.68] also we need to put some alert whenever the count increases after a particular point. So that
[  79.68–  85.84] we can get to know about the 500 issues or 400 issues or 300 issues and fix them accordingly.
[  85.84–  91.60] Third thing is our health check. So in order to check health of any components, we have already
[  91.60–  97.68] seen that we can do it by two ways passive and active. So we have to constantly monitor the
[  97.68– 104.32] 200 responses as well and see if our component is in a working condition or not and is giving
[ 104.32– 110.64] the positive replies or not. The fourth thing is to check our latency. Latency is a very good
[ 110.64– 115.28] matrix in order to check the performance of any system. How can we check the latency?
[ 115.28– 122.72] Suppose we have some 10 requests and suppose these values are the response time of those APIs.
[ 122.72– 129.44] Now we need to know the response time of our particular server, of our particular API system.
[ 129.52– 135.04] So how do we calculate them? If we use let's say average, the average gives the wrong value
[ 135.04– 142.80] because let's say our average value for this will come to 6.8 seconds right. But if we see most of
[ 142.80– 148.40] our requests are being handled in a much lower rate. So this average value basically gives
[ 148.40– 155.76] a wrong impression of our services. So apart from average, we check P values. What is P?
[ 155.76– 161.52] P basically stands for percentile. So what is a percentile? Percentile basically says if we are
[ 161.52– 170.40] writing P90, we are saying that our 90% of the request can be handled in a particular seconds
[ 170.40– 176.08] or maybe millisecond whatever the time is. In our current example, if we arrange them in an ascending
[ 176.08– 182.40] order, something like this, we can see that we have 10 requests and P90 will be calculated here
[ 182.40– 189.28] and all of the requests like 90% of the request will take lesser time than this time. So this is our
[ 189.28– 193.92] 12 seconds maybe. So let me also remove this milliseconds for a bit. 12 seconds should not
[ 193.92– 199.84] be ideal time for any API response. This is just for the example. Okay. Similarly, if we talk about
[ 199.84– 208.08] let's say P50 here, P50 will be 4 seconds right. So that means 50% of our request are currently
[ 208.08– 215.04] covered under 4 seconds. So we can see that P50 is 4 seconds and somehow P90 is 12 seconds.
[ 215.04– 219.84] That means something should be off between these two. We have to check all the APIs which are
[ 219.84– 225.76] giving us the response of near 12 seconds and we have to basically optimize them and improve
[ 225.76– 235.20] the performance of our entire system. Again, these P90, P50, P70, P maybe 99.9 when we have a
[ 235.28– 241.04] large system and a lot of calls. So all these matrices and values, percentiles help us
[ 241.04– 247.04] enjoy down how our system is working in a majority portion. And also we can optimize
[ 247.04– 251.12] the performance of our system by checking the differences of different P values.
[ 251.76– 256.88] So it is very useful in case of optimizing our code as well. And also we need to know
[ 256.88– 263.04] how our system is eventually working. So this is what percentile is used for and we use it
[ 263.04– 268.32] to calculate the latency of our project. Again, here also we can provide some alert system.
[ 268.32– 275.36] Let's say our P90 here is 12 seconds and if our responses are taking 50 seconds or something,
[ 275.36– 281.52] we should get an additional alert because this is an unusual behavior for us now. So this is how
[ 281.52– 284.96] we take care of latency of our system as well. So after a
