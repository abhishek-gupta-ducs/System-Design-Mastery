# Data Intensive Application

Slug: `07-data-intensive-application`
Range: 00:37:03 → 00:43:03

[   0.00–   3.36] So now there are two types of applications as I discussed.
[   3.36–   7.92] One is data intensive application and one is compute intensive application.
[   7.92–   9.84] Let's understand them one by one.
[   9.84–  14.72] The basic difference on which data intensive application is different from a compute intensive
[  14.72–  20.16] application is that in data intensive application our core focus is on data.
[  20.16–  23.36] Now for this data we need to have multiple operations right.
[  23.36–  27.60] We need to store the data plus we need to gather the data.
[  27.60–  29.92] We need to move the data into time.
[  29.92–  33.76] That means we need to keep updating the data because new data is entering
[  33.76–  38.48] and also while new data is entering we can also write we need to add a lot of data.
[  38.48–  44.40] We can take example of any application which can be Instagram because on Instagram we see a lot of
[  44.40–  49.92] content and we post a lot of content so that is a data intensive application where the primary
[  49.92–  55.52] focus is on gathering the data is on showing the data is on the data you are posting but
[  55.52–  58.64] the focus is not on how the data will be calculated.
[  58.64–  63.44] The calculation part is pretty solid we just need to move the data from our databases to the
[  63.44–  65.76] client applications and we are sorted.
[  65.76–  71.12] So in these kind of systems the data mainly resides in the database so
[  71.68–  74.88] first issue can be the database response is low.
[  74.88–  80.08] Another is since we are using network calls here and there that means our network calls
[  80.08–  82.72] are also bulky or we need to optimize them.
[  82.72–  86.96] The third can be our server itself that our server configuration is pretty low that's why
[  86.96–  89.36] we are not able to get the data faster.
[  89.36–  95.60] So all in all in data intensive applications we are not blaming the client to upgrade their CPU.
[  95.60– 101.52] We are blaming our circle our database calls our network calls our server configuration
[ 101.52– 103.52] in order to gather the data fast.
[ 103.52– 108.00] Most of the applications in which you work on are data intensive application.
[ 108.00– 111.20] That's why we use terms like cache enhancement,
[ 111.20– 115.04] shredding and through all of those things we will be able to solve this issue.
[ 115.04– 117.92] Now let me also write some common examples of this.
[ 117.92– 122.56] So the common examples here are Instagram feed where we see a lot of data as we discussed
[ 122.56– 127.20] earlier in WhatsApp messages also there is a high amount of data because we are not
[ 127.20– 131.36] only taking care of one chat we are taking care of entire chat.
[ 131.36– 134.96] The count of chats or the count of messages WhatsApp deal with
[ 134.96– 138.48] is around 2 to 10 million messages per day.
[ 138.48– 142.64] So this is also a heavy data intensive application.
[ 142.64– 147.84] Now there are bank transactions, analytic dashboard and log process system as well.
[ 147.84– 152.96] In all these applications the primary goal is to serve the data from database
[ 152.96– 154.80] to our client system faster.
[ 154.80– 159.12] There is not much calculation required for them to show on the client machine.
[ 159.12– 164.40] Now based on the data intensive application what are the worries of a data intensive
[ 164.40– 168.56] application? The first worry is how fast can we read the data?
[ 168.56– 172.96] The second point is how safely are we going to store the data?
[ 172.96– 177.12] The third point as we all know a lot of users are using our application
[ 177.12– 181.12] so how many users can use the same data simultaneously?
[ 181.12– 185.92] The next and one of the most important worry of these kind of application is
[ 185.92– 190.72] what if any server dies? What if any server breaks? What if any network
[ 190.72– 194.88] call breaks? What if any database machine breaks down?
[ 194.88– 198.16] So in those cases how we are going to handle the data?
[ 198.16– 202.48] So these are the most common worries of the data intensive applications
[ 202.48– 206.56] and now in order to solve them we don't go to our client system.
[ 206.56– 210.40] We talk about the components on which these processes
[ 210.40– 214.40] lies and those are our databases, caching,
[ 214.40– 219.76] replication, maybe data sharding or it can be solved through data consistency.
[ 219.76– 223.44] So these are all the components or the terms we use
[ 223.44– 226.40] in order to improve our data intensive application.
[ 226.40– 229.44] Don't worry about these terms if you don't know them yet.
[ 229.44– 233.20] We are going to cover each and every component in details in the coming videos.
[ 233.20– 237.04] So I hope data intensive applications are pretty clear up to now but
[ 237.04– 240.64] for the sake of example we are also going to take one more example.
[ 240.64– 245.12] Now think about Instagram feed. We are not solving Instagram feed
[ 245.12– 249.36] issue through any mathematical equations. We just have to gather a lot of
[ 249.36– 253.68] data and show you that data. So what we don't do here? We don't do
[ 253.68– 258.48] any complex maths. What we do then? We normally fetch the posts.
[ 258.48– 262.64] After fetching the posts we sort them through time or relevance.
[ 262.64– 268.80] We show a lot of images or videos and according to those content we normally
[ 268.80– 272.96] do some operations maybe like or commenting or sharing.
[ 272.96– 276.80] So I'm writing that. So this is all the operations
[ 276.80– 281.68] loosely we have on the Instagram feed. Now what is the common challenge which
[ 281.68– 286.88] Instagram is facing daily? That is we have a lot of content. We have
[ 286.88– 291.04] millions of users and million of content which we have to handle.
[ 291.04– 294.48] So let me write that down. In other words we can also say that
[ 294.48– 298.24] million of users are reading and writing at the same time.
[ 298.24– 301.76] So with this challenge Instagram still needs to scale right?
[ 301.76– 304.96] How does Instagram scale? If we think about this
[ 304.96– 308.96] Instagram adds multiple databases in order to store the data.
[ 308.96– 312.64] And also Instagram uses aggressive caching in order to
[ 312.64– 317.44] store or get the data fast. Now we also know that Instagram heavily depends
[ 317.44– 322.48] on the images and the video content form. So in order to handle them we can't
[ 322.48– 326.72] simply store those kind of data into our databases directly for that in order
[ 326.72– 330.72] to fetch them faster we need to have certain CDN in place.
[ 330.72– 334.88] And in databases we will only store the location of that particular file
[ 334.88– 339.20] which we are going to fetch through the CDN. Now think about this in order to fix
[ 339.20– 344.32] the latency issue on Instagram or in order to help Instagram scale
[ 344.32– 348.08] we hardly touch the CPU or we hardly touched any GPU.
[ 348.08– 352.08] We only touch the data or the components which are associated with
[ 352.08– 355.92] them because the issue here is not the CPU
[ 355.92– 359.60] but the data movements between the components. Now this is all about
