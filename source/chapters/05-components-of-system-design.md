# Components of System Design

Slug: `05-components-of-system-design`
Range: 00:19:34 → 00:35:22

[   0.00–   5.36] So if we think about the applications we are using in our day to day life, we are using WhatsApp,
[   5.36–  11.44] we are using maybe Snapchat, we are using Instagram, we are using YouTube, we are using
[  11.44–  17.84] LinkedIn, we are using Netflix, Amazon, maybe Flipkart, all of the applications if we think
[  17.84–  24.88] about it are showing us the data either in the form of images or in videos, in audios or in
[  25.52–  31.60] So we can say through a large lens the data consists of these four kind of information and
[  31.60–  36.40] all of the applications which we are using in our day to day life consist of these data only.
[  36.40–  43.52] So we can say that in the core of every system we have data and we are then finding ways to
[  43.52–  48.88] make it available to the users in the way they are expecting it. So in the center as we discussed
[  48.88–  56.24] we have data, data can be of various form, it can be image, video, audio or text.
[  56.24–  61.60] Now if we think about data it is not like we are seeing the data once only, we have to see that
[  61.60–  67.68] data and also while storing also we need to store the large amount of data. Now in order to store
[  67.68–  74.48] the data we do have databases. So databases are basically our first component of system design.
[  74.56–  79.84] What is the functionality of databases? Pretty simple. We need to store our data and whenever we
[  79.84–  84.96] want to retrieve some data we need to get the data from our databases only. They are represented by
[  84.96–  90.80] this cylindrical figure. Databases can be of multiple ways, it can be categorized into no
[  90.80–  97.28] SQL or SQL. Now there are various kinds of databases in both of these categories. In SQL
[  97.28– 102.08] also we have various databases from which we can select which database we are going to use.
[ 102.08– 107.68] And similarly in no SQL also we have various kinds of database from which we can pick
[ 107.68– 113.52] which database we need for our application right now. But the core remains seems that we are
[ 113.52– 119.12] saving our data in some or the other database. We will discuss about SQL and no SQL databases
[ 119.12– 123.04] in the coming videos that is why I am not going to deep into this at this moment.
[ 123.04– 128.56] Let us think about the scenario where you and every user on the planet knows the queries of
[ 128.56– 135.04] database, knows how the tables are structured if we are talking about SQL or how the documents or
[ 135.04– 140.24] nodes are connected if we are talking about no SQL. If we talk about both of these scenarios,
[ 140.24– 146.88] if user the end user already know the database query languages and know how to deal with different
[ 146.88– 152.00] kind of data in that case we might not need any application if you think about it. We will
[ 152.00– 157.60] simply go to our database or the database will be accessible throughout every application.
[ 157.60– 162.80] Suppose we are seeing the LinkedIn but on LinkedIn we will see an interface on which we will write our
[ 162.80– 170.08] query and the data will be fetched to us that will be an hectic task. But if users know about that
[ 170.08– 175.36] and if users start exploring that that will be easier right. In that case we don't need any
[ 175.36– 180.16] application layer in between us and in that case we don't need any client side application
[ 180.16– 186.24] also between us. We simply will see a database query it and get the results right. In that case
[ 186.24– 192.08] what will happen? Each query have to be managed through the users only and these queries when I
[ 192.08– 197.92] talk about large systems let's say we are talking about LinkedIn there can be multiple tables through
[ 197.92– 203.76] which our data is curating and coming to us. Every user can't do it right that's why we
[ 203.76– 208.48] have different layer in front of our database which is our application code. So in application
[ 208.48– 214.32] code what we do is we hide the complexity of dealing with databases different tables
[ 214.40– 221.60] different documents and we give the endpoints to our application or to the world so that they can
[ 221.60– 228.40] access the kind of information they are looking for. For that we create APIs or we can say we create
[ 228.40– 234.32] endpoints. There can be multiple endpoints based on different features based on different
[ 234.32– 239.76] operations. So through endpoints we communicate to our application which will again communicate
[ 239.76– 245.76] to our databases to get the data we are trying to get. There can be various operations like we can
[ 245.76– 251.84] insert some data, we can update some data, we can retrieve some data, we can delete some data
[ 251.84– 258.64] based on our request. So the thing becomes little easier to us now we don't have to deal with
[ 258.64– 263.84] all the database tables but now we have assigned endpoints through which we can do the work
[ 263.84– 269.12] which we want to do and endpoints are pretty simple. So in order to get some data we have
[ 269.12– 278.56] a get endpoint let's say HTTPS and here comes our telescoo. So this URL or this endpoint can be used
[ 278.56– 284.48] to fetch all the students which are there in our telescoo environment but then what we are doing
[ 284.48– 291.44] by introducing application code we are moving our logic and data separately. That means we need
[ 291.44– 297.04] some kind of connections between these two in which we can connect through IP addresses,
[ 297.04– 301.92] we can connect through some HTTP protocols or we can connect through some TCP protocol.
[ 301.92– 306.64] There are many ways of connecting the database from the application code and getting the data
[ 306.64– 312.32] which we want. So in order to show the APIs on in order to interact with the APIs we have to know
[ 312.32– 318.40] what is JSON and how we are going to send the data to our APIs and how we are going to fetch
[ 318.40– 325.28] the data from our API. In this level also if we know how to handle JSON if we know how to
[ 325.28– 330.88] handle various operations through which endpoint it will make our life little easier than accessing
[ 330.88– 337.84] the database is right. So in that case we don't need a front end if we know how to hit the endpoints
[ 337.84– 343.44] through which we will get the data but for our normal users for the users of any applications
[ 343.44– 350.16] this is also a tedious task. So in order to make this easier we have a different layer between our
[ 350.24– 355.36] system that is our client application. Client applications are nothing but the applications
[ 355.36– 359.60] through which we are interacting through the database through which we are getting those
[ 359.60– 365.92] databases. So our client applications be it a mobile application, be it any web application,
[ 365.92– 372.00] be it any ATM machine for that matter they are connected with the application code and
[ 372.00– 377.20] further the data has been consumed by us. So again in order to connect the application
[ 377.20– 382.96] layer and the client code we again need some kind of communication between them. We either can go to
[ 382.96– 390.72] the same HTTP or TCP or maybe IP. Now we have our application ready in our hand and we can use it.
[ 390.72– 397.60] So if I draw it like we used to draw it this is represented by our client either a desktop
[ 397.60– 403.68] or a mobile device. Now they are sending queries to our application code and our
[ 403.68– 410.16] application code is further getting the data from database. Now for our client to communicate
[ 410.16– 416.24] with our application code we need to put our application code on any server and now everything
[ 416.24– 423.76] about it our application code is already exposing the APIs to our client that means it can also
[ 423.76– 431.44] expose the APIs or any other application can also use our application codes through our APIs
[ 431.44– 437.44] and do the work which is needed. So it can be connected to any other server also which will
[ 437.44– 443.04] contain their application code and this will communicate with our data through our application
[ 443.04– 448.40] code. For every query which we are making we are going to our database and from that we are
[ 448.40– 453.44] getting the data which we are trying to get. So if we think about it most of the communications
[ 453.44– 458.64] will start from the client side and they will come to our application code through which we will
[ 458.64– 463.92] get the data from the database. This is pretty much the easy application or the applications
[ 463.92– 468.72] which we create on our college projects look like either a to-do application or a simple
[ 468.72– 473.36] chatting application will look like this. Now in the current scenario what we are doing with
[ 473.36– 479.36] this kind of architecture is every client is going to ask application code for some or the
[ 479.36– 484.00] other information and to fetch the data our application code needs to get the data from
[ 484.00– 490.96] the database only we don't have any other option. In order to make the files accessible to our server
[ 490.96– 497.44] faster because the databases calls are heavy which will take a lot of time let's say if a database
[ 497.44– 503.76] query is finding the columns from 12 tables it is going to take time right. Now in order to make
[ 503.76– 510.96] the frequently used data accessible faster we have a different layer which is called cache.
[ 511.04– 517.36] When we are going to put any data into our cache and when we are supposed to remove the data.
[ 517.36– 522.00] There are different strategies we are going to cover that also in the upcoming videos but for
[ 522.00– 527.84] now let's see this is our cache and all the frequently used data will be stored here so
[ 527.84– 533.28] that we don't have to call to our database and they can be easily accessible through our cache only
[ 533.28– 539.04] which will make our process slightly faster. So this is our fourth component of our system
[ 539.04– 545.76] which is cache. Now let's move forward let's say our application is big is having multiple servers
[ 545.76– 550.96] in that case we may have some client or this client either the mobile application or the
[ 550.96– 556.80] web view and we are getting the data from multiple servers let's say this is server one
[ 556.80– 562.80] or this is server two now when we have two servers or multiple servers our client have to decide
[ 562.80– 568.72] where to go from where do we fetch the information. Now in order to take this control we have a
[ 568.72– 573.76] load balancer in the middle which will take care of each and every request and which will take
[ 573.76– 579.28] care of each and every connections of the server so our load balancers are responsible for handling
[ 579.28– 585.60] two tasks first they will check whether the server is healthy or not and second one they will
[ 585.60– 591.04] divide the request for each servers equally this is what our fifth component looks like.
[ 591.04– 596.00] Now let's come to our next component which is messaging queue so in order to understand
[ 596.08– 601.84] message queue let's first understand that in order to process one operation there can be multiple
[ 601.84– 607.76] tasks into that operation right let's say we are ordering something so when we are ordering
[ 607.76– 613.36] we are going to do multiple tasks right we are first creating an inventory update next is we
[ 613.36– 617.92] are going to process the order also we are going to talk to the vendor who is going to take the
[ 617.92– 623.04] delivery so we are going to handle delivery and then we are also trying to send you the
[ 623.04– 627.92] information the notifications that your order is placed successfully don't worry about it so that
[ 627.92– 633.84] means we are going to handle the mail service or the SMS service also. Now in order to handle
[ 633.84– 639.44] multiple services like this we can't wait for every application to respond back there are two
[ 639.44– 644.00] kind of applications basically first is let's say this is an application and this is another
[ 644.00– 650.40] application let's say this is SMS application and this is our order application or microservice
[ 650.40– 656.40] for that matter now whenever an order is placed it is going to speak to the SMS service or SMS
[ 656.40– 661.44] application to send the message to the user that your order is placed successfully now there can
[ 661.44– 668.24] be two ways of handling this first way is whenever the SMS is sent they will notify the order
[ 668.24– 673.28] service or the order application back that we have sent your message done or there can be
[ 673.28– 678.96] different way of handling it that from our order service we simply say that okay this is our
[ 679.04– 684.80] order information please send the message to this number and we are done we will not wait for the
[ 684.80– 690.88] response we will move forward with our application and with different orders so the kind of requests
[ 690.88– 695.92] in which we are waiting for any information or any feedback from the other service are called
[ 695.92– 700.80] synchronous calls and the kind of service in which we will simply put down the service and we
[ 700.80– 705.20] are not waiting for any information we will move forward to do our tasks those are called
[ 705.28– 709.68] asynchronous services don't worry about this if you don't understand it now we are going to
[ 709.68– 715.36] dissect each and every component in details in the further coming videos so for asynchronous kind
[ 715.36– 720.72] of services what we can do we can simply push our notification or push our request to another
[ 720.72– 726.72] service and move forward so in those kinds of services we have a message queue or message
[ 726.72– 732.80] broker in middle what it will do we are having our order service here it will put multiple
[ 732.88– 740.00] requests or can put a request time to time into this message queue and then all the requests
[ 740.00– 744.88] which our order is processing through message queue they will not take care of it anymore
[ 744.88– 752.00] our message queues will take care of it they will connect with our sms service or sms applications
[ 752.00– 757.76] and send the request one by one and they will take care of these all operations so our message
[ 757.84– 764.16] queue is like a broker who will take the request from one application store inside it they will take
[ 764.16– 769.44] care of these applications they will take care of the retries or if any request is failing they
[ 769.44– 775.28] will take care of it maybe they will communicate to our order application in the end or in the
[ 775.28– 782.08] end of each day we will send some notifications some batch processes to our order application
[ 782.08– 788.80] in order to show that which requests are fulfilled and which are not fulfilled so in short our messages
[ 788.80– 795.20] queues are doing two work here they are storing each and every request which are coming from various
[ 795.20– 800.00] other services or various other applications for that matter they are storing it and they are
[ 800.00– 805.68] taking care of those requests they are sending those requests finally to sms application or
[ 805.68– 812.32] service and they are taking charge that okay my first service or my first request is being processed
[ 812.32– 817.84] nice now I will send the next request now I will send the next request and further on if it is
[ 817.84– 823.84] failed there are various mechanisms how messages queues work and how they bisect and dissect
[ 823.84– 829.44] each and every request and make sure that they will provide the latest status of each request
[ 829.44– 835.12] and in those kinds of environment where we have multiple microservices in those cases message queues
[ 835.12– 841.20] plays a vital role in between them and with that let us move to our final component which is monitoring
[ 841.20– 847.04] and logs in monitoring and logs what do we do as we know now we have different components in our
[ 847.04– 854.16] architecture we have a client system here we may have a mobile application again which is connecting
[ 854.16– 860.40] through an API to our load balancer which is again further connected to either server one or
[ 860.40– 867.76] server two our servers are the area in which we have our application code and then they may be
[ 867.76– 874.16] connected to single database or multiple databases and those databases can also communicate with each
[ 874.16– 879.04] other in order to maintain the data and also let's say our application is also using some
[ 879.04– 884.96] third party application for which we are using message queues our message queues are denoted by
[ 884.96– 891.76] this now this is our architecture we have so many components so it is very important for us to monitor
[ 891.76– 898.24] those components to monitor whether our load balancer is working finally or not to manage
[ 898.24– 903.76] whether our application code does have any error or not and if there is an error we need to know
[ 903.76– 909.52] how to solve it we need to know the complete stack trace of that particular error we need to know
[ 909.52– 915.04] how to reproduce those errors on our local system in order to fix them and also while working with
[ 915.04– 920.88] the applications we know that for every each and now we have multiple features which are being attached
[ 920.88– 926.40] to our applications so we also need to monitor while adding one more feature to our application
[ 926.40– 932.72] whether any other feature is impacted or not or it is failing or not so in order to do that
[ 932.72– 938.72] we have a lot of monitoring tools and also logs to check our system there is a complete testing
[ 938.72– 944.72] department in our team also who takes care of these things this is one of the vital role in our
[ 944.72– 948.16] application so these are most of the common components which are used in
