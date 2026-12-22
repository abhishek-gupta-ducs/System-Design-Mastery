# Load Balancer

Slug: `27-load-balancer`
Range: 02:53:14 → 02:57:13

[   0.00–   5.92] we add the data into our cache. I hope you all get it. Up to now we have understood how
[   5.92–  11.12] our request basically flows through different components of our system and ultimately provides
[  11.12–  17.52] some information to our user. Right. We have seen who our customer is they are going to interact
[  17.52–  23.44] with either some web application or maybe some mobile application from where the request will
[  23.44–  29.28] flow to a server where our backend code is and through the server we will hit some
[  29.36–  34.72] or the other database in order to retrieve that information and provided back to the user.
[  34.72–  40.88] With this we have also discussed about DNS through which our clients are going to get the address of
[  40.88–  47.52] our server and then this cycle repeats. So this is all we know up to now. This all looks very good
[  47.52–  53.92] works very efficiently up to a single point. Why? Because here we are using only single server
[  53.92–  62.56] and a single server can scale only up to certain limits. Suppose we are already using 128 GB of our
[  62.56–  69.12] server and somehow our processes are consuming this much resources. That means we are getting more
[  69.12–  75.12] requests than we were expecting maybe our app is tracking attraction now from across the globe
[  75.12–  80.72] and at that time we have no choice but to scale our system. In order to scale the system
[  80.72–  86.88] this is the first step which you can think of. So instead of having a single server we need to have
[  87.52–  94.80] multiple servers. Let's name them server 1 and server 2. So we have two servers that means
[  94.80– 101.28] our client need to give the call to either server 1 or server 2 but how our client is going to
[ 101.28– 105.84] decide we have to give information to. This is where we need to discuss one more component
[ 105.84– 111.36] which is load balancer. Now let's make the diagram again with load balancer. Now what happens
[ 111.36– 118.40] our client or the user is going to access the same information from any mobile application or
[ 118.40– 126.32] website and they are going to hit DNS in order to get the IP address of server. Up to now
[ 126.32– 131.44] things are not changing everything is pretty straightforward but now our DNS is not going
[ 131.44– 137.92] to give the IP address of the actual server but it is going to give the IP address of load balancer
[ 137.92– 142.80] and then the load balancer is connected to multiple servers. Suppose this is server 1,
[ 143.36– 149.68] this is server 2, this is server 3 and then the load balancer basically decides to which
[ 149.68– 156.96] server our request should go to. Whether it should go to S1, S2 or S3 and if it goes to S1, S2 and
[ 156.96– 163.76] S3 they are basically going to connect to a database maybe they are connected to same database or there
[ 163.76– 169.12] can be a possibility that S3 is managing the data in some other database and through migration,
[ 169.12– 174.40] replication or partitioning we are handling the data between those databases as well.
[ 174.40– 180.72] So this is what the actual picture of a microservice application looks like where the load
[ 180.72– 186.80] balancer is going to play a huge role in order to pass those requests from client to server.
[ 187.20– 193.68] Now if we talk about load balancer in brief, our load balancer mainly is going to perform two tasks.
[ 194.24– 200.08] The first task is how do it give responses to the perfect server from which it can get the
[ 200.08– 206.80] response faster, right? So the first thing is choosing the server. Also if we are giving
[ 206.80– 211.60] the responsibility of choosing the server to load balancer that means load balancer should know
[ 211.60– 217.68] how our servers are performing in the current situation so that no server will be overheated
[ 217.68– 223.76] and no server will be underutilized. So the second thing which load balancers are going to do
[ 223.76– 230.80] is maintaining the health checks of our server so that whenever any new request comes to load
[ 230.80– 236.24] balancer they are the one who is going to decide whichever server is working in a fine
[ 236.24– 243.28] condition plus can handle that request pretty well. So now let's discuss these both points one by one.
