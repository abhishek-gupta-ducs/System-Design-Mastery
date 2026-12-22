# Monitoring and Observability

Slug: `39-monitoring-and-observability`
Range: 04:34:39 → 04:36:59

[   0.00–   3.28] the system perfectly or in a better manner.
[   3.28–   5.98] So this is all about faults and errors.
[   5.98–  11.32] Now let's understand about the last topic of system design, which is most important
[  11.32–  13.56] but many playlists keep this one.
[  13.56–  17.28] This is our monitoring and observability.
[  17.28–  22.48] We all know that in our product lifecycle, our product is once developed will be deployed
[  22.48–  26.08] to any of these servers and then will be maintained.
[  26.08–  31.12] Now creating a product is entirely different from maintaining that product.
[  31.12–  36.04] Here we don't have to maybe change a lot of code and add a lot of features but we have
[  36.04–  40.80] to keep monitoring whether our product is working fine or not.
[  40.80–  43.40] So we have to take care of these following things.
[  43.40–  45.88] Are there any errors in our system or not?
[  45.88–  49.00] Is every component basically is working fine or not?
[  49.00–  53.40] How is the health of each and every server, every component, every database?
[  53.40–  58.44] If there are coming edge cases or any errors in our system, are we recording them correctly?
[  58.44–  63.16] Do we have logs in place so that each and every customer request can be tracked
[  63.16–  66.08] and can be seen whether they are working fine or not?
[  66.08–  70.88] And if there is an error, can we like go to the RCA of that particular error
[  70.88–  74.56] so that our developer can debug and perform the required operation?
[  74.56–  79.52] And also if any other component is going down or basically down at this particular
[  79.52–  83.72] moment, do we have other systems in place who will take care of the system?
[  83.72–  89.56] And also do we have proper alert systems so that we can rectify or get these messages beforehand
[  89.56–  92.12] so that we can take care of the situation in a better way?
[  92.12–  97.04] So we need to take care of all of these things plus more in the maintenance phase or while
[  97.04–  98.72] maintaining our application.
[  98.72– 101.84] For example, let's talk about microservices.
[ 101.84– 105.16] So one microservice can do two operations, right?
[ 105.16– 110.60] Either it can handle a request and work on it or the other thing it can do is it can even
[ 110.60– 113.68] redirect the request to any other microservices.
[ 113.68– 116.32] So in this case, we have to monitor two things.
[ 116.32– 123.20] The first thing is how our APIs are performing and while handling a request or whenever a microservice
[ 123.20– 129.20] or a server is working on anything, we need to also check how it is affecting our machine
[ 129.20– 134.00] like how much memory it is consuming, what are the consequences of this particular
[ 134.00– 137.00] request if it gets overloaded or something.
[ 137.00– 141.36] So we have to take care of the machine as well as the APIs at the same time.
[ 141.36– 143.68] Now let's talk about both of them one by one.
[ 143.68– 145.08] So if we talk about API.
