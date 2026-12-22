# Designing - Alien Bank

Slug: `04-designing-alien-bank`
Range: 00:05:33 → 00:19:34

[   0.00–   4.68] But in order to start, let's not dig too much into the technical details in this video.
[   4.68–  10.76] Let's start from a very basic, let's say we have a requirement of creating our own application
[  10.76–  13.24] or our own bank.
[  13.24–  17.76] Let's say we have a bank named Alien Bank because we are in Telusco, why not?
[  17.76–  21.40] And in this bank, we are not dealing about each and every operation.
[  21.40–  26.96] Currently, we have a single operation, which is we have a cash counter and we have a person
[  26.96–  28.36] sitting on a cash counter.
[  28.36–  30.52] Let's name it as cashier.
[  30.52–  35.80] Okay, so here we are ready with our cashier who is on our cash counter and the requirement
[  35.80–  37.56] or the flow is pretty simple.
[  37.56–  40.40] For the flow, let's understand the concept of our bank.
[  40.40–  46.88] So we have multiple, let's say customers are here and each customer will come to our counter,
[  46.88–  51.80] either withdraw or deposit some amount, get the receipt from the cashier and then move
[  51.80–  52.80] forward.
[  52.80–  55.64] So let's write it down as customer flow cycle.
[  55.64–  59.84] So in our customer flow cycle, there are four steps basically, customer first will visit
[  59.84–  64.64] the counter, will come to the counter, then the customer will either withdraw or deposit
[  64.64–  69.40] some amount, take the receipt from the cashier and then the transaction is done, the purpose
[  69.40–  71.04] of our application is done.
[  71.04–  73.44] So these are the core functionality of our system.
[  73.44–  75.44] It is very basic, very easy.
[  75.44–  78.12] You might have seen this already in some of the banks.
[  78.12–  80.36] So we are building the same architecture right now.
[  80.36–  82.72] The architecture basically looks like this.
[  82.72–  87.72] Now in order to understand system design, what it really is and how we are going to improve
[  87.72–  91.28] the working of our alien bank, let's face some issues.
[  91.28–  95.60] We are going to face five issues and based on the issues and solutions, we are going
[  95.60–  98.32] to understand how system design looks like.
[  98.32– 102.24] So here comes our first issue, which is the process is really slow.
[ 102.24– 108.04] By slow, what we meant is, let's say our cashier takes 10 minutes per customer.
[ 108.04– 112.32] So that means we are serving only six customers in one hour span.
[ 112.32– 117.48] So this is a huge issue because if the number of customers will increase to a limit and also
[ 117.48– 122.32] we have rush hour, in those cases our system will break and we will be not able to serve
[ 122.32– 123.72] the customers rightly.
[ 123.72– 127.48] So in order to improve this, let's first focus on our cashier.
[ 127.48– 131.68] So let's understand our system from the cashier's point of view.
[ 131.68– 136.32] So basically our cashier is taking time to understand the requirement.
[ 136.32– 140.12] By requirement, I mean whether the customer needs to deposit the amount or customer
[ 140.12– 143.92] needs to withdraw the amount, they have to make this interaction which is time consuming,
[ 143.92– 144.92] right?
[ 144.92– 147.84] Now once the requirement is locked, whether the customer is trying to deposit the amount
[ 147.84– 152.20] or withdraw the amount, the cashier manually have to count the cash.
[ 152.20– 156.76] And then our cashier will prepare a receipt which will be again given to our customer.
[ 156.76– 160.12] So these are the time consuming tasks for our cashier.
[ 160.12– 162.36] How can we improve the cashier time?
[ 162.36– 167.24] So in order to improve the working of our cashier, we have three major issues.
[ 167.24– 170.80] First is they are not able to understand the requirement.
[ 170.80– 176.16] Next is they are counting the cash manually which is taking time and again they have to
[ 176.16– 177.66] prepare the receipt.
[ 177.66– 181.60] So these are the issues which our cashier is failing and we are trying to solve these
[ 181.60– 182.60] issues.
[ 182.60– 189.12] Maybe we can train our cashier in order to count the cash very rapidly, okay?
[ 189.12– 192.60] Also our cashier is also responsible for maintaining the receipt.
[ 192.60– 198.24] So we will improve the typing speed of our cashier in order to make the receipt very fast.
[ 198.24– 201.20] So the second thing is train to type fast.
[ 201.20– 206.40] So with this what we are doing, we are not adding any resources to our cashier, simply
[ 206.40– 209.92] we are making our cashier super fast, right?
[ 209.92– 213.88] We are improving the skills of our cashier which is required for them to maintain this
[ 213.88– 214.88] job.
[ 214.88– 218.96] And let's say through this training the cashier is really improved now.
[ 218.96– 225.80] He is or he or she is now taking let's say five minutes in order to fulfill one customer's
[ 225.80– 226.80] need.
[ 226.80– 228.20] So this is a huge improvement.
[ 228.20– 232.00] By this we are able to improve the process by 50%.
[ 232.00– 237.08] So let's say our second issue is that the customers which our cashier used to attend
[ 237.08– 241.40] are increasing very fast because this is our alien bank and it is working very
[ 241.40– 242.40] fastly, right?
[ 242.40– 243.72] Growing very fastly.
[ 243.72– 247.88] So now the issue two is our customers count is increasing.
[ 247.88– 249.12] This is our issue two.
[ 249.12– 254.44] In this case what we know so far, we know that our cashier we can't improve our cashier
[ 254.44– 257.44] performance because it is now at its peak.
[ 257.44– 261.28] So we have to basically handle some of the other components to our cashier in order to
[ 261.28– 263.44] make the work very fluently.
[ 263.44– 269.48] So maybe the desk on which our cashier is sitting will increase the size of desk.
[ 269.48– 273.36] So next thing which we can do is we will provide the cash counting machine to our cashier
[ 273.36– 277.80] so that the manual cash counting time will get reduced, right?
[ 277.80– 281.36] So we will provide cash counting machine, right?
[ 281.36– 285.76] So with this also the time will get reduced and our cashier will be able to attend more
[ 285.76– 286.84] customers.
[ 286.84– 292.68] One more thing we can do that is instead of coming to counter and getting the requirement
[ 292.68– 298.76] at the real time, we can give a form in advance to all customers so that they can
[ 298.76– 302.76] fill it and our interaction time will get reduced, right?
[ 302.76– 308.28] So our cashier will now don't have to communicate each and every request to our customers.
[ 308.28– 313.28] They can simply see the form and based on the form they will fill out the thing.
[ 313.28– 319.32] And now our cashier have cash counting device also so the process will be fast.
[ 319.32– 325.04] Let's say through these processes through enhancing our desk or cash counter, the timing got
[ 325.04– 330.40] reduced from 5 minutes per customer to 3 minutes per customer.
[ 330.44– 332.92] This is also a huge impactful thing.
[ 332.92– 337.72] So now our cash counter is capable of attending more customers in lesser time.
[ 337.72– 342.16] So that means even if the customer count is increasing, we will be able to process more
[ 342.16– 345.92] customers and enroll more customers into our alien bank.
[ 345.92– 348.60] So this issue is also kind of solved.
[ 348.60– 350.24] Now let's move to the third issue.
[ 350.24– 356.20] The issue 3 is our customers are still waiting to get their application resolved, right?
[ 356.20– 357.48] Currently what do we have?
[ 357.48– 361.76] We have our cashier who is upgraded to its maximum level.
[ 361.76– 364.56] So we can't upgrade the cashier more.
[ 364.56– 369.64] Also the desk on which it is sitting, the cash counter is also upgraded to its maximum limit
[ 369.64– 372.36] so we can't upgrade our cash counter more.
[ 372.36– 375.04] So these two things are pretty solid right now.
[ 375.04– 376.92] We can't improve it now.
[ 376.92– 382.52] Now the thing is, so if we have 10 customers in place that means our 10th customer will
[ 382.56– 387.72] have to wait for 27 minutes in order to process the 3 minute work.
[ 387.72– 390.84] So that is a huge drawback of our system right now.
[ 390.84– 392.32] And why that drawback is coming?
[ 392.32– 396.20] Because we have only single cash counter in our system.
[ 396.20– 401.28] So in order to make the process more feasible, now we have reached that point that we have
[ 401.28– 404.36] to add more cash counters into our system.
[ 404.36– 405.68] So let's add them.
[ 405.68– 408.80] So now we have our cash counter 1 and cash counter 2.
[ 408.80– 414.20] Now at this point we have added one more counter and things are pretty solid right now.
[ 414.20– 420.12] So our customers will eventually have two counters to go to and both of those counters
[ 420.12– 421.92] will be able to solve our issues.
[ 421.92– 422.88] It feels good right?
[ 422.88– 424.52] Now we have two counters to process.
[ 424.52– 427.56] So our customers will not have to wait for longer time.
[ 427.56– 430.96] They can either go to counter 1 or they can go to counter 2.
[ 430.96– 437.16] But let's say if first customer is going to counter 1 and the counter 1 is able to process
[ 437.16– 441.00] the information and they are maintaining their own data.
[ 441.00– 445.04] And similarly our second counter is also maintaining its own data.
[ 445.04– 447.28] And they are not synced.
[ 447.28– 449.28] So this creates two issue right.
[ 449.28– 454.68] First issue is if in our system the counter 2 doesn't know anything about the customer
[ 454.68– 459.32] that will create an issue because they have a valid account in our bank and they should
[ 459.32– 462.60] be able to proceed their information through it.
[ 462.60– 465.44] Now the second issue is this only.
[ 465.44– 471.72] That from the first account they can also withdraw the amount and they will not update the second
[ 471.72– 472.72] counter.
[ 472.72– 476.60] So that means they can again withdraw the amount from cash counter 2 also.
[ 476.60– 479.32] This will create an issue of data discrepancy.
[ 479.32– 481.64] That means our data is not synced.
[ 481.64– 486.72] So the fourth issue here is we need to have a centralized database or central data from
[ 486.72– 492.16] which the cash counter 1 and cash counter 2 will go and validate the data and go
[ 492.36– 493.96] and retrieve the data.
[ 493.96– 498.56] If the account is there for any customer and the amount is also there.
[ 498.56– 504.00] So the customer 1 will also insert the cash into the same account and if the counter 2
[ 504.00– 509.40] is getting withdraw request they will also get the amount out of the same account.
[ 509.40– 512.44] So in order to fix this we need to have a centralized data.
[ 512.44– 514.64] That means our counter will look like this.
[ 514.64– 516.96] This is our counter let's say 2.
[ 516.96– 518.48] This is our counter 1.
[ 518.48– 522.14] And they will eventually connect to a centralized database.
[ 522.14– 527.86] And as it was before our customers are standing in a queue waiting for their turn to come in
[ 527.86– 529.98] order to get the request.
[ 529.98– 535.62] Now after solving all these case also we have a new issue in hand which is let's say
[ 535.62– 537.86] the gate of our bank is here.
[ 537.86– 539.50] This is our alien bank.
[ 539.50– 545.50] So since the gate is here most of our customers are going to the cash counter 1 only where
[ 545.50– 551.26] cash counter 2 is sitting idle or maybe processing lesser request far lesser request than
[ 551.26– 552.70] the cash counter 1.
[ 552.70– 557.78] This will again end up adding the wait time to our customers and again we will be end up
[ 557.78– 560.50] handling lesser customers than our potential.
[ 560.50– 561.90] So let's write that down.
[ 561.90– 565.10] This is our issue 5 which is underutilized counter.
[ 565.10– 570.50] Now in order to solve this issue we need to have a middleman which will stand apart
[ 570.50– 571.94] from our counters.
[ 571.94– 578.14] Let's say this is our counter 2 again this is our counter 1 and here are our customers
[ 578.26– 581.54] and now our customers will not go to the counter directly.
[ 581.54– 583.74] They will first go to this middleman.
[ 583.74– 588.70] Then the middleman will check how much load each counter is handling.
[ 588.70– 594.62] Suppose there are 10 customers at counter 1 and only 5 customers at counter 2 then our
[ 594.62– 600.70] middleman can decide that next customer should go to the counter 2 and the count
[ 600.70– 606.74] will increase to 6 right and the next customer will again go to counter 2 and the next
[ 606.74– 609.86] customer is again going to counter 2 only.
[ 609.86– 615.86] When the limit reach let's say we have 11 customers here and 11 customers here and
[ 615.86– 620.86] if then a new customer arrive they will again ask the middleman where to go.
[ 620.86– 626.26] Let's say on some fine day our counter 1 is not working that means our middleman
[ 626.26– 631.78] will know about this and will eventually send all the customers to counter 2 until
[ 631.78– 634.06] the counter 1 is getting fixed.
[ 634.06– 639.26] So let's end this example here at this particular point and see what have we learned.
[ 639.26– 643.26] Through this story, through this single story and 5 issues I have tried to capture
[ 643.26– 645.66] multiple concepts of such a design.
[ 645.66– 651.26] So the first concept which we discussed is designing a system that is for sure.
[ 651.26– 656.58] Ultimately what design we do have here we have one cashier and the other cashier.
[ 656.58– 659.58] Each cashier is having their own counter.
[ 659.58– 662.86] So this is our counter 2 maybe this is a counter 1.
[ 662.86– 669.78] We have a number of customers waiting for us also we have a middleman now with that we also
[ 669.78– 672.86] have a common database.
[ 672.86– 676.34] So this database is nothing but centralized database.
[ 676.34– 681.70] The customers which are coming to our bank is nothing but requests and if they are
[ 681.70– 686.30] standing in a queue we can say they are creating a traffic.
[ 686.30– 688.54] These are the traffic which we are going to handle.
[ 688.54– 694.86] Now all the requests or all the traffic is coming through a load balancer the middleman.
[ 694.86– 697.34] So this is nothing but our load balancer.
[ 697.34– 702.30] So from the load balancers all the requests are coming to either of the cash counter.
[ 702.30– 707.62] So we can say that our cash counter is nothing but servers and the person sitting there
[ 707.62– 710.86] doing the work is nothing but our application code.
[ 710.86– 714.82] Now let's see the system again through the system design point of view.
[ 714.82– 718.14] So the first issue which we have was our processes low.
[ 718.14– 722.54] So in order to solve that we improved our code quality.
[ 722.54– 727.18] So first thing which we do in our systems also we improve our code quality.
[ 727.18– 732.82] So this is where our LLD will come and this is where our DSA will come.
[ 732.82– 737.54] Suppose a particular loop is taking certain time we can reduce that loop or we can change
[ 737.54– 742.54] that loop to some for each function or some other way in order to process that information
[ 742.54– 743.54] fast.
[ 743.54– 748.70] While solving the issue 2 we increase the size of our table we added some functionality we
[ 748.70– 753.42] added the cash counter that means we upgraded our server.
[ 753.42– 757.22] So in order to upgrade our server this term is called vertical scaling.
[ 757.22– 763.82] In vertical scaling we don't add multiple servers we basically update our current server only.
[ 763.82– 768.94] And again the current server updation have a vertical limit after that limit you can't
[ 768.94– 770.70] upgrade your system.
[ 770.70– 777.46] So then comes the issue 3rd which is our customers need to wait for the single server to respond.
[ 777.46– 779.66] So in this case we added more servers.
[ 779.66– 784.46] So in this scaling we added more server that is called horizontal scaling.
[ 784.46– 788.34] So after having multiple servers we need to maintain the data at the common point.
[ 788.34– 794.06] So that's why we added databases and in order to add a common database we basically can
[ 794.06– 798.90] move to distributed database architecture or can move to a centralized approach of
[ 798.90– 800.58] handling that database.
[ 800.62– 804.22] So this is nothing but centralized database.
[ 804.22– 808.94] So after having centralized database again the issue comes where we don't know how to
[ 808.94– 814.34] handle multiple requests that means our request are again going to one counter only
[ 814.34– 819.38] or one server only now that we know they are going to one server only and the other
[ 819.38– 821.46] server is underutilized.
[ 821.46– 827.46] So what we did we added a middleman our middleman is no one but our load balancer.
[ 827.46– 831.86] Our load balancer basically do two things they will check whether our servers are healthy
[ 831.86– 837.54] or not and based on that they will distribute the request equally into multiple servers.
[ 837.54– 841.98] So these are all the concepts which we discovered through this particular example.
