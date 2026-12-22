# Types of Applications

Slug: `06-types-of-applications`
Range: 00:35:22 → 00:37:03

[   0.00–   4.48] So these are most of the common components which are used in system design.
[   4.48–   8.68] Whenever we think about any application or designing any application, we suddenly jump
[   8.68–  11.36] to the tools which are used in that application.
[  11.36–  15.56] We start creating diagrams that this is our client, this is our database, this is how
[  15.56–  19.56] our data is going to flow, this is how we add cache maybe.
[  19.56–  22.60] So these are all things we start doing without noticing.
[  22.60–  27.88] A single thing that is how is our application going to work?
[  27.88–  29.60] What is this application?
[  29.60–  31.72] What are the limitations of this application?
[  31.72–  34.88] In system design, there is a smart way of doing that.
[  34.88–  40.84] First question you need to ask yourself before diving into the solutions is, what is this
[  40.84–  41.92] application?
[  41.92–  44.20] What is the type of this application?
[  44.20–  48.92] Is it a data intensive application or a compute intensive application?
[  48.92–  53.84] With this common differentiation, you will be able to save a lot of cost to your system
[  53.84–  59.80] design as well as you will be able to handle the task properly into your system.
[  59.80–  62.60] Let's say we have two applications.
[  62.60–  68.76] In both of these applications, there are the same number of users with that the network
[  68.76–  73.00] on which both of the applications are working are also pretty much same.
[  73.00–  76.92] Now let's put a scenario that our system or the application which we are working
[  76.92–  79.60] on is facing latency.
[  79.60–  81.60] Now what is latency?
[  81.60–  84.92] This means our system is taking time to respond.
[  84.92–  89.36] There are various ways of handling this issue of fixing the latency issue.
[  89.36–  93.60] We can add multiple databases, we can add different caching layers, we can update the
[  93.60–  98.28] caching mechanism or we can update the GPU or the CPU powers.
[  98.28– 102.56] Now on which factor we are going to do these changes defines how well we are
[ 102.56– 103.88] going to solve this issue.
