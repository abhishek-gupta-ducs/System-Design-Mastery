# Load Balancing Algorithms

Slug: `28-load-balancing-algorithms`
Range: 02:57:13 → 03:15:18

[   0.00–   5.32] plus can handle that request pretty well. So now let's discuss these both points one
[   5.32–  10.80] by one. So in order to do the server we need some algorithms right. So there are various
[  10.80–  17.20] algorithms and hybrids also from which our load server decides where the request should
[  17.20–  24.12] go. So let's discuss those algorithms. The first algorithm here is round robin. Round
[  24.12–  27.92] robin is the most simplistic approach in order to pick the web server for the next
[  27.92–  33.52] request. So in round robin what do we do? Suppose this is our load balancer and we
[  33.52–  40.16] have our server 1 here, server 2 here and server 3 here. Load balancer is now going
[  40.16–  45.32] to pick server 1 for the first request. For second request it is going to pick
[  45.32–  50.00] server 2. For third request it is going to pick server 3 and where will the fourth
[  50.00–  55.32] request go? It will again go to server 1. Then 5 for server 2 and 6 for
[  55.32–  59.88] server 3. And this is how every request will keep generating and going to the
[  59.88–  64.20] next server which is in the list. So there is no much calculation needed here.
[  64.20–  68.92] We only need to know that we are following the sequence of S1, S2 and S3.
[  68.92–  73.68] And if the current request is been processed by S2, the next request is
[  73.68–  79.20] going to be on S3. This is how round robin works. So that means round robin
[  79.20–  85.08] send request one by one right. Apart from this it doesn't check anything.
[  85.28–  90.36] Which makes the round robin very easy to implement. That means if we are using
[  90.36–  95.12] round robin algorithm, each server are going to handle almost equal number of
[  95.12– 101.72] requests. So we can say the distribution of requests are equal. And as in this
[ 101.72– 106.96] algorithm we are not managing any state of any server, basically we will manage
[ 106.96– 111.64] only a single counter from which we are going to decide where the next
[ 111.68– 115.76] request is going to be. And also we need to manage where the current
[ 115.76– 120.76] request is. So with simple implementation we can easily set up round robin
[ 120.76– 125.92] into a load balancer. But there are some demerits to it. What if server 1,
[ 125.92– 131.04] server 2, server 3 doesn't have equal configurations? What if the RAM
[ 131.04– 136.52] configuration between them is different? What if the storage is different?
[ 136.52– 144.16] What if the CPU power is different? Let's say for S1 RAM is 4 GB. For S2 it
[ 144.16– 152.16] is 8 GB. For S3 it is 16 GB. Again the storage let's say for server 1 we
[ 152.16– 158.80] are using maybe 100 GB storage. For server 2 we are using 200 GB storage.
[ 158.80– 164.08] And for server 3 we are using 500 GB of storage. Also the CPU let's say it
[ 164.12– 170.12] is 16 core, it is 32, it is 64 core. So the configurations are entirely different
[ 170.12– 173.76] and what we are doing in round robin? We are not checking any of these
[ 173.76– 179.80] metrics but we are simply following the next counter. So that means even if with
[ 179.80– 185.84] uneven configurations the load on server 1, server 2 and server 3 are going to be
[ 185.84– 190.60] same and this is unfair because the server 3 may do all the tasks very
[ 190.64– 196.96] frequently and can sit idle. Whereas server 1 will struggle to complete the task
[ 196.96– 201.56] and it will be over-voted, maybe heat up, maybe stop working. So this is the
[ 201.56– 206.40] demerits of using round robin. Now let's jump to the second algorithm which is
[ 206.40– 212.32] geo-based which basically states that suppose this is our load balancer and
[ 212.32– 219.36] we have our server 1 again and server 2 again. This is in India and this is
[ 219.64– 227.04] in US. So if the majority of users are from India and some users are from US that
[ 227.04– 231.88] means they need to hit their respective servers in order to process the information.
[ 231.88– 238.32] That way they will get the response faster because if I am sitting in India and I
[ 238.32– 242.28] am requesting any information from the Indian server it will be faster to
[ 242.28– 245.64] process those information in the Indian server as well with respect to
[ 245.76– 250.24] processing the same information through US servers because the connections are going to
[ 250.24– 254.64] take time and which will increase the latency of the application which the user
[ 254.64– 260.00] doesn't want. So this is what our second algorithm implies it is based on geo
[ 260.00– 265.08] addresses of the particular user. So here also we are not maintaining any
[ 265.08– 270.24] matrices for servers specifications. We are only maintaining two matrices. The
[ 270.24– 274.96] number one matrix is where the server is and the second matrix is from
[ 275.00– 280.12] where are we getting the request or we can say where the user is. Now this
[ 280.12– 284.72] algorithm is used by many applications across the world which ever have the
[ 284.72– 290.16] global appearance. Whenever we are trying to hit Google.com or Facebook.com or
[ 290.16– 294.96] any other global applications our request basically moves to the server
[ 295.32– 300.16] which ever is closest to us. Maybe we are residing in this area. Here we have
[ 300.20– 304.84] some server and also here we have some server. Maybe this is US server. This is
[ 304.84– 311.20] Indian server. So our server needs to be situated near us so that we get the
[ 311.20– 315.52] response faster and all the requests are maintained through the same server.
[ 315.96– 319.68] So whenever I am trying to access any information they are going to be
[ 319.68– 323.96] addressed through the same server. So that means our session and other
[ 323.96– 329.28] information are also will be in sync for this particular user. In this
[ 329.32– 334.36] algorithm there are some disadvantages as well right because now our load
[ 334.36– 339.56] server needs to manage more information. Now it needs to know from where the
[ 339.56– 344.36] requests are coming and it needs to know where each and every server is
[ 344.36– 350.16] located. So this is a lot of information to be seen by load balancer. And now as
[ 350.16– 354.24] our servers are distributed across the globe we also need to maintain
[ 354.36– 359.68] databases accordingly. So every region may have their own databases for
[ 359.68– 363.96] faster retrieval. So that will include the computation power of replication and
[ 363.96– 369.64] partitioning which we will be covering in further series. Also let's say if we
[ 369.64– 374.24] are using Indian server or this server particularly maybe there are two servers
[ 374.24– 379.28] in India. This is India B server. This is India A server. For some reason
[ 379.32– 384.32] this server breaks down. Then we need to reroute our request to this
[ 384.32– 388.20] particular server which is again needs all the information which we are
[ 388.20– 391.04] accessing through this server. That means the data or the
[ 391.04– 394.28] application on which we are working on should transfer the data
[ 394.68– 398.64] immediately to this server as well even if the server A doesn't
[ 398.64– 401.76] crash. Then we need all the information which is being
[ 401.76– 405.72] tracked by server A. But this is a necessity in Geo-based
[ 405.72– 410.08] location algorithm. Now the third point here is if any user is
[ 410.08– 414.44] using VPN or other proxy servers to change their location that
[ 414.44– 419.08] means VPN or proxies can mislead the traffic. With this let's
[ 419.08– 422.20] move to our next algorithm which is least connection
[ 422.24– 425.80] algorithm. So in this what happens is we have our load
[ 425.80– 430.40] balancer in place and suppose we have two servers server one
[ 430.60– 435.24] and server two and server one and server two at current times
[ 435.32– 441.08] are managing multiple requests. Suppose S1 is maintaining 30
[ 441.08– 444.92] request or 30 connections at this particular time and S2 is
[ 444.92– 449.52] maintaining 50 connections. Now whenever we get a new request
[ 449.52– 454.52] it is going to be addressed by S1. Why? Because S1 currently
[ 454.52– 458.52] is having least connections. So this is how our least
[ 458.52– 461.72] connection algorithm works. Whichever server have the
[ 461.72– 464.68] least connections our next request is going to that
[ 464.76– 468.12] particular server. In this algorithm also we are not
[ 468.12– 472.28] considering any of the matrices of server. We are also not
[ 472.28– 476.52] maintaining any of the requests or response time. We are only
[ 476.52– 480.36] maintaining the number of connections. Let's say if these
[ 480.36– 485.00] 30 requests are heavy request and these 50 are lightweight
[ 485.00– 488.76] then also the next request is going to be taken care by
[ 488.76– 492.20] S1 which is wrong and it is going to take time but this
[ 492.28– 495.80] is how our least connections work. Then why do we use this?
[ 495.80– 499.16] Basically the least connection elbows works very well when
[ 499.16– 503.08] there are sticky sessions. Now what is sticky session?
[ 503.08– 506.52] Where we have to maintain a proper channel for a
[ 506.52– 509.32] particular communication. Let's say we are using web
[ 509.32– 512.52] sockets for maintaining any kind of application. Let's say
[ 512.52– 516.04] we are maintaining a chat application or a video streaming
[ 516.04– 519.72] application or maybe we are handling some gaming kind
[ 519.72– 523.56] of setup. In all of these cases we need the request
[ 523.56– 527.80] and response to be faster. So we will pass our request to
[ 527.80– 531.72] those servers who are having least connections currently.
[ 531.72– 536.20] So that we can get the response faster. Now if we talk to
[ 536.20– 539.24] disadvantages the first disadvantage is this only
[ 539.24– 542.20] heavy and lightweight. Maybe these calls are for AI
[ 542.20– 545.16] calls which are going to take time and these calls
[ 545.16– 549.00] are basically chat calls or maybe some web CTR calls
[ 549.00– 552.76] or maybe some REST API calls which are lightweighted normally.
[ 552.76– 557.32] So they are working faster then also we will send the next request to 30
[ 557.32– 561.40] until the number of connections drops from 50 to maybe 29
[ 561.40– 565.40] then only we will consider S2. So this is how we are going to work.
[ 565.40– 569.88] Now if we talk about disadvantages of least connections the first we already
[ 569.88– 573.00] discussed. The second disadvantage is that our
[ 573.00– 577.00] load balancer basically needs to maintain the number of connections for
[ 577.00– 582.36] each web server. So if S1 is maintaining 50 connections at that time
[ 582.36– 586.92] and it gives response to one of them that means currently it is maintaining 49
[ 586.92– 591.40] connections it needs to be updated to load balancer.
[ 591.40– 595.80] So our node balancer will keep updating the number of connections again and
[ 595.80– 600.68] again which is of course a radius task. The third disadvantage is we are
[ 600.68– 605.40] only considering least number of connections. What if our server 1
[ 605.40– 609.96] is of very low configuration than server 2 and it is maintaining
[ 609.96– 613.08] 8 connections at that time or request at that time
[ 613.08– 618.52] and this is maintaining 16. It is easy for S2 to maintain 16 connections or
[ 618.52– 622.92] maybe 100 connections and it is hard to maintain 10 connections for S1.
[ 622.92– 627.08] Then also we will send the next request to S1 because we are not checking
[ 627.08– 631.16] anything apart from number of connections. So this is how our least
[ 631.16– 635.32] connection algorithm is going to work. After least connections come
[ 635.32– 640.12] least time. So it is our fourth algorithm least time
[ 640.12– 644.28] algo. Suppose load balancer is maintaining two
[ 644.28– 651.88] web servers S1 and S2. The response time of S1 is nearly
[ 651.88– 655.56] about 50ms. The average response time basically
[ 655.56– 659.24] it is handling some 1000 requests and for server 2
[ 659.24– 663.48] it is currently 10ms. So in this scenario the next request
[ 663.48– 668.04] is going to be handled by server 2 because the average response time
[ 668.04– 671.64] of server 2 is lesser than the average response time
[ 671.64– 674.92] of server 1. Now if we talk about response time
[ 674.92– 679.40] if any server is having less response time that means the configurations
[ 679.40– 684.76] of those servers are high. Right that's why the response time is low. So this
[ 684.76– 689.00] algorithm basically takes care of the actual matrices of the server by taking
[ 689.00– 692.84] the response time into measure. Now the least time algorithm is used
[ 692.84– 696.52] in those applications where we can't handle more latency.
[ 696.52– 700.68] That can be our real-time applications like the trading app
[ 700.68– 705.40] or even our search engines. In both of these areas we want the responses to be
[ 705.40– 709.40] very fast and that's why we use least time algorithms there.
[ 709.40– 713.16] And now if we talk about least time algos disadvantage
[ 713.16– 718.60] that is our load balancer needs to calculate the average response time.
[ 718.60– 721.64] So with each request they are sending to server
[ 721.64– 726.36] also the average response time will be calculated and based on this our load
[ 726.36– 730.44] balancer needs to manage where the next request is going to be.
[ 730.44– 733.72] So calculating these things can be really complex because if we are
[ 733.72– 737.48] calculating average time that means we need to know number of
[ 737.48– 741.88] maybe requests and also the response time
[ 741.88– 746.36] of each and every response then only our load balancer is going to
[ 746.36– 749.64] calculate the average response time. So this is
[ 749.64– 755.72] for sure complex. Now in this scenario if our web servers maintain any kind of spike
[ 755.72– 759.80] it is going to affect the calculations of our load balancer. So we need to be very
[ 759.80– 763.08] careful there. Now let's talk about the fifth algorithm
[ 763.08– 769.48] which is ip hash. Here as the name suggests the ip of every request
[ 769.48– 774.04] is going to be processed by our load balancer and will be given a unique
[ 774.04– 779.16] number and according to those numbers our servers are going to decide.
[ 779.16– 783.32] Let's say our server one is maintaining the hash values from one to ten
[ 783.32– 787.56] so that means all the ip's which results between this range are going to be
[ 787.56– 793.88] addressed by s1 and maybe from 11 to 20 are addressed by s2. So this is how
[ 793.88– 798.76] ip hash algorithm works. Every request is associated with some of the
[ 798.76– 801.40] other ip they are going to process through a
[ 801.40– 805.48] hash function and suppose the result is five then it is going to be
[ 805.48– 809.48] addressed by s1 because s1 is maintaining one to ten.
[ 809.48– 814.52] As we all know the ip of any user normally doesn't change that means this user
[ 814.52– 818.92] for at least one session is going to be addressed through the same server and
[ 818.92– 822.04] it will help basically if we are maintaining any session data
[ 822.04– 825.32] it is going to help because we don't need to replicate this data to other
[ 825.32– 828.28] servers we are only handling these requests
[ 828.28– 833.16] through the same server so it is very easy. Now if the connection breaks in
[ 833.16– 837.16] between the session then we are in problem in that case
[ 837.16– 842.12] this next request will go to s2 and we need all the session data here
[ 842.12– 846.28] and if that data is not maintained our user may need to address
[ 846.28– 850.60] or add the same data again into server 2 which is a loss case which is not
[ 850.60– 853.80] recommended at all. So for this to work efficiently our
[ 853.80– 858.20] server basically needs to be healthy enough to maintain a proper session
[ 858.20– 861.64] plus even if the session breaks due to any reason
[ 861.64– 865.80] due to any server crash it is very important to replicate those data
[ 865.80– 870.60] to other server as well. The major disadvantage of this is as we are
[ 870.60– 874.60] basically focused on ip functions and hash functions
[ 874.60– 878.84] so scaling is challenging here let's say we are adding s3 here
[ 878.84– 882.76] then we again need to reconfigure our hash function
[ 882.76– 888.12] so that it consider s3 as well and also we need to reassign these values
[ 888.12– 892.12] also maybe next time it is only handling 1 to 8
[ 892.12– 899.08] and maybe it is handling 9 to 12 maybe and this one is handling 12 to 20
[ 899.08– 903.16] so whenever any server is down or we are adding any new server
[ 903.16– 907.56] basically the function will get affected and it will reassign all the values
[ 907.56– 911.24] to the entire server this is hard to scale in this manner
[ 911.24– 916.12] and that's why it is not recommended for most of the microservices architecture
[ 916.12– 920.52] we have today it is basically used where the data was used in the
[ 920.52– 924.52] old kind of applications where the applications were monolithic
[ 924.52– 929.56] and mostly were legacy apps like in today's scenario if you want to maintain a
[ 929.56– 933.08] session of a particular user we don't only stick for that particular
[ 933.08– 937.72] session we use many other tools like jwt token we use right
[ 937.72– 941.96] so this is how we are going to maintain an entire connection through a server
[ 941.96– 944.68] and a client we don't only rely on giving the
[ 944.68– 948.44] request to the same server again and again even if the server changes
[ 948.44– 951.48] it is going to recognize us through our jwt token
[ 951.48– 955.80] and this is going to work excellently with our distributed systems
[ 955.80– 961.24] microservices and also if we use redis in all these scenarios we now
[ 961.24– 966.36] don't need ip hash functions we don't need our request to be handled through
[ 966.36– 970.04] same server even if the server changes our request
[ 970.04– 974.52] or our session should be consistent also there is another algorithm which is
[ 974.52– 979.00] extension of round robin which is called weighted round robin
[ 979.00– 983.40] so in which the round robin as it was discussed is working same
[ 983.40– 989.08] but we added weight so that means let's say this is s1 this is s2
[ 989.08– 994.52] and this is s3 let's say the RAM capacity of s1 is 8 GB
[ 994.52–1000.84] for s2 it is 16 and for s3 it is 32 GB now what we are doing we are
[1000.84–1007.48] adding a weight to our request so more the configuration more is going to be the
[1007.48–1012.44] weight so if our load balancer basically keeps track of this so it
[1012.44–1019.48] knows that the s3 may have weight 3, s2 may have weight 2 and s1 may have weight 1
[1019.48–1023.32] so whenever a new request arrives at load balancer
[1023.32–1029.00] it is going to be addressed by the one which have the most weight so here the
[1029.00–1033.24] weight of s3 is maximum so it is going to be addressed by our s3 server
[1033.24–1037.00] and then based on the weight and round robin fashion
[1037.00–1040.92] our requests are going to be answered so with weighted round robin algorithm
[1040.92–1044.20] also added in the list we have now covered all the algorithms major
[1044.20–1049.16] algorithms basically which we need to know when we talk about load balancers
[1049.16–1054.20] also in real based no one algorithm basically works we always work with
[1054.20–1058.76] hybrid approach and load balancer basically balances
[1058.76–1064.44] multiple algorithms it is very possible that we are using maybe ip hash
[1064.44–1068.76] with the combination of round robin and also other combinations are also
[1068.76–1071.24] possible maybe we are combining two maybe we are
[1071.24–1076.28] combining all six at the same time like here we were talking about least
[1076.28–1080.68] time algorithm and least connection algorithm we can combine these two
[1080.68–1083.72] algorithms in order to get a better algorithm so in order to
[1083.72–1088.44] fulfill our requirement we normally don't rely on a single algorithm we rely
[1088.44–1092.84] on multiple hybrid algorithms
