# Cache

Slug: `24-cache`
Range: 02:27:31 → 02:38:07

[   0.00–   2.92] This is all about the types of no SQL databases.
[   2.92–   4.92] After understanding about databases,
[   4.92–   8.32] one thing is very sure that each and every important information
[   8.32–  11.48] needs to be stored in databases and will be retrieved
[  11.48–  12.68] from there itself.
[  12.68–  15.68] That means if we have any user here who
[  15.68–  18.92] is trying to access, let's say, the lsql.com only
[  18.92–  21.84] from their mobile application, the request
[  21.84–  24.56] eventually go to our backend.
[  24.56–  27.60] And from backend, if we are showing an information,
[  27.60–  30.28] it will be retrieved from the database
[  30.28–  32.00] and will be shown to our user.
[  32.00–  34.92] Now the thing is, for every information,
[  34.92–  36.72] we need to hit our database.
[  36.72–  40.40] So even if we have a home page which
[  40.40–  44.28] have, let's say, three most popular courses aligned
[  44.28–  48.60] like this, this is our course 1, course 2, and course 3.
[  48.60–  51.96] Maybe the details of each course are visible.
[  51.96–  54.00] One, a thumbnail is visible.
[  54.00–  56.64] Then with that, the name is visible.
[  56.64–  59.72] Maybe the price is also visible.
[  59.72–  64.48] And with price, the discounted price is also visible.
[  64.48–  68.76] Also, let's say we are showing some of the important sections.
[  68.76–  72.52] So yeah, these are all the details of every course
[  72.52–  75.00] which is visible on our home page.
[  75.00–  78.44] Now, this maybe is coming from an ADNS,
[  78.44–  81.28] because that's where we are saving any static files.
[  81.28–  84.76] Remember, the name will be stored in a table.
[  84.76–  88.44] Let's say the table name is course or courses.
[  88.44–  92.04] For price, we may have the prices in the courses table itself,
[  92.04–  95.28] but according to area, according to the currency,
[  95.28–  97.28] the price keeps on changing.
[  97.28– 101.20] So we will create a separate tables for prices.
[ 101.20– 103.72] So the price is coming from price.
[ 103.72– 106.44] Then the discount price also based on the locality.
[ 106.44– 109.04] So these both details are coming from the same place.
[ 109.04– 110.32] Price is stable.
[ 110.32– 112.12] And then the important section.
[ 112.12– 114.68] Important section may have some criteria
[ 114.68– 117.24] or some course content which we need to show.
[ 117.24– 120.80] So this maybe it is coming from courses section only,
[ 120.80– 123.20] but courses section normally have the course,
[ 123.20– 124.84] main course detail.
[ 124.84– 127.68] And then accordingly, we can have different sections.
[ 127.68– 129.76] So this is maybe courses table
[ 129.76– 132.12] and we can create some other table
[ 132.12– 135.40] which will have all the information for courses.
[ 135.40– 137.60] We can name it as course info.
[ 137.60– 142.52] So here also the things are coming from course info table.
[ 142.52– 146.08] So that means in order to show these three courses,
[ 146.08– 150.16] we are hitting one, two, three and four resources,
[ 150.16– 152.40] three tables and one DNS.
[ 152.40– 154.84] And that means that for every user
[ 154.84– 157.80] who is trying to access our site, telesco.com,
[ 157.80– 160.48] it is going to hit all of these four resources
[ 160.48– 161.80] again and again.
[ 161.80– 165.12] So if the count increases to 10,000 maybe,
[ 166.00– 167.88] daily active users.
[ 167.88– 171.00] That means we are going to hit the database
[ 171.00– 175.28] and the DNS 10,000 times for each and every user.
[ 175.28– 178.68] Also don't forget that the courses are three.
[ 178.68– 182.04] Maybe in future we will increase the number to six.
[ 182.04– 185.96] So that means 10,000 requests multiplied by six.
[ 185.96– 188.80] That is 60,000 requests.
[ 188.80– 193.60] In short for every view, we are hitting six courses
[ 193.60– 197.40] and from those six courses we are hitting this four sections.
[ 197.40– 201.56] So for every user we are hitting 24 requests.
[ 201.56– 203.88] This is totally going to break our system
[ 203.88– 208.76] because 24 requests means it will add latency to our homepage.
[ 208.76– 211.40] And in these fast times where nobody wants to wait
[ 211.40– 215.72] for any resources, these latency are eventually
[ 215.72– 218.00] going to affect our business.
[ 218.00– 222.04] Also the more the latency, the poorer the performance.
[ 222.04– 224.08] So this is clearly not a good sign.
[ 224.08– 226.64] We can't keep hitting our databases again and again
[ 226.64– 229.88] in order to fetch the same information for each user.
[ 229.88– 231.68] We need some other mechanism.
[ 231.68– 235.44] So this is where cache comes into the picture.
[ 235.44– 238.40] Now let's understand what cache is.
[ 238.40– 242.20] Cache is nothing but a memory storage,
[ 242.20– 245.44] which is away from databases and it can either be
[ 245.44– 247.88] in our backend or into our front end
[ 247.88– 250.12] in order to load the resources faster.
[ 250.16– 251.20] Now how does it work?
[ 251.20– 252.88] Let's take the same example.
[ 252.88– 256.28] Our user is trying to access thelesko.com
[ 256.28– 259.68] and is hitting backend to get the information
[ 259.68– 262.00] and backend eventually is hitting database
[ 262.00– 263.36] to get the information.
[ 263.36– 266.84] Now once we understand that these six courses
[ 266.84– 269.64] are going to be static on our homepage, right?
[ 269.64– 272.28] So that means we don't want to fetch this information
[ 272.28– 274.56] again and again from our databases.
[ 274.56– 275.96] So what will we do?
[ 275.96– 280.20] We will eventually get that particular information
[ 280.20– 284.08] and put it onto our backend either
[ 284.08– 286.60] or we can also put the same information
[ 286.60– 288.84] on our front end storage as well.
[ 288.84– 291.28] So when the user again comes on thelesko.com
[ 291.28– 294.84] we don't have to hit the entire database again and again.
[ 294.84– 298.48] We have that information handy on our back end
[ 298.48– 300.80] or front end or in both the areas.
[ 300.80– 303.44] So whenever we hit our homepage again
[ 303.44– 305.76] we can get those information directly
[ 305.76– 309.68] through our cache which is stored either on our front end
[ 309.68– 311.32] or on our backend.
[ 311.32– 314.72] Here we are saying that our user is accessing mobile device.
[ 314.72– 318.48] Maybe it is accessing our site through any web application.
[ 318.48– 321.32] So there also we can handle cache.
[ 321.32– 323.88] These caches which are on client side
[ 323.88– 326.84] are normally referred as client side cache
[ 326.84– 329.76] and the data which we stored in backend systems
[ 329.76– 332.92] are referred as server side cache.
[ 332.92– 336.32] In databases also there is some mechanisms
[ 336.32– 339.84] where they can also store the information ahead of time
[ 339.84– 341.64] that is known as well
[ 341.64– 344.32] and we can get the most requested information
[ 344.32– 346.48] from this data only.
[ 346.48– 349.36] We don't need to hit our database tables.
[ 349.36– 351.92] Also we can have cache in dv as well
[ 351.92– 354.36] which is known as database cache.
[ 354.36– 355.92] Up to this point we have understand
[ 355.92– 359.08] why do we need cache from a very high level point.
[ 359.08– 361.08] Now let's understand how can we implement
[ 361.08– 362.96] the caches in the real system.
[ 362.96– 364.32] In order to understand them
[ 364.32– 367.56] first we have to make sure that we know some of the terms.
[ 367.56– 370.84] The first term which we need to know is cache hit.
[ 370.84– 372.44] Now what is cache hit?
[ 372.44– 375.84] Cache hit basically means let's say we have any request
[ 375.84– 379.60] which is coming from our front end to backend.
[ 379.60– 382.32] Let's say we have cache installed here
[ 382.32– 384.20] and here is our final dv.
[ 384.20– 387.04] Now whenever we are hitting the request
[ 387.04– 389.48] and we found the data in the cache
[ 389.48– 392.00] that is known as a cache hit scenario
[ 392.00– 394.32] where the data is present in the cache
[ 394.32– 396.52] and we don't need to hit our database.
[ 396.52– 399.04] But if the data which we are trying to get
[ 399.04– 402.24] is not in cache and we have to hit our database
[ 402.24– 404.44] that is known as cache miss.
[ 404.44– 406.16] So what is cache miss here?
[ 406.16– 409.32] Cache miss is again we are trying to access some data
[ 409.32– 410.88] from our backend
[ 410.88– 414.20] and we don't find the data in our cache.
[ 414.20– 417.12] Instead we have to get to our database
[ 417.12– 418.84] to fetch that particular data.
[ 418.84– 421.56] So from where we are getting the data in cache miss
[ 421.56– 423.52] we are getting it from database
[ 423.52– 425.44] and from where we are getting the data
[ 425.44– 426.80] in cache hit situation
[ 426.80– 429.16] we are getting it from the cache itself.
[ 429.16– 432.04] So whenever we hit a cache hit kind of situation
[ 432.04– 434.00] our responses will be faster.
[ 434.00– 435.80] And similarly in cache miss
[ 435.80– 437.92] our responses are going to be slower.
[ 437.92– 442.72] With this the next term which we need to know is TTL.
[ 442.72– 444.92] TTL basically means time to live.
[ 444.92– 447.16] Time to live basically specifies
[ 447.16– 450.44] for how long the data is going to be in the cache.
[ 450.44– 452.52] In other words we can also say
[ 452.52– 456.72] after how much time our data is going to expire from cache.
[ 456.72– 460.52] Up to now I hope we have understood what cache really is.
[ 460.52– 463.12] So how do we store data in cache?
[ 463.12– 467.32] We store the data in cache in normally a key value form.
[ 467.32– 470.56] And we get these data by using the keys obviously
[ 470.56– 474.80] and by value we also have TTL with them
[ 474.80– 477.48] in order to check whether the time is expired
[ 477.48– 480.00] for that particular key value pair or not.
[ 480.00– 481.40] If it is expired
[ 481.40– 484.68] this key value pair will be eliminated from our cache
[ 484.68– 487.76] so that it makes room for having more data.
[ 487.76– 489.60] So at this point we understand
[ 489.60– 492.32] that the cache works faster than our databases.
[ 492.32– 496.08] Then why don't we get all the data from our databases
[ 496.08– 497.48] and put it in cache
[ 497.48– 500.36] so that every request which we make will be faster.
[ 500.36– 502.12] If you understand software development
[ 502.12– 504.88] you understand that I'm asking a silly question
[ 504.88– 507.56] but if you are new just hear me out.
[ 507.56– 509.20] Now this is those kind of question
[ 509.20– 511.92] where the answer lies in the question itself.
[ 511.92– 514.28] We are saying that cache is faster.
[ 514.28– 516.64] Now let's understand why it is faster
[ 516.64– 520.48] because we are only collecting the information
[ 520.48– 522.64] which is frequently used.
[ 522.64– 526.24] Okay, so that's why the size of our cache
[ 526.24– 529.32] is way smaller than our DB
[ 529.32– 531.92] because DB have all the information
[ 531.92– 533.36] which our site needs.
[ 533.36– 536.76] So that means the size of cache is limited
[ 536.76– 540.04] and we have to keep refreshing the data in cache
[ 540.04– 542.08] so that it performs well.
[ 542.08– 543.44] Why do we need to refresh?
[ 543.44– 545.80] Let's say today we have some campaign
[ 545.80– 548.80] of maybe selling our most sellable course
[ 548.80– 551.76] maybe Java we are selling on the LISCO.
[ 551.76– 553.44] We are saying mastering Java.
[ 553.44– 554.68] So you can master Java.
[ 554.68– 557.16] This is our most prominent course today
[ 557.16– 559.40] but tomorrow we change our focus
[ 559.40– 561.44] from Java to maybe AI.
[ 561.44– 564.20] Let's say most students are not interested
[ 564.20– 566.08] to learn Java at that time
[ 566.08– 568.36] but are interested to learn AI.
[ 568.36– 570.68] At that time we have to replace the content
[ 570.68– 573.08] of Java to AI
[ 573.08– 576.44] so that we can get this information faster.
[ 576.44– 577.44] Why it is faster?
[ 577.44– 580.44] Because it is easy to find something
[ 580.44– 581.80] in a limited space
[ 581.80– 584.08] than in the entire database.
[ 584.08– 586.24] That is why cache is faster.
[ 586.24– 588.68] And the second point is if let's say somehow
[ 588.68– 592.20] we managed to create a large size of cache itself
[ 592.20– 595.44] and we managed to save our entire database into cache
[ 595.44– 597.60] in that case, every search query
[ 597.60– 599.40] or everything which we are trying to find
[ 599.40– 603.12] is going to take a longer time into our cache itself.
[ 603.12– 606.04] So it defeats the whole purpose of having a cache.
[ 606.04– 607.84] That is to reduce the latency
[ 607.84– 609.92] and to get the performance better.
[ 609.92– 611.96] So with this two points are very clear.
[ 611.96– 615.40] First is the size of our cache
[ 615.40– 618.96] needs to be way smaller than the size of our DB
[ 618.96– 621.92] so that we can get the responses very faster.
[ 621.92– 624.52] And now that we have size constraint
[ 624.52– 626.96] we need to keep updating the cache data
[ 626.96– 630.96] in order to get the values which are relevant to our users.
[ 630.96– 633.72] Now I think we are very sure what cache is
[ 633.72– 635.52] why the size is limited.
[ 635.52– 638.72] Why do we need to refresh the content again and again?
