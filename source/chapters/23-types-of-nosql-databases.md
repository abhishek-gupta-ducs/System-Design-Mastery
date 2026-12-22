# Types of NoSQL Databases

Slug: `23-types-of-nosql-databases`
Range: 02:17:35 → 02:27:31

[   0.00–   4.48] And in what areas will we pick SQL over NoSQL and vice versa?
[   4.48–   9.02] Now that we have understood what NoSQL database is and why do we use that?
[   9.02–  13.12] Let's see some examples and application areas of NoSQL database.
[  13.12–  18.92] Now the thing is, in SQL, we have only considered all the databases which will
[  18.92–  22.64] have tables, similar relationships, and in NoSQL,
[  22.64–  25.32] there can be various ways in which we can store data.
[  25.32–  28.56] Because it is like saying Java and NoJava.
[  28.56–  33.76] In Java, we have Java and in NoJava, we can have many applications, right?
[  33.76–  39.48] So like that, let's start by our first example, which is key value pair.
[  39.48–  43.68] Now, if you are a developer or developing front end, back end or anything,
[  43.68–  45.72] you must have used cache.
[  45.72–  49.80] We use the format of key and value whenever we are trying to insert some value in
[  49.80–  53.12] cache or maybe cookies or in data storage.
[  53.12–  54.64] We use this kind of data.
[  54.64–  60.48] So if we talk about key, the only feature which a key should have is that a key
[  60.48–  61.64] should be unique.
[  61.64–  64.84] And for value, we can use any kind of value.
[  64.84–  71.12] We can use basically JSON or a string or maybe a number.
[  71.12–  74.64] Maybe if you want to add blob, we can use that.
[  74.64–  80.16] We can also store it as byte array or any array for that matter.
[  80.16–  83.04] We can also obviously have objects as well.
[  83.04–  85.76] And we can also have the combinations of them.
[  85.76–  91.56] Like a list of object can be stored in an array or an object can also have nested objects.
[  91.56–  96.72] And with that, obviously it will be having some strings, numbers, blob, byte array or
[  96.72–  98.04] any of that values.
[  98.04– 103.16] Now, the two important points here are we don't have to follow any structure
[ 103.16– 107.68] because the NoSQL database follows schema-less structure.
[ 107.68– 111.84] So we don't have to follow any structure.
[ 111.84– 115.20] And with that, we also don't have to maintain any relationships.
[ 115.20– 120.04] Suppose if you want to add post and comments, we can simply use any key.
[ 120.04– 123.48] Let's say post is the key here, post1 maybe.
[ 123.48– 129.88] And in order to have that object, we can have any id, post id or any content.
[ 129.88– 133.40] So these all things are key basically of this object.
[ 133.40– 135.16] Post id can be a number.
[ 135.16– 136.96] Post content can be anything.
[ 136.96– 143.44] And with that, we can have comments and we can have array of objects in comments.
[ 143.44– 146.48] We can have multiple comments field also.
[ 146.48– 151.80] Let's say it can have a comment id and the actual content of the comment.
[ 151.80– 157.48] Like this, it can have multiple objects and this all can be done without any relationships.
[ 157.48– 161.76] So this is a good example of key value pair which we normally use in our cache, a cookies
[ 161.76– 165.28] or any other places where we don't need to maintain any structure.
[ 165.28– 168.36] Now let's move to the second one, column Db.
[ 168.36– 172.36] So the thing is whenever we are having any table, let's say we have student table which
[ 172.36– 178.20] have typical id, a unique identifier, the name and then the marks.
[ 178.20– 180.48] Maybe total marks of all the students.
[ 180.48– 186.04] So id is one, name is Aksha and marks is maybe 90.
[ 186.04– 188.52] With that, let's have one more record.
[ 188.52– 193.80] The id is two, name is Gaurav and the marks maybe is 95.
[ 193.80– 199.24] Now what we have to do is we have to get the average marks of class.
[ 199.24– 204.20] So the students is basically maintaining a class, we are assuming that and all the marks,
[ 204.20– 207.60] if we sum them, we will get the total marks and if we divide them with the total number
[ 207.60– 210.12] of students, we will get the aggregated marks.
[ 210.12– 215.00] Now in order to do that, if we do it in a SQL manner, the SQL manner basically
[ 215.00– 217.68] reads the data from left to right.
[ 217.68– 223.76] So even if we don't require any name in our data, we have to still read our
[ 223.80– 226.84] table from left to right for each and every row.
[ 226.84– 228.12] This is a heavy task, right?
[ 228.12– 229.92] Because we don't need those values.
[ 229.92– 231.88] Here we have only three columns.
[ 231.88– 233.84] What if we have 17 columns?
[ 233.84– 238.56] Then also we have to read all the rows from left to right and which is not mandatory.
[ 238.56– 241.96] So in order to fix this issue, we have columnar dv.
[ 241.96– 247.92] What columnar dv does is it gives us the flexibility to read the data column-wise.
[ 247.92– 253.08] So instead of reading it row-wise, now we can read the data column-wise.
[ 253.08– 259.16] That means if we want to deal with only marks, we can read only marks data column-wise.
[ 259.16– 261.56] And then we can aggregate all the marks.
[ 261.56– 266.76] And if we want some other column, those can be also read by column-wise.
[ 266.76– 270.48] And how we can link them, we can link them with the common IDs.
[ 270.48– 274.40] So the common IDs will be there whenever we are reading column-wise.
[ 274.40– 280.12] And then it will be easier and faster through our unique identifier that is ID here,
[ 280.16– 284.08] where we are reading the data but column-wise instead of row-wise.
[ 284.08– 290.84] The common examples of columnar dv are Google BigQuery, Amazon Redshift and Slow Flicks.
[ 290.84– 295.32] So all in all, if we have to read a lot of data, we can go for columnar dv.
[ 295.32– 297.84] So it is good for analysis.
[ 297.84– 301.12] And imagine writing the data into columnar dv.
[ 301.12– 305.68] That is going to take again a lot of time because we have to write also column-wise.
[ 305.68– 310.00] So that means we have to first maintain an ID and then the name will be written
[ 310.04– 314.32] and then the marks will be written and then the other values if we have them.
[ 314.32– 315.60] Those will be also written.
[ 315.60– 319.64] So in order to read the value, it is useful.
[ 319.64– 324.72] And when it comes to write, it is going to take more time than a SQL database.
[ 324.72– 328.40] The third kind of no-SQL database is GraphDPE.
[ 328.40– 334.32] Imagine we have all seen those movies where detectives basically pinpoint many photos
[ 334.32– 337.20] and join them with some thread or something, right?
[ 337.24– 343.24] So like this only, we have GraphDPE where we have different nodes
[ 343.24– 346.60] and they are joined by the threads which are called edge.
[ 346.60– 351.52] So every edge basically represents a common relationship between two nodes.
[ 351.52– 357.80] Two nodes are basically the entities and edge signifies the relationship between them.
[ 357.80– 365.16] Now what is different in GraphDPE is both nodes and edges can have properties.
[ 365.20– 369.56] Suppose we are creating any node which is student maybe
[ 369.56– 372.20] and which contain all the student information.
[ 372.20– 375.08] Now we have another node for course maybe
[ 375.08– 377.44] and we can name the relationship anything.
[ 377.44– 379.04] Maybe it is enrolled.
[ 379.04– 381.84] Now the enrolled can also have properties in it.
[ 381.84– 385.80] It can contain ear, it can contain marks,
[ 385.80– 389.36] it can contain ear of passing maybe and all of these things.
[ 389.36– 392.28] The edge or the relationship can also have.
[ 392.28– 394.64] So this is what makes our system unique.
[ 394.64– 400.12] GraphDPEs are often used by data scientists to find patterns between different scenarios.
[ 400.12– 404.84] It works basically in the same level which we see in any detective movie as well.
[ 404.84– 412.68] So if we want to work with GraphDPE, we can learn Gremlin or we can go for SparkQL.
[ 412.68– 416.36] Also we can use Cypher in order to work with GraphDPE.
[ 416.36– 421.20] As I said it is used in huge companies whenever we are dealing with a huge amount of data
[ 421.24– 426.92] in order to face some patterns or basically analyze the customer behavior on our site.
[ 426.92– 431.52] So as we can see the two entities are going to have some properties
[ 431.52– 435.92] and also the relationship between them will also have some properties.
[ 435.92– 439.12] Also two entities can have different relationships
[ 439.12– 442.60] and also it can be linked via different entities as well.
[ 442.60– 446.12] So student basically studies in this college.
[ 446.12– 450.12] We can write all the parameters of the studies as also
[ 450.24– 453.40] and college provides the course.
[ 453.40– 457.44] So in this provide relationship also we can have multiple properties.
[ 457.44– 460.92] So which makes our GraphDB complex.
[ 460.92– 464.80] And also since we are dealing with multiple entities with properties
[ 464.80– 467.84] and also multiple relationship with different properties,
[ 467.84– 470.20] it is going to be a bit slow.
[ 470.20– 474.64] With this let's move to our final and the most famous NoSQL database
[ 474.64– 477.64] which is DocumentDB.
[ 477.68– 481.32] So in DocumentDB we will have some document
[ 481.32– 484.40] and in that document we can write JSON
[ 484.40– 486.52] and can store data with any length.
[ 486.52– 488.16] We don't have to follow any structure.
[ 488.16– 490.32] We don't have to follow any schema.
[ 490.32– 492.16] So that is flexible in nature.
[ 492.16– 494.08] Also it is schemaless.
[ 494.08– 498.12] So similarly DocumentDB also don't have to follow any relationship.
[ 498.12– 499.84] At this point if we think about this,
[ 499.84– 503.52] the GraphQL is kind of an exception or the borderline there
[ 503.52– 506.60] because we do have relationships between them
[ 506.64– 510.48] and with relationships we also have properties of those relationships
[ 510.48– 514.52] which makes it entirely unique and different from NoSQL and SQL both.
[ 514.52– 518.08] But on a large level it comes under the category of NoSQL only.
[ 518.08– 521.80] The common examples of DocumentDB is CouchDB
[ 521.80– 523.80] and also MongoDB is widely used.
[ 523.80– 527.92] So that is also an example of our DocumentDB only.
[ 527.92– 531.48] Our DocumentDB is highly used in logging the systems
[ 531.48– 534.04] because we need flexible log structures.
[ 534.04– 536.04] So it is highly used in logging.
[ 536.08– 539.96] Logging the error may be logging the want messages, logging any kind of stuff.
[ 539.96– 543.28] Also it can be used to handle profile section
[ 543.28– 548.08] because the profile section can also contain different values for different users.
[ 548.08– 551.00] Suppose some have given all the values, some have given less value
[ 551.00– 553.64] so that can be easily maintained through profile.
[ 553.64– 559.00] And with that if we talk about content like content on any application
[ 559.00– 562.24] let's say Instagram, we have different kind of content.
[ 562.24– 566.88] We can have image, we can have video or we can have some text.
[ 566.88– 568.88] If we talk about Facebook here.
[ 568.88– 572.68] Now these different kind of posts or content
[ 572.68– 575.16] don't have to go to different tables.
[ 575.16– 578.80] In DocumentDB we can basically create a single document
[ 578.80– 582.64] and curate all of these content into the same document.
[ 582.64– 585.32] Obviously with different attributes and values.
[ 585.32– 589.20] So again as it is a NoSQLDB it is going to be complex
[ 589.20– 591.92] and the retrieval of any information will be faster.
[ 591.96– 596.72] Easily any NoSQL databases can be used for any kind of analysis.
[ 596.72– 599.72] So this is all about the types of NoSQL databases.
