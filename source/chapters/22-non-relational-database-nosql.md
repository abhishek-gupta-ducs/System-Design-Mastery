# Non-Relational Database - NoSQL

Slug: `22-non-relational-database-nosql`
Range: 02:08:34 → 02:17:35

[   0.00–   8.24] that in relational DB we have entities, right? And we join multiple entities through relations.
[   8.24–  13.80] That means every entity will have a particular set of properties and then they will be joined
[  13.80–  17.76] and we will get the data accordingly. Let's understand the same thing with the example
[  17.76–  23.20] of posts and comments. So suppose we are building a block site and in block site we
[  23.20–  29.68] have some post and then we have some comments. The post table will have some ID, unique
[  29.72–  35.04] identifier, then some content associated with the post. Now content can be anything,
[  35.04–  42.40] right? It can be images, it can again be text or sometimes it can be video also. So
[  42.40–  48.08] these all are the category of post. Now we have different type of posts but we
[  48.08–  55.08] have to somehow pass those IDs and manage three tables for image, text and
[  55.08–  59.76] videos. We can manage them in the same table as well but that will increase our
[  59.76–  65.00] latency because different kind of formats are curated into a single table. That will
[  65.00–  69.76] increase the size, right? With content we can also have content type through which
[  69.76–  73.88] we will basically apply some filters if we want to. Now we talk about it, we
[  73.88–  80.72] already have four tables. One for images, one for videos, one for text and one for
[  80.76–  85.52] content. Now we will have comments as well. So in order to have comments we will
[  85.52–  90.28] have some comment ID and then we will have comment. Now comment can also be a
[  90.28–  95.28] sub comment of a parent comment. So that means we can have a parent kind of
[  95.28–  99.80] comment ID as well. Now in order to handle comments we have to handle users
[  99.80– 104.40] also. Now in order to handle user we need one more table. We will have ID
[ 104.40– 110.00] maybe name here. So our number again got increased to six. Now with this
[ 110.08– 116.08] PID we will also have user ID who is commenting on our post. So in order to
[ 116.08– 121.84] maintain a simple post and comment section we will have to have four to
[ 121.84– 126.52] five to six tables, right? And then we have to maintain the relationships as
[ 126.52– 131.16] well. So that means even for a small block site we will have to maintain so
[ 131.16– 136.28] much data and when the size of the blocks increase with that I mean this
[ 136.32– 140.96] will get hard to scale. Now why I am saying it is hard to scale? First
[ 140.96– 145.04] understand how can we scale any database? We have two options only, right?
[ 145.04– 150.20] First is by scaling them vertically and the second option is by scaling
[ 150.20– 155.08] them horizontally. In vertical scaling what do we do? We add the capacity to
[ 155.08– 160.00] a single server. So that means if we are using 4GB data we will add more
[ 160.00– 166.12] space into our server to have more data. We can only expand this kind
[ 166.12– 171.32] of vertical scaling to a extent. After that we will have to use
[ 171.56– 175.48] horizontal scaling. That means having different servers across different
[ 175.48– 180.40] places. So in this case we will have to maintain relationships between the
[ 180.40– 186.40] different entities in all of these databases and this will be a tedious
[ 186.40– 191.28] task. So in order to avoid this we can use NoSQL. So we can say the
[ 191.28– 198.08] first advantage of using NoSQL databases is it is easy to scale both vertically
[ 198.24– 203.24] and horizontally because we will have to maintain a single document and we can
[ 203.24– 207.28] replicate it on different servers or even split them into different
[ 207.28– 211.64] partitions and pass it to different servers. We will understand about that
[ 211.64– 217.56] also in a bit. Now what is the next issue? The next issue is if we are
[ 217.60– 222.64] maintaining a table. We can't change the table again and again. We have
[ 222.92– 229.44] some fixed columns. We have some fixed attributes or columns. We can't add or
[ 229.44– 234.40] remove different column types in order to maintain different kind of data. Now
[ 234.40– 238.40] let's say we are going to handle the block site but this time we are going
[ 238.40– 243.92] for NoSQL database. In this what we can do now we can create again an
[ 243.96– 249.20] Content entity and we can basically use any kind of content which we want. So
[ 249.20– 254.32] we will create the first object and maybe we will write something. Let's say user
[ 254.32– 259.60] ID is 1 then we will write the content. Here the content is an image. So let
[ 259.60– 266.00] me pass some URL. STTPS may be something something.jpg. Now when we are
[ 266.00– 270.52] adding next content let's we can add it directly into the same content
[ 270.56– 275.44] document. So what we will do? We will again use some user ID. Maybe this
[ 275.44– 280.76] time it is 2 and in form of content now we have some textual data and we
[ 280.76– 285.48] can have some text. Also if we want to use it in a more refined way if we
[ 285.48– 292.08] want to add some rows we can use that. We can use user ID as 3 then
[ 292.08– 297.68] maybe heading as anything let's say Java and then maybe we can have some
[ 297.72– 303.68] description. This is description and like this we can have as many fields as
[ 303.68– 308.72] we want. So that means in a single entity content we can have different
[ 308.72– 313.20] fields and also we can have different number of fields in the same
[ 313.20– 317.72] document and if we go about relational database we can't do that there.
[ 317.72– 321.40] Right? So in these kind of scenarios where the document structure is not
[ 321.40– 326.08] fixed this is basically called schema less. We need to go for NoSQL
[ 326.08– 330.32] options because in SQL we don't have this option. So that comes to our
[ 330.32– 335.92] second advantage of using NoSQL that is we can handle schema less
[ 335.92– 340.76] objects as well. So now let's discuss about third point. So in NoSQL up
[ 340.76– 345.88] to now we have seen it is easy to skir then it is schema less and
[ 345.88– 352.28] what makes NoSQL more feasible is when we don't have to handle a lot of
[ 352.32– 356.72] linking between different entities that is we don't have to maintain a lot
[ 356.72– 361.04] of relationships between different entities and also every entity in a
[ 361.04– 365.72] NoSQL database stands on its own. Think of this as a key value pair.
[ 365.72– 372.36] Let's say a course ID ID is the key here and in the course content
[ 372.36– 378.04] we can have anything we can have only name or we can have entire object
[ 378.04– 384.04] or in third place we can have entire course with lesson. Of course they are
[ 384.04– 388.80] going to be nested lessons in a course structure. Again with lessons in fourth
[ 388.80– 393.16] place we can have course which will contain some lessons as a nested object
[ 393.16– 397.48] and those lessons can also contain some comments. Now all these things are
[ 397.48– 402.20] possible in NoSQL which were not there in SQL. If we want to have similar
[ 402.20– 405.76] structure in SQL we have to maintain different entities and we have to
[ 405.80– 408.96] maintain different relationships between them. Here we don't have that
[ 408.96– 414.64] struggle so that makes our NoSQL work easy. So this is why we use NoSQL over
[ 414.64– 419.56] SQL and with time it is gaining popularity. For example in Netflix we use
[ 419.56– 424.28] Apache Cassandra in order to maintain user activities. In Amazon they use
[ 424.28– 429.44] DynamoDB in order to scale their application. In Facebook or Meta they use
[ 429.44– 433.64] Edge Base in order to maintain user messaging and large scale storage.
[ 433.68– 438.72] In Uber they use MongoDB in order to handle flexible and real time data and
[ 438.72– 444.72] with that Twitter or X use Reddish for caching and timeline purposes. So the
[ 444.72– 450.00] conclusion is that NoSQL is also being used in variety of systems nowadays.
[ 450.00– 455.60] Let's distinguish it for a bit now. So when we should go for SQL and when we
[ 455.60– 460.92] should go for NoSQL. Whenever we are handling payments we don't have so
[ 460.92– 465.56] much variety is there so payments can be easily managed through SQL. So with
[ 465.56– 470.52] payments we can also think about transactions or any other feature
[ 470.52– 474.52] which needs consistency where the data is not changing the schema is not
[ 474.52– 479.28] changing and also we need to handle those relationships perfectly in all
[ 479.28– 485.28] those areas where we need consistency we can easily pick SQL. Now when do we
[ 485.28– 490.44] pick NoSQL when we are talking about scaling and also we can talk about
[ 490.44– 495.72] speed because as in NoSQL we have a single document to search from whether in
[ 495.72– 499.24] SQL we have different entities or tables who are joined through one or more
[ 499.24– 504.08] relationships. So we have to traverse multiple tables in a SQL database and in
[ 504.08– 508.92] NoSQL we don't have to do that. So by that nature the speed of NoSQL
[ 508.92– 513.24] database is faster than the speed of SQL one and also one of the core
[ 513.24– 518.92] reasons to use NoSQL is unstructured data. So in other words whenever the
[ 519.00– 525.52] consistency is on more priority than availability we can easily pick SQL and
[ 525.52– 529.92] when availability and scalability is on more priority than strict
[ 529.92– 535.48] consistency we can choose NoSQL. With this I hope you all get why we use
[ 535.48– 541.60] NoSQL databases also with SQL and in what areas will we pick SQL over NoSQL
[ 541.60– 542.00] and why
