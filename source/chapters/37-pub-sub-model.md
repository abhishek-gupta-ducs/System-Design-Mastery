# Pub-Sub Model

Slug: `37-pub-sub-model`
Range: 04:17:29 → 04:27:32

[   0.00–   3.10] Now let's talk about PubSub models.
[   3.10–   7.92] So in PubSub kind of architecture, what normally happens is we have publishers here
[   7.92–  13.64] who are like sending the message to our message queue, we have message queue in between and
[  13.64–  16.84] here we can have multiple subscribers as well.
[  16.84–  20.68] So what we are going to do, these public shares are going to send some or the other
[  20.68–  25.40] message to our message queue, which will be taken care by our message queue by providing
[  25.40–  27.20] them to the subscribers.
[  27.20–  30.76] This is using push and this is using pull.
[  30.76–  33.84] So this is how the system works in PubSub model.
[  33.84–  37.32] PubSub is nothing but the understanding of our message queues only.
[  37.32–  41.80] So in this model, we include subscribers and publishers as well.
[  41.80–  46.44] Now as discussed in the previous example, our message queue needs to perform
[  46.44–  49.32] some operations in PubSub model as well.
[  49.32–  51.72] First thing is it will hold the request.
[  51.72–  56.60] It will send these requests one by one to the subscribers and also
[  56.60–  61.88] in case of any failed response, message queue needs to take care of that.
[  61.88–  66.56] With this, our message queue is also responsible in a way to take care of
[  66.56–  67.96] subscribers as well.
[  67.96–  73.48] By taking care, I mean our message queue needs to check, subscriber is working or not.
[  73.48–  77.40] If it is not working, our message queue will not send the request to that
[  77.40–  81.48] particular subscriber and it will redirect the request to maybe some other
[  81.48–  82.48] subscriber.
[  82.48–  84.12] This is how the things work.
[  84.16–  90.04] So our message queue basically maintains or the hold state of the request as well.
[  90.04–  92.28] Send the request to subscribers.
[  92.28–  97.96] Take care of the failed request by using DLQ, we will see that in a minute.
[  97.96– 100.60] And also take care of the subscribers health.
[ 100.60– 105.20] Also keep checking whether subscriber is still alive to work or not.
[ 105.20– 109.36] We can also say that with still alive or not, we can also say that our message
[ 109.36– 113.88] queue takes care of request and takes the response from subscribers as well.
[ 113.88– 118.84] So that means our message queue know which subscriber is working fine or fast
[ 118.84– 121.36] and which is not working that delicately.
[ 121.36– 125.60] So every time we get a priority queue or a priority task, it will be sent to the
[ 125.60– 127.88] subscriber who is working efficiently.
[ 127.88– 130.16] So this is what PubSub basically is.
[ 130.16– 133.48] Let's talk about some of the factors which can affect PubSub.
[ 133.48– 137.56] The first thing which you can talk about is message order.
[ 137.56– 139.00] Let's talk about message order.
[ 139.00– 144.24] So we are saying that all the calls which are going to message queue are async calls.
[ 144.24– 146.12] Then why do we need to maintain order?
[ 146.12– 150.48] Okay, first thing is that even if we want to maintain some order,
[ 150.48– 153.12] we know that we can use priority queue.
[ 153.12– 156.92] And this is the only way of maintaining any kind of order and message queue.
[ 156.92– 158.16] There is no other way.
[ 158.16– 160.48] Maybe it is handled by our application or
[ 160.48– 165.04] maybe we can add some additional information of order in the request itself.
[ 165.08– 169.92] This is how we can handle message orders other than that it is for async calls
[ 169.92– 171.76] where the order doesn't matter.
[ 171.76– 177.88] The second thing we can talk about is how our messages are going to be consumed.
[ 177.88– 180.44] So we know that publishers publish the message and
[ 180.44– 184.12] they will store in message queue and consumers are going to consume this.
[ 184.12– 185.88] But how they are going to consume this?
[ 185.88– 187.40] We are not maintaining any order.
[ 187.40– 191.56] That means these consumptions are random.
[ 191.56– 197.76] Maybe out of 100 requests, the consumer can pick up the 100 requests first.
[ 197.76– 202.16] Even if we are using priority queue, we can make the priority of 100 requests first.
[ 202.16– 207.36] So there is no particular order in which the requests are going to be fulfilled.
[ 207.36– 210.52] Consumers can pick any of the request anytime.
[ 210.52– 214.80] Also, message queue can send any of the request anytime based on the priority
[ 214.80– 217.00] either or it is completely random.
[ 217.00– 221.64] Let's talk about the third factor which is poison message.
[ 221.64– 229.24] So all the poison messages means all the messages that subscribers are not able to process.
[ 229.24– 233.96] Maybe because they are bad request or maybe invalid.
[ 233.96– 238.56] It is also possible that they are failing like after multiple attempts as well.
[ 238.56– 243.44] Also if we think about it, let's say a request failed at the consumer side.
[ 243.48– 246.84] And then if we send those requests again and again,
[ 246.84– 251.48] those are going to use or consume the consumers energy and will do nothing.
[ 251.48– 255.72] Those requests are basically our poison request who are taking time and
[ 255.72– 260.00] resource from our consumer as well as message queue but are not able to fulfill.
[ 260.00– 262.72] Now at this point, let's talk about DLQ.
[ 262.72– 264.24] So this is our message queue.
[ 264.24– 267.48] This is our publisher or producer we can say.
[ 267.48– 270.16] And here we have our consumer or subscriber.
[ 270.16– 274.96] Now let's say we have a request which is not being processed by our subscriber
[ 274.96– 276.92] due to any of the reasons.
[ 276.92– 279.92] So in this case our message queue can't stop.
[ 279.92– 281.68] It will send the next request.
[ 281.68– 288.00] But this first request will go to a different queue for retry or
[ 288.00– 291.16] to maintain that this request was failed.
[ 291.16– 296.44] This queue basically which is maintained by our message queue only is called DLQ.
[ 296.44– 301.24] DLQ stands for dead queue or dead later queue.
[ 301.24– 307.24] So our message queue maintains this DLQ in order to keep track of the failed request as well.
[ 307.24– 311.48] So that even if the publisher have put the async operations,
[ 311.48– 315.76] eventually they will have to know that these cases are failed.
[ 315.76– 320.48] So we will see the failed logs or failed request through any logs from
[ 320.48– 323.32] which we will see okay this request was failed.
[ 323.32– 327.76] Or other than that we can also send some or the other information to our publisher
[ 327.76– 332.28] in a async manner or in a report kind of manner where we will give the stats of
[ 332.28– 335.72] these many requests are passed, these many requests are failed.
[ 335.72– 338.16] And here are the reasons of the failed request.
[ 338.16– 342.64] So this DLQ is the mechanisms through which our message queue
[ 342.64– 345.52] will take care of the failed requests as well.
[ 345.52– 347.32] I hope you get it now.
[ 347.32– 351.44] Also poison, poison means any request which can't be processed,
[ 351.48– 355.48] which is using or consuming the resources but can't be processed.
[ 355.48– 358.72] So with this let's move to our fourth factor.
[ 358.72– 362.08] Fourth factor basically is doubly KC.
[ 362.08– 368.60] So if let's say our message queue have processed this request when it is already processed
[ 368.60– 375.60] by subscriber 1 then it should not travel to subscriber 2 by any other way.
[ 375.60– 380.04] Because the request is already processed it should not be processed again.
[ 380.04– 385.48] But if this request contains some important information which can't be done twice.
[ 385.48– 391.44] So in order to maintain doubly KC our message queue only takes care of this thing.
[ 391.44– 398.08] So with taking care of each request and dead request it is also due to of message queue that
[ 398.08– 403.28] whenever a process is done it should be deleted from our message queue.
[ 403.28– 408.36] So that we don't perform any operation on that particular request it should be deleted
[ 408.36– 412.24] and if configured our message queue keeps and track of this.
[ 412.24– 419.80] That there was some request which was obtained from P1 producer and was handled by our S1 subscriber.
[ 419.80– 425.24] So this is how our message queue will take care of the doubly KC of the request as well.
[ 425.24– 429.68] After discussing all these things let's talk about some of the use cases.
[ 429.68– 434.96] Like where we can use message queue easily and where we should avoid using message queue.
[ 435.00– 442.04] Let's say if we are working on any async kind of environment any async operations any async request
[ 442.04– 444.52] we can easily go for message queue.
[ 444.52– 446.12] There is no doubt about that.
[ 446.12– 452.00] Similarly if we talk about any decoupling activity which can be like taking care of user analytics
[ 452.00– 457.48] we want to see and capture maybe we want to capture where our user lands if our order is failing
[ 457.48– 460.36] why they are failing and all the log systems.
[ 460.36– 464.00] We can easily do this with our message queue as well.
[ 464.04– 466.12] There is no doubt about this.
[ 466.12– 469.72] The third area can be our load balancing acts.
[ 469.72– 475.52] So if we think about it our message queue does everything what a load balancer does right.
[ 475.52– 481.92] So our message queues can be used as load balancers as well where it will take care
[ 481.92– 486.36] of all the request it will keep them in a queue and it will provide those requests
[ 486.36– 488.80] to servers respectively.
[ 488.80– 493.64] Also we can use the message queue with this with the deferred system where we have
[ 493.68– 499.24] some operations but we can basically do them later like generating reports and everything.
[ 499.24– 504.56] After every day we can generate some reports or maybe there can be any schedule processes
[ 504.56– 505.56] for doing anything.
[ 505.56– 510.12] Let's say we are adding products into our catalogs like whole day and in the evening
[ 510.12– 511.52] we want them to be live.
[ 511.52– 514.48] So we will schedule a process in order to work with them.
[ 514.48– 518.68] So the message queues can be used with load balancer as well as they can be used by
[ 518.68– 520.48] our deferred system.
[ 520.48– 522.76] Now message queues are a costly service.
[ 522.76– 529.08] So if we don't have a lot of requests we should not use message queues right because it is a
[ 529.08– 535.00] costly service and why waste our cost when we can use them in a synchronous manner or
[ 535.00– 540.04] maybe if the request count is low we will directly call the subscriber from producers
[ 540.04– 544.88] like for emailing we will directly send the request for our email service.
[ 544.88– 548.96] With this if we are using any real time application we can't use message queues
[ 548.96– 549.80] basically.
[ 549.80– 550.28] Why?
[ 550.28– 553.88] Because we need the response to be in a synchronous manner.
[ 553.88– 560.96] We need the response to be immediate and if we are using message queues our request can take some time
[ 560.96– 565.36] to basically respond from any email service or any other services which we are using.
[ 565.36– 570.56] So in these cases we should avoid using message queues and also we should avoid using message
[ 570.56– 575.32] queues whenever we need some acknowledgement.
[ 575.32– 582.28] Because if we need some acknowledgement that means our server or our system is waiting for some response to get
[ 582.28– 584.48] but message queue normally doesn't do it.
[ 584.48– 591.92] In this example where we are sending some reports this will be also done by some or the other intervention of our code only
[ 591.92– 598.00] so that we can see the processes but if we want response from every request it can't be done by message queue.
[ 598.00– 603.24] So whenever we need acknowledgement we don't use message queues here and with this we have covered
