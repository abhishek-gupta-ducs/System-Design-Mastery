# Message Queue

Slug: `36-message-queue`
Range: 04:03:40 → 04:17:29

[   0.00–   5.32] to choose between consistency and availability. So this is what cap theorem is. I hope you
[   5.32–   9.76] all understand it. Now let's understand one of the most important component of our system
[   9.76–  14.20] design which is message queue. Now before going into depth of message queue, let's
[  14.20–  18.92] first understand the type of request we deal with. We normally deal with two type of
[  18.92–  26.04] request or we can also say request or maybe processes. Some requests are sync. That
[  26.04–  30.72] means whenever the request is received, we have to immediately provide them some
[  30.72–  36.00] output or response for the system to keep working. On the other hand, we have a
[  36.00–  41.36] sync calls, request or processes in which we get the request but there is no
[  41.36–  46.80] hurry for our responses. Also it is also possible that we don't give any
[  46.80–  53.28] response at all. So that means our system only takes the request and
[  53.28–  58.40] basically fulfill the requirement in the backend processes. So in case of sync type
[  58.40–  63.76] of calls, request or processes, we can't do anything. Our system needs to be
[  63.76–  68.32] concentrated on these requests and have to provide the responses as soon as
[  68.32–  72.68] possible which we have discussed throughout this courses. Now comes the
[  72.68–  77.12] second part which are async request. So let's understand async process or
[  77.12–  82.60] request with some example. Let's say we are an ecommerce application. We have
[  82.60–  87.24] some store, maybe some product is there and finally someone purchase this
[  87.24–  91.36] particular product. So at the time of purchase, what are the operations we
[  91.36–  96.96] need to perform? First is we need to send some email to the user that order is
[  96.96– 101.96] confirmed and here are your details. We have to also update the inventory so
[ 101.96– 106.68] that if let's say only one product is left, that product should immediately be
[ 106.68– 110.68] out of stock so that there will be no confusion for any other record. Other
[ 110.72– 115.00] than this, we also have to inform our delivery partner right so that they will
[ 115.00– 119.80] start packaging and moving the order further. Now out of these three processes
[ 119.80– 125.00] or requests, which do you think is the most immediate action? So let's see
[ 125.00– 129.36] updating inventory is one of the crucial tasks which have to be performed
[ 129.36– 134.20] immediately. We can't wait for it, right? Otherwise it can create blunders. So this
[ 134.20– 140.00] is definitely a synchronous task. But other than that, we can use some third
[ 140.00– 144.60] party email service to process the email, right? We don't have to send the
[ 144.60– 149.40] emails immediately. Even if the email goes let's say one minute late, that is
[ 149.40– 154.40] also fine and our system will be keep working. Similarly for delivery, we can
[ 154.40– 158.60] say that delivery also is an async operation because we are not in an
[ 158.60– 163.44] hurry. Also our system doesn't need to take care of delivery as well. So we
[ 163.44– 167.60] will simply pass this information to any delivery service and our current
[ 167.60– 171.60] system can basically focus on some other tasks. So this is how a
[ 171.60– 177.08] distributed environment works. Basically we have multiple services who
[ 177.08– 181.84] communicate with each other in order to fulfill the requirement. So if the
[ 181.84– 185.80] services are different and we have to use let's say email with email, we can
[ 185.80– 192.12] also use SMS service or maybe WhatsApp service. We can use them and
[ 192.12– 197.56] these all are async kind of calls. We don't have to stop our system
[ 197.56– 201.32] in order to process this request. So I hope up to now we have
[ 201.32– 206.76] understood about async and sync kind of request and in async, why we can use
[ 206.76– 211.12] some other services and for sync we have to wait for the response in order
[ 211.12– 215.24] to show some immediate data like out of service product. Now let's talk
[ 215.24– 219.80] about some of the examples for sync. Every financial application can be an
[ 219.80– 224.68] example here. Wherever we are concerned about security, we can't rely
[ 224.68– 228.44] on async kind of operation. We have to basically provide the
[ 228.44– 232.28] communication immediately. The third area can be dependent.
[ 232.28– 236.92] Wherever there is a dependency on one or the other task to be
[ 236.92– 240.72] performed after a particular task in a synchronous manner, we have to
[ 240.72– 245.16] complete this task in a synchronous manner so that the dependent
[ 245.16– 250.00] processes can also work. For example, we can't process any emails for
[ 250.04– 254.04] order details before processing the order. Once the order is
[ 254.04– 258.20] processed and confirmed, then only we can put down the emails or
[ 258.20– 262.00] other notifications. So after this, let's talk about async
[ 262.00– 266.08] also. Async request basically works wherever we need to
[ 266.08– 270.60] simply fire our request and our system can then forget about
[ 270.60– 274.72] that. So this is the golden rule to understand what system is
[ 274.72– 279.16] async or what request is async versus sync. Whenever we get
[ 279.20– 282.52] the feeling or we get the components where we can simply
[ 282.52– 286.52] fire a request and then our system can forget about that, we can
[ 286.56– 290.20] easily move to async calls which will not only speed our
[ 290.20– 294.04] systems but also free our system in order to work on different
[ 294.04– 298.28] tasks. So some examples on free and forget can be broadcasting.
[ 298.48– 301.92] Broadcasting can be of anything like email broadcasting, even
[ 301.92– 304.92] the matches, the live matches which we see online on any
[ 304.92– 308.96] application, there also we can feel some latency. The latency
[ 308.96– 313.60] can be from 0 seconds to 7 or 8 or 10 seconds also based on the
[ 313.60– 316.08] network connections you have. So broadcasting we have
[ 316.08– 321.68] discussed email we can write here also we have seen SMS or
[ 321.68– 324.60] WhatsApp. Basically any communication can be held
[ 324.64– 329.60] asynchronously. Also the OTP applications. In all the OTP
[ 329.60– 333.00] application, there is a timer and that timer is mostly
[ 333.00– 337.00] more than 30 seconds. Why? Because in 30 seconds, our
[ 337.04– 341.16] system can handle this request in an async manner. So now we
[ 341.16– 344.00] have understood sync and async. Let's talk about message
[ 344.00– 346.84] queues. In order to understand message queue, let's take the
[ 346.84– 350.92] same example. So this is our e-commerce application and we
[ 350.92– 355.28] are using the service for emails. Now on our e-commerce
[ 355.28– 358.76] application, we are getting some order and based on that
[ 358.76– 363.00] order, we have to send emails. But in between, we will
[ 363.00– 366.76] implant message queue. In diagrams, message queue is denoted
[ 366.76– 371.24] like this because it is basically a queue and each of these
[ 371.24– 374.76] order request or email request can be held in the message
[ 374.76– 378.56] queue. And then through our message queues, it can go
[ 378.56– 382.28] directly to our email services. So what our application
[ 382.28– 386.20] needs to do? It will simply dump all the email request
[ 386.28– 388.96] to our message queue and from there the message queue
[ 388.96– 391.28] will take care of those requests. It is like a
[ 391.28– 395.24] buffer or we can say broker in between two apps or
[ 395.24– 399.36] services. Now whichever party or application is putting
[ 399.36– 404.28] the request into message queues are known as producers. And
[ 404.28– 407.72] whichever service is taking the request from message
[ 407.72– 411.80] queues are called consumers. With this producers can
[ 411.80– 415.48] also be called publishers and consumers can also be
[ 415.48– 419.04] called subscribers because publishers are publishing
[ 419.08– 422.64] the message to message queue and then subscribers are the
[ 422.64– 426.16] message who are subscribed to take those requests from
[ 426.16– 429.08] our message queue. So this is how a message queue
[ 429.08– 431.76] basically works. You may think now that why are we
[ 431.76– 434.28] using message queue? Can't we directly call the
[ 434.28– 437.12] consumer or the email service from our application?
[ 437.32– 440.88] Yes, we can call but that will keep our system busy.
[ 441.00– 443.36] We don't want to keep our system busy and we
[ 443.36– 446.04] also want that whatever request we are sending
[ 446.16– 449.72] should be taken care of. So this two things can
[ 449.72– 452.80] only be done by a message queue. Now if we talk
[ 452.80– 455.76] about qualities of message queue before writing
[ 455.76– 458.00] the qualities I just want to say that if you still
[ 458.00– 460.48] don't get what message queues are just bear with
[ 460.48– 462.76] me for some minutes and you will be absolutely
[ 463.04– 465.64] get why do we use message queues. So the first
[ 465.64– 469.20] quality here is that our message queues can
[ 469.20– 471.96] basically hold the request. With holding the
[ 471.96– 474.68] request our message queues will have to
[ 474.68– 477.04] communicate those requests to our servers.
[ 477.08– 480.20] So they can communicate to servers or we can
[ 480.20– 482.76] say services here. With this why do we use
[ 482.76– 485.80] message queue the reason is it can also be
[ 485.80– 488.64] used to handle the failed calls. And with
[ 488.64– 490.68] this one of the major reason of using
[ 490.68– 493.16] message queue is handles the load which we
[ 493.16– 495.08] are giving to the third party or the
[ 495.08– 497.88] service application here email service. At
[ 497.88– 499.64] this point let's talk about direct
[ 499.64– 502.72] communication again. If we again send the
[ 502.76– 504.32] request directly from our e-commerce
[ 504.32– 506.56] application to email services that means
[ 506.56– 509.20] every time a new order is placed this
[ 509.20– 511.72] call is going to be there. If our email
[ 511.72– 514.48] server is down or anything that call is
[ 514.48– 516.60] going to handle the failure case also
[ 516.60– 518.84] that will be the responsibility of our
[ 518.84– 521.36] e-commerce application. But now since we
[ 521.36– 523.16] are using message queue these both
[ 523.16– 525.20] queries and these both troubles will
[ 525.20– 527.24] be handled by our message queue itself.
[ 527.24– 529.24] So we don't have to care about the
[ 529.24– 531.32] failed request also. So now what
[ 531.32– 533.28] happens is there are various ways of
[ 533.28– 535.20] sending requests from message queue to
[ 535.20– 538.12] the server. Normally our message queues
[ 538.12– 540.80] follows FIFA. We all know about FIFA.
[ 540.80– 543.16] FIFA basically means first and first
[ 543.16– 546.12] out that means whatever request comes
[ 546.12– 549.32] first will be delivered first to our
[ 549.32– 551.68] consumer. And this is how the series
[ 551.68– 554.48] will follow. So in this case the first
[ 554.48– 556.32] request will be taken care and then
[ 556.32– 559.28] after that second after then third and
[ 559.28– 561.60] so forth. So this is what the first and
[ 561.60– 563.64] first out principle is and it is used
[ 563.64– 565.28] by our message queue in order to process
[ 565.28– 568.28] the request. So in FIFA we have two
[ 568.28– 571.36] approaches. First is strict order
[ 571.36– 573.28] approach which basically means let's say
[ 573.28– 575.84] this is our message queue again and
[ 575.84– 578.48] while processing the orders or request
[ 578.48– 580.64] let's say first process is processed
[ 580.64– 583.76] by our consumer. Done. After that we
[ 583.76– 585.44] will come to the second one. So the
[ 585.44– 588.04] second one is also processed. Then
[ 588.04– 590.20] while processing the third request it
[ 590.20– 592.36] breaks down. So maybe something is wrong
[ 592.36– 595.00] with the request or maybe our consumer
[ 595.00– 597.52] is down for some time because of any
[ 597.52– 600.56] reason our request was not processed.
[ 600.56– 603.32] So if we are following strict order
[ 603.32– 606.36] even if anything fails at this level
[ 606.36– 609.80] our queue will not proceed. Our consumer
[ 609.80– 612.56] even if it starts working again can't
[ 612.56– 615.56] process the fourth request. So this is
[ 615.56– 617.40] not recommended at all because of
[ 617.48– 619.88] obvious reasons because we want our
[ 619.88– 622.68] process to keep continue even if one
[ 622.68– 626.36] or other request fails. So the second
[ 626.36– 628.60] part solve this issue which is
[ 628.60– 631.08] unordered queue. So in unordered queue
[ 631.08– 633.96] what we will do we will again create
[ 633.96– 636.44] like this only structure of our message
[ 636.44– 638.76] queue. So every time our consumer or
[ 638.76– 642.84] subscriber takes back a request. So one
[ 642.84– 645.00] two and even if there is some issue
[ 645.00– 647.88] with the third request our system will
[ 647.88– 649.96] jump to the other request in order to
[ 649.96– 652.28] fulfill that. So our consumer will get
[ 652.28– 654.92] the request to or found the operations.
[ 654.92– 657.08] Our system will not break. What will
[ 657.08– 658.52] happen to the third request? Let's
[ 658.52– 660.20] talk about that in a bit.
[ 660.20– 662.20] So after unordered queue it is also
[ 662.20– 664.04] possible that the things which we are
[ 664.04– 667.88] getting in request in the message queues
[ 667.88– 670.84] maybe our first request, second request,
[ 670.84– 673.32] third request and fourth request.
[ 673.40– 676.20] Between all of them our fourth request
[ 676.20– 679.08] is like very important to us is of
[ 679.08– 681.56] high priority and maybe second request
[ 681.56– 684.04] is also of high priority but not first
[ 684.04– 686.04] and third. So in this case we can't
[ 686.04– 688.20] follow FIFO principle right? So our
[ 688.20– 690.04] consumer needs to get the second and
[ 690.04– 692.20] the fourth request first. This is
[ 692.20– 695.16] where we used priority queue. What we
[ 695.16– 698.20] will do we will attached a priority
[ 698.20– 701.96] like number or some ID to every call
[ 701.96– 704.20] and host priority is higher those
[ 704.20– 705.96] calls will be picked first by the
[ 705.96– 708.12] consumers. So in this structure if we
[ 708.12– 710.92] talk about if the priority of every
[ 710.92– 713.24] call is set let's say the priority of
[ 713.24– 715.64] first call is 10, the priority of
[ 715.64– 718.60] second call is maybe 3, the priority
[ 718.60– 720.84] of third call is 8 and priority of
[ 720.84– 724.20] fourth call is 1. So that means the
[ 724.20– 726.28] first call which are C is going to
[ 726.28– 729.40] cater is fourth one. After fourth it
[ 729.40– 731.56] will cater the second call. After
[ 731.56– 734.44] second it will cater the third call and
[ 734.44– 737.80] after third it can cater the first call.
[ 737.80– 739.72] Also these numbers are in ascending
[ 739.72– 742.68] order. I have created my system in that
[ 742.68– 744.52] way that one will be the most
[ 744.52– 747.32] important priority request but you can
[ 747.32– 749.56] reverse the order as well. So this is
[ 749.56– 751.80] how our priority queue is going to take
[ 751.80– 754.04] request. After understanding priority
[ 754.04– 756.52] queue there are two more concepts here.
[ 756.52– 759.80] So the one concept is pull request. So in
[ 759.88– 762.20] pull request or pull based request what
[ 762.20– 765.32] happens is whenever we have some data
[ 765.32– 768.76] in our queue let's again put 1, 2, 3 or
[ 768.76– 771.80] some random values. Now these requests
[ 771.80– 774.52] are in queue which means that the queue
[ 774.52– 776.92] message queue will take care of them
[ 776.92– 780.44] but the consumer here will decide when
[ 780.44– 782.92] to pick the request. Maybe our consumer
[ 782.92– 785.00] is working with some other task and
[ 785.00– 787.56] the moment it gets free it can pull
[ 787.56– 790.12] the request. So message queue will not
[ 790.12– 792.44] send the request to consumers. Our
[ 792.44– 794.92] consumer will pull the request
[ 794.92– 797.48] accordingly. Again the reverse of this
[ 797.48– 800.28] is push based request. In push based
[ 800.28– 802.92] request what happens is the opposite
[ 802.92– 805.64] of pull based request which means if
[ 805.64– 808.92] we have some request in our queue our
[ 808.92– 811.16] message queue is going to start the
[ 811.16– 813.56] communication with consumer and going
[ 813.56– 816.44] to push our request to the consumers.
[ 816.44– 818.36] So here the communication starts from
[ 818.36– 820.76] message queue and in the previous case
[ 820.76– 822.44] of pull based it will start with
[ 822.44– 825.64] consumer. Also I can change the
[ 825.64– 828.28] direction of our request. So because
[ 828.28– 830.52] it is pulling so request will come from
[ 830.52– 832.92] here. So I hope up to now the things
[ 832.92– 835.48] are clear.
