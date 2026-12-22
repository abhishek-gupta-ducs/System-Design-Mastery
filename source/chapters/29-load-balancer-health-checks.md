# Load Balancer Health Checks

Slug: `29-load-balancer-health-checks`
Range: 03:15:18 → 03:20:25

[   0.00–   5.40] On a single algorithm we rely on multiple hybrid algorithms.
[   5.40–  10.12] So after discussing all the algorithms we know now how the load balancer basically chooses
[  10.12–  12.12] a server for the next request.
[  12.12–  16.60] The second thing which load balancer does is doing the health checks.
[  16.60–  20.72] Let's understand how load balancer basically manages the health checks.
[  20.72–  24.80] Here the thing is we have two approaches how a load balancer can check the health
[  24.80–  27.24] checks of entire servers.
[  27.24–  33.60] Let's say we have a load balancer here again and we have server 1 and server 2.
[  33.60–  39.28] The first way how we can check any performance is by simply seeing how server 1 and server
[  39.28–  40.60] 2 are performing.
[  40.60–  45.80] We are not adding any new request in server 1 or server 2, we are just observing how
[  45.80–  48.32] they are responding to the actual requests.
[  48.32–  50.92] This is the passive way of checking the health.
[  50.92–  56.24] By this we don't add any new request to the servers, we don't basically increase
[  56.24–  59.72] the load of any server but we simply observe.
[  59.72–  62.00] By we I mean load balancer.
[  62.00–  67.52] The load balancer simply observes how the server 1 is responding to request and
[  67.52–  68.96] maintain that track.
[  68.96–  74.16] And let's say at a particular point if server 1 breaks or stops responding at that
[  74.16–  80.00] time the load balancer knows about this by again tracking the actual request.
[  80.00–  82.68] It doesn't add any new request to server 1.
[  82.68–  85.60] So this is what the passive way is.
[  85.60–  88.20] Now there is another way which is active way.
[  88.20–  94.04] In active way what a load balancer does is it adds additional request to our servers.
[  94.04–  99.88] And based on the responses on those requests it checks the actual health of the server.
[  99.88– 104.44] So these are the two ways of checking the health of servers.
[ 104.44– 109.64] One by simply observing the request and second by actively adding the request to the
[ 109.64– 110.64] servers.
[ 110.64– 113.84] It is very important to check the health of every server.
[ 113.84– 114.84] Why?
[ 114.84– 121.16] Because it gives us the pattern to take decisions like when to scale or when to scale down.
[ 121.16– 125.84] Both of these cases are very usual by working on any application on a day to day basis.
[ 125.84– 130.68] Let's suppose if we are maintaining our application only for India region in that
[ 130.68– 135.60] case also we know that in day time the requests are going to be heavy.
[ 135.60– 140.28] Maybe in evening time it will be heavier and in night time it is going to be little
[ 140.28– 141.96] or lesser in count.
[ 141.96– 147.92] So at that time we can maybe scale down our server in the night time in order to save some cost.
[ 147.92– 151.64] So let's see what are the other parameters of health checks.
[ 151.64– 155.04] The first parameter of health check is interval.
[ 155.04– 158.12] This means how often do we check our server.
[ 158.12– 161.12] For example it can be maybe 5 seconds.
[ 161.12– 166.56] So if the case is active every 5 seconds I'll monitor all the request I have sent
[ 166.56– 172.12] to the server and see how the performance is going and also in the passive case we'll
[ 172.12– 176.24] see the responses and calculate the matrices every 5 seconds.
[ 176.24– 178.48] The second parameter can be timeout.
[ 178.48– 184.00] So timeout basically means for how long do we wait to get the response.
[ 184.00– 190.36] Suppose there is any server who normally takes from maybe 50 milliseconds to the maximum
[ 190.36– 197.56] of maybe 5 seconds in order to process any request from a long time and now suddenly it
[ 197.56– 199.72] is taking 10 seconds.
[ 199.72– 204.08] So this should be an alarming case and we should immediately check what went wrong.
[ 204.08– 206.20] Okay with that particular web server.
[ 206.20– 209.44] What is that particular request which is taking 10 seconds.
[ 209.44– 211.28] Is there an issue with the code?
[ 211.28– 213.20] Is there an issue with the request?
[ 213.20– 218.64] Does do we change any configuration or does our server is managing some other task because
[ 218.64– 221.52] of which this request is being affected.
[ 221.52– 226.16] We need to know the answers of all of these questions in order to make a better decision.
[ 226.16– 228.28] We also need to know about the threshold.
[ 228.28– 231.76] Threshold can be like healthy and unhealthy both.
[ 231.76– 235.62] In unhealthy we basically take care of the failed calls.
[ 235.62– 241.64] So we will basically maybe set an alarm after 20 failed calls.
[ 241.64– 247.12] Okay we can configure them based on a particular region, based on a particular area of our
[ 247.12– 252.56] code, maybe particular route, particular sub domain of our route or maybe randomly at
[ 252.56– 257.92] a particular time if 20 call fails that is an alarming situation for us.
[ 257.92– 263.84] In normal scenario many application may give a faulty response based on various factors.
[ 263.84– 269.72] It happens on a day to day basis but after that end threshold, after that count of threshold
[ 269.72– 275.40] we should start investigating the cause and similarly we have our healthy threshold
[ 275.68– 280.84] where we should put our markup maybe after every some calls.
[ 280.84– 286.08] So maybe after every 100 calls 100 positive calls we need to check is everything fine with
[ 286.08– 287.24] those calls.
[ 287.24– 291.60] The response was expected and the system is working the way it should work.
[ 291.60– 296.76] So these are the three health parameters of our web servers with our load balancer
[ 296.76– 301.20] needs to check time to time in order to make sure that our web servers are working
[ 301.20– 302.20] fine.
[ 302.20– 306.64] With this we now understand the two major factors of load balancer how it gives
[ 306.64– 312.00] request to the other server and plus how do it check the health of every server.
