# DB Joins

Slug: `21-db-joins`
Range: 02:00:20 → 02:08:34

[   0.00–   3.36] So these are all the constraints which we have in our databases.
[   3.36–   6.56] Now comes the next part of our relational databases.
[   6.56–   9.40] One of the most important part is join.
[   9.40–  12.96] Join is basically used to associate two tables.
[  12.96–  16.56] That means to manage relationships between multiple tables.
[  16.56–  17.84] And why do we do that?
[  17.84–  21.12] To basically maintain relationships between different entities.
[  21.12–  24.08] So let's see how many joins options do we have.
[  24.08–  29.20] The first and the most common join option is one to many.
[  29.28–  31.36] So we have a users table.
[  31.36–  35.04] We have ID here and we have F name only.
[  35.04–  38.00] Again I'm going to use the same entry 1 and 2.
[  38.00–  40.24] And here I can write any name.
[  40.24–  42.32] So here are the two names Akshay and Gaurav.
[  42.32–  45.04] Two entries basically for this users table.
[  45.04–  47.20] And again we are creating a blog site.
[  47.20–  51.28] So that means both Akshay can write multiple blogs.
[  51.28–  54.08] And Gaurav can also write multiple blogs.
[  54.08–  57.84] So we will create another table to maintain our blogs.
[  57.92–  62.16] Which will have ID, the content and the author ID.
[  62.16–  67.76] So maybe the first blog which is on HTML again is written by Akshay.
[  67.76–  71.68] The second blog is on AI which is written by Gaurav.
[  71.68–  77.12] And then there is third blog which is on system design which is created by Akshay.
[  77.12–  80.00] So here we have one to many relationships.
[  80.72–  85.68] Because for a single record here we have multiple options or multiple rows
[  85.68–  87.68] associated with that particular row.
[  87.68–  89.68] So this is one to many relationship.
[  89.68–  94.24] With this if we reverse this we can also have many to one relationship.
[  94.24–  99.12] So what we will do here we were talking about users to blogs relationship.
[  99.12– 103.76] And here we are talking about blogs relationship with users.
[ 103.76– 108.88] So here we can safely say that multiple blogs are associated with the same user.
[ 108.88– 114.16] So here we can have multiple blogs associated with the single user.
[ 114.16– 116.16] So this is many to one relationship.
[ 116.16– 121.28] Now let's move forward for our third relationship which is many to many.
[ 121.28– 124.88] So in order to understand many to many let's again go to our LMS.
[ 124.88– 129.28] So in LMS we can have students and we have courses here.
[ 129.28– 134.96] Right students also we have ID maybe and only F name is here right now.
[ 135.68– 141.20] And in course we have ID and then we can have the course name here.
[ 141.20– 143.28] Now let's fill in some entries here.
[ 143.28– 149.44] So here we have students as Akshay and Gaurav and our courses are master Java master AI.
[ 149.44– 153.76] Now Akshay as a student can enroll into multiple courses.
[ 153.76– 159.92] So we can sense that from students we can have multiple relationship for courses.
[ 160.56– 167.52] And also one course can have multiple students and it is also possible that in master Java
[ 167.52– 169.60] we have both Akshay and Gaurav.
[ 169.60– 174.40] So that means our students can enroll into same course.
[ 174.96– 180.00] So whenever we see a situation like this where we can have many students or many
[ 180.00– 184.80] records from single table associated with the single record of another table
[ 184.80– 189.44] and vice versa is also true we are going to get a main to many relationship.
[ 189.44– 195.28] So in order to maintain multiple relationships we have to have a junction table in between.
[ 195.28– 203.92] So this is our students courses table and here we will have a unique ID of this particular record.
[ 203.92– 209.36] Maybe this is required maybe this is not based on your queries and use cases.
[ 209.36– 214.08] Here we will have students ID and here we will have course ID.
[ 214.08– 220.00] And now while entering the data we can simply say the record one we have Akshay enrolled in
[ 220.00– 226.64] master Java. Now record number two we have Akshay again enrolled in master AI.
[ 226.64– 231.92] Then for the third record we have Gaurav enrolled in master Java and the fourth record
[ 231.92– 237.44] Gaurav enrolled in master AI as well. So with this junction table we are going to figure out
[ 237.44– 244.08] how many students are enrolled in how many courses and how many courses have how many
[ 244.08– 248.32] students. I hope this makes sense this is a little confusing if you are starting
[ 248.32– 253.20] but this is how we maintain many to many relationships. With this we can have one more
[ 253.20– 260.56] relationship which is one to one. Suppose we are building a platform like YouTube or
[ 260.56– 266.24] blog site which also have podcast which also have maybe video section.
[ 266.24– 272.80] So we have three kind of content right the first content is text for blogs the second
[ 272.80– 279.20] content is audio and the third kind of content can be video. Now the processing of all these
[ 279.20– 286.00] contents are different. We can handle this multiple options by two ways either create a common table
[ 286.80– 293.92] named as contents. So in content now we have three types for video we are going to store MP4
[ 293.92– 299.28] for audio we are going to store MP3 maybe and for text we are going to use the text which
[ 299.28– 304.64] is there in database we can use where cared long text or text maybe tech. Now there are three kind
[ 304.64– 311.92] of content we can basically divide them by using a field which is type. So in type we will have
[ 311.92– 319.44] options like text, audio or video. So here the first record can be on again HTML which is
[ 319.44– 325.36] a blog type text type. So we will type one here or text directly here for the next content it
[ 325.36– 331.36] can be anything let's say the content is on improve focus and in order to make that content
[ 331.36– 337.92] we don't have a video. So we have something like audio here and for the third thing we have any video
[ 337.92– 345.44] let's say system design and for this video we have the type as video. Now if you have worked
[ 345.44– 350.40] into systems with these type of content the processing of each type is very different and
[ 350.40– 357.28] if we curate all these data into a single table it is going to be a really heavy one. Now what are the
[ 357.28– 363.36] drawbacks of having a heavy table that is whenever we are trying to filter we have to basically filter
[ 363.36– 369.36] through each and every content type and each and every record as well. So instead of having all
[ 369.36– 374.96] these kind of data into single table what we can do is we can segregate the data already into
[ 375.04– 382.32] multiple tables and have those IDs as a foreign care. So the other approach is we will create a
[ 382.32– 391.28] simple content stable where we will have ID here again and maybe the content name and then we will
[ 391.28– 396.88] not have the entire video or audio what we will have we will have the ID of that particular
[ 396.88– 403.28] content. So that means we are going to create multiple tables one for videos and one for
[ 403.28– 411.68] audios and one for maybe blogs. They all will have a common ID with common ID I mean their primary key
[ 411.68– 418.72] and we will use the ID from videos from audios and from blogs into this particular table. So we
[ 418.72– 425.20] will not have all the data here. Here we will only have content ID maybe and with this we can
[ 425.20– 431.28] also have content type. So this type will determine where we need to follow. So this content table
[ 431.28– 436.56] will only contain all the fields which user can search. They can search for name, they can search
[ 436.56– 442.80] for type, they can search for maybe some keywords, some slugs. So all these details will be there
[ 442.80– 448.24] in our content field and the actual data, the actual content will not be in the contents field but
[ 448.80– 455.12] in their respective tables. So all the blogs will contain all the blogs, all the audios will
[ 455.12– 460.64] contain all the audio files, all the videos will contain all the video files. So now if we
[ 460.64– 469.04] have one and type as video, we know that one is going to fetch some data from this video
[ 469.04– 477.52] table where the ID is equal to one. So this is one to one relationship where we know that we
[ 477.52– 484.00] are using a different entity to our entity and the relation between us is one to one.
[ 484.00– 490.32] Whenever we write one here, we are not going to fetch any other data and also we are not
[ 490.32– 496.08] going to use the one again in this table. So this is one to one relationship. So we have understood that
