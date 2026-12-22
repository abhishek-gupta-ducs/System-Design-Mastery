# Non-Functional Requirement

Slug: `11-non-functional-requirement`
Range: 00:50:13 → 00:56:17

[   0.00–   4.80] All the features which you are going to have in your application are the functional requirements.
[   4.80–   9.52] Now let's move forward to the non-functional requirements. For non-functional requirements
[   9.52–  15.76] also let's start with the example of Amazon only. Let's say the first non-functional requirement is
[  15.76–  22.96] that on our Amazon site we have approximately 1 million users. So that means our system should
[  22.96–  29.84] be able to handle 1 million daily active users. Now in order to give our users a good experience
[  30.16–  35.20] we can say that the response time should be less. But in non-functional requirements we have to
[  35.20–  43.60] define how less. So let's say for Amazon application the response time should be less than 200 milliseconds
[  43.60–  50.08] for each request. Now our application is built and is running that means our application can't handle
[  50.08–  56.24] failure but that is not possible right. So we should define up to how much is our availability
[  57.04–  64.16] that means for how much time our system will be available that are defined under SLA's and SLO's
[  64.16–  70.32] so we have to define them that for one year our system downtime should be this much amount only
[  70.32–  77.12] and for 99.9% time our system should be up that is defined under availability.
[  77.12–  82.88] After availability we don't want our data to be flowing easily so we want to encrypt our data
[  82.88–  90.00] and let's say on any sale day let's say Black Friday sale or Diwali sale or Holy sale in those
[  90.00–  96.00] times our normal users can go up to 10x so our system should be able to handle that much traffic
[  96.00– 102.64] also. So let's write that down with this our system should be also able to handle the faults
[ 102.64– 107.36] because there are going to be faults in the system no application is perfect so far
[ 107.36– 114.00] every system have their own faults have their own downtime but we need to see how can we track them
[ 114.00– 120.24] and how can we fix them as fast as possible so that is we need to make our system fault tolerant.
[ 120.24– 126.08] So with this example of Amazon we get to know that our functional requirement are the features of
[ 126.08– 132.80] the system that we can say what our system is going to do and with non-functional requirements
[ 132.80– 139.68] we define how our system is going to perform so these are the specific non-functional requirements
[ 139.68– 145.52] for Amazon if we have to write it in a genetic way there are some generic terms which we can write.
[ 145.52– 151.36] So we can talk about scalability let's say our current configuration of server is reaching to
[ 151.36– 156.88] a point where it is not able to handle the kind of traffic it is getting so now in order to scale
[ 157.44– 164.00] will you scale it horizontally or vertically that will be taken care under non-functional requirements
[ 164.00– 169.20] apart from that as we have discussed availability of every system will be defined and the non-functional
[ 169.20– 174.80] as we have already discussed that means our system up time will be calculated here
[ 175.60– 183.20] which is defined under SLA's and SLO's so in these agreements it is already defined that let's
[ 183.20– 189.36] say we are using Amazon server in order to deploy our application then Amazon will give us some contract
[ 189.36– 195.44] that we will be down up to this time and apart from that you will not see any issues now in those
[ 195.44– 202.16] cases if we see any issues let's say for a day Amazon says that we will be down maybe for five
[ 202.16– 208.80] minutes maximum but then if Amazon fails to keep that promise or that agreement the companies which
[ 208.80– 216.00] are using the Amazon service can sue them because the Amazon services have given us the SLA's in writing
[ 216.00– 222.24] that the services will not be down after a certain point so availability plays a huge concern there
[ 222.24– 227.84] next we have reliability in reliability we can say that our system should be reliable that means
[ 228.40– 233.84] there should be no data loss in our system after reliability comes the performance under
[ 233.84– 239.52] performance we are going to define how our system is going to work how much latency can we feel in
[ 239.52– 247.68] the system what is our p95 what is our p90 what is our p99 these all things are defined under
[ 247.68– 252.80] performance so all the words which I have said in this particular video we are going to cover
[ 252.80– 257.12] each and every topic in details in the coming video so don't worry about this if you don't
[ 257.12– 263.04] get it now after performance we can jump to security in security we can have features like
[ 263.04– 269.84] authentication authorization and encryption with security we are also dealing with a lot of code
[ 269.84– 276.40] that means we can say our code should be in perfect modules so that each code or each junk of code
[ 276.40– 282.00] can use different apis or different modules in order to work in a efficient way after this we
[ 282.00– 287.84] have last but not the least requirement that is observability even if our code is pushed to
[ 287.84– 293.52] production there are a lot of use cases which are handled after that because we don't know the exact
[ 293.52– 299.76] behavior of users that how they are going to use it so we need to keep track of all the monitoring
[ 299.76– 304.96] tools all the tools which are going to track the user behavior on our application so that we can
[ 304.96– 310.56] improve our system and also we will be able to track if there are any bugs and solve them so
[ 310.56– 316.48] let me write monitoring and logging so this is all about functional and non-functional requirements
[ 316.48– 322.56] I hope you all get it but in order to completely get it we all go through a lot of applications on
[ 322.56– 327.20] a d2d basis right we may be scrolling through Instagram maybe watching YouTube maybe watching
[ 327.20– 332.72] Netflix or Amazon Prime or purchasing anything from Flipkart Amazon or any other application
[ 332.72– 338.40] e-commerce platform or we may be scrolling through our WhatsApp messages now I want you
[ 338.40– 344.16] while using our application just sit back for a few minutes and think about all the functional
[ 344.16– 349.04] features which you are working or all the functional requirements which you are using
[ 349.04– 354.08] and all the non-functional requirements which the app must have configured or thought of
[ 354.08– 359.12] while grading that applications also comment down the application on which you worked on
[ 359.12– 364.24] and write down three to four functional and non-functional requirements that will help you
[ 364.24– 368.24] and me also in order to understand that we are learning on a similar page
