# RESTful Request

Slug: `16-restful-request`
Range: 01:21:04 → 01:37:28

[   0.08–   6.08] of the APIs and also see what are the recommendations and usage of those APIs.
[   6.08–  11.08] Now that we already know about RESTful APIs and all the other different type of APIs,
[  11.08–  13.08] it's time to deep dive into one of them.
[  13.08–  17.08] And for today's video, I have selected REST APIs to deep dive into.
[  17.08–  21.08] Why? Because it is the most used APIs across the world.
[  21.08–  25.08] It doesn't matter if you are starting a career or you are already seasoned,
[  25.08–  28.08] you have to work with RESTful APIs for sure.
[  28.08–  30.08] So let's move to the screen now.
[  30.08–  33.08] RESTful APIs are also known as REST APIs.
[  33.08–  37.08] As we know it stands for Representational State Transfer.
[  37.08–  38.08] What does it mean?
[  38.08–  42.08] It means that REST is also one format through which we will transfer our data
[  42.08–  44.08] from one end to another end.
[  44.08–  45.08] What are these ends?
[  45.08–  47.08] We have discussed this already.
[  47.08–  51.08] Either we are giving some data from front end to back end or vice versa.
[  51.08–  55.08] It is also possible that one application needs to get some data
[  55.08–  57.08] from some other application.
[  57.08–  61.08] So in that case also, APIs are used and REST specifically is used
[  61.08–  64.08] to transfer some data from one end to another end.
[  64.08–  70.08] So basically it is a way of how our applications are going to communicate with each other.
[  70.08–  75.08] Now before starting, let me tell you that in REST, we normally use JSON.
[  75.08–  78.08] JSON is a standard way of sharing the data.
[  78.08–  84.08] In JSON, we can have array, we can have object and with these two combinations
[  84.08–  87.08] we can share our data in the form of key and value.
[  87.08–  89.08] So let me create a simple JSON.
[  89.08–  95.08] Let's say this is a start of an object and here we have a key, let's say name.
[  95.08–  97.08] For value, I am writing my name.
[  97.08–  99.08] With comma, we separate different values.
[  99.08– 102.08] So after comma, I have to write some other key.
[ 102.08– 107.08] So let it be age and with age I can write any numeric value as well.
[ 107.08– 111.08] So as we can see this is string value and this is a numeric value.
[ 111.08– 115.08] There are more values who are accepted as a form of value which is,
[ 115.08– 118.08] we have already seen string and then number.
[ 118.08– 123.08] We can also use Boolean, even a nested object, arrays and a null.
[ 123.08– 128.08] Null can also be used because if we don't have any value for that particular field directly,
[ 128.08– 133.08] it is easy to say it is a null value and the application which is using that value can take care of it.
[ 133.08– 136.08] So this is all about the JSON which we need to know.
[ 136.08– 141.08] We need to know that it is in the form of key value pair and what are the values which we can use.
[ 141.08– 145.08] Now let's move forward to the next part which is endpoint.
[ 145.08– 148.08] In order to understand endpoint, we have to get two things.
[ 148.08– 151.08] One is method and the other thing is path.
[ 151.08– 159.08] So in order to access any data, we have to have some URL on which we will hit with that particular method
[ 159.08– 165.08] and based on the method selection and the path, we are going to either get or pass some data through our server.
[ 165.08– 167.08] Let me start this with an example.
[ 167.08– 173.08] Suppose we are using sttps, any site, mysite.com.
[ 173.08– 179.08] So this is our main site and after that we can put a slash and use a different URL.
[ 179.08– 183.08] Let's say we are separating all the APIs in the API subdomain.
[ 183.08– 189.08] So APIs is there and then we can also segregate the APIs using version.
[ 189.08– 192.08] So this is version one and here we are going to write resource.
[ 192.08– 194.08] Now resource can be anything.
[ 194.08– 197.08] If we talk about any e-commerce application in CAD, we have product.
[ 197.08– 201.08] It can be coupon, can be user, can be anything basically.
[ 201.08– 207.08] A resource is an entity through which we are navigating and getting and passing the data to the database.
[ 207.08– 208.08] So this is the URL.
[ 208.08– 214.08] The URL is called the path through which we are going to either get or pass some data
[ 214.08– 217.08] and with this we need to have a method.
[ 217.08– 220.08] So for method, we can have a get basically.
[ 220.08– 227.08] So get method with this path, combinedly creates an endpoint and through which now we can get some data.
[ 227.08– 232.08] We expect this path to retrieve some data because we are using get.
[ 232.08– 236.08] Now there can be multiple ways of creating this URL.
[ 236.08– 239.08] So normally we hide the domain part of it.
[ 239.08– 242.08] We don't use them in the explanations.
[ 242.08– 244.08] We only use the resource part.
[ 244.08– 246.08] Also we can remove the version also.
[ 246.08– 251.08] With that API can also be removed in order to understand the resource part directly.
[ 251.08– 256.08] So from now on, if I create any path, let's say users,
[ 256.08– 262.08] it is expected to have all this domain name, API, versioning if it is there beforehand.
[ 262.08– 264.08] So I'm not writing that again and again.
[ 264.08– 265.08] Cool.
[ 265.08– 269.08] So with that, if I write users here and use get method,
[ 269.08– 272.08] now I'm expecting some response from our server.
[ 272.08– 276.08] I'm expecting either a list or a response from our server.
[ 276.08– 278.08] We'll come back to responses in a while,
[ 278.08– 281.08] but this is how we can get some user information from our server.
[ 281.08– 283.08] Now let's move to the second part.
[ 283.08– 285.08] In this, we don't want all the users.
[ 285.08– 287.08] We want a specific users.
[ 287.08– 290.08] So to find a specific user, we have to provide them an ID.
[ 290.08– 293.08] Normally we provide them in the URL itself.
[ 293.08– 298.08] So it is get users and here we can include the ID.
[ 298.08– 302.08] So in real time, it can be used as users slash one.
[ 302.08– 307.08] So if we write one, the user with the ID one will be retrieved.
[ 307.08– 309.08] Now with this, we can also add any user.
[ 309.08– 313.08] So the third part is adding a user.
[ 313.08– 316.08] So again, the URL will be same users.
[ 316.08– 317.08] And now we are adding the user.
[ 317.08– 320.08] So we are using the method post here.
[ 320.08– 324.08] So in this with post, we are going to give some body
[ 324.08– 328.08] and in body, we will have some JSON, which will store the user information
[ 328.08– 330.08] which we are trying to create.
[ 330.08– 333.08] And based on our request, our user will be created in our database.
[ 333.08– 336.08] Now, once we have all the user details in our table,
[ 336.08– 339.08] we may choose to update any user information.
[ 339.08– 340.08] Correct.
[ 340.08– 344.08] So for that, we use another method which is put.
[ 344.08– 347.08] Again, the URL will be same users.
[ 347.08– 350.08] And with this users, we will send the ID of the user
[ 350.08– 353.08] of which information we are trying to update.
[ 353.08– 357.08] So with put, we also have another method which is patch,
[ 357.08– 361.08] which can also be used in a similar way to update the user information.
[ 361.08– 364.08] Now, what is the difference between put and patch?
[ 364.08– 369.08] It is simply that if we use put, our entire user object
[ 369.08– 371.08] will be replaced with the new data.
[ 371.08– 375.08] So this is going to replace the user data.
[ 375.08– 377.08] And if we don't want to update all the fields,
[ 377.08– 380.08] we want to update a specific field or particular field.
[ 380.08– 383.08] Suppose user name, name, age or anything.
[ 383.08– 385.08] So we can use patch.
[ 385.08– 388.08] It can be used to partially update the user record.
[ 388.08– 390.08] Let's understand this with an example.
[ 390.08– 394.08] Let's say we have any user information which have ID
[ 394.08– 398.08] and have a name and have a user name, maybe age.
[ 398.08– 399.08] This is all.
[ 399.08– 403.08] So these are all the values which our user currently have.
[ 403.08– 405.08] Like we put some values.
[ 405.08– 410.08] So if our user table or user entity have these all four values,
[ 410.08– 414.08] if we use put to update a particular change only,
[ 414.08– 421.08] let's say I'm going to change my user name from Akshay to AK something.
[ 421.08– 427.08] So now this change will only be done if we again send the entire body
[ 427.08– 428.08] into the put request.
[ 428.08– 432.08] If we only send user name like this,
[ 432.08– 437.08] then all the other values of our entity will be updated with the default value.
[ 437.08– 440.08] So if we send this kind of data in a put request,
[ 440.08– 442.08] it is going to replace our entire entity.
[ 442.08– 448.08] So that means the name, the age will be replaced by the default or null value.
[ 448.08– 451.08] So it is not recommended to use put entirely
[ 451.08– 453.08] if you want to update your entity partially.
[ 453.08– 457.08] In those cases, always try to use patch.
[ 457.08– 460.08] In patch, we are going to again update the particular information.
[ 460.08– 464.08] So this is perfectly valid for a patch request.
[ 464.08– 466.08] So with this, let's move to the next part.
[ 466.08– 469.08] The next kind of method which we use is delete.
[ 469.08– 473.08] In delete also, normally we pass the id like this.
[ 473.08– 478.08] So if we write users and with slash we write one,
[ 478.08– 482.08] so that means the user with the id one will be deleted.
[ 482.08– 483.08] Now this is the usual stuff.
[ 483.08– 486.08] You will get this information anywhere.
[ 486.08– 489.08] Now let me talk about something which is nested data.
[ 489.08– 491.08] Let's understand nested data with an example.
[ 491.08– 494.08] Suppose we are creating a block site.
[ 494.08– 499.08] So in block site, we normally have our users who are going to read our blocks.
[ 499.08– 502.08] Then we have block, the actual content on the site.
[ 502.08– 505.08] And on block, the user can comment.
[ 505.08– 510.08] So we have clearly three entities, users, blocks and then comments.
[ 510.08– 513.08] So these three entities are interrelated.
[ 513.08– 518.08] So a user is going to give comment on a particular block.
[ 518.08– 521.08] User can't comment if there is no block.
[ 521.08– 523.08] So this is the way.
[ 523.08– 526.08] Now in order to create APIs for this,
[ 526.08– 530.08] we can create a user's API for all the user's activity.
[ 530.08– 535.08] So all the user's activity means we can use it for get,
[ 535.08– 538.08] put, push, delete and patch also.
[ 538.08– 542.08] Now this is simple because a single entity is their users
[ 542.08– 545.08] and all the operations are on that user's only.
[ 545.08– 552.08] Now let's say we want to create an API on which user can add a comment.
[ 552.08– 557.08] Okay. So for that what we can do, we can either go from the blocks perspective.
[ 557.08– 560.08] So every block have a particular comment section, right?
[ 560.08– 563.08] So blocks, then here we can write ID.
[ 563.08– 568.08] So this ID is basically belong to the block and with block we can write comments.
[ 568.08– 571.08] And if we write get here, what it is going to do?
[ 571.08– 578.08] It is going to give us all the comments which are associated with the blocks with ID this.
[ 578.08– 582.08] Correct. So this is an estate relationship where we're trying to access comments,
[ 582.08– 585.08] but we are going via blocks.
[ 585.08– 587.08] We can also do like this.
[ 587.08– 591.08] Suppose we are on the user's page and we want to see all the comments that user have created.
[ 591.08– 598.08] So we can again create a get query via users where this is the user ID here
[ 598.08– 600.08] and we can see comments.
[ 600.08– 605.08] So we are dealing with two different entities by creating the relationships between them.
[ 605.08– 611.08] So by this we are going to get all the comments which are created by the user with this ID.
[ 611.08– 616.08] So we can go to comments via blocks as well and via users as well.
[ 616.08– 618.08] So this is nested.
[ 618.08– 624.08] Again, if you want to update any comment, delete any comment, we can use simply the comments path
[ 624.08– 628.08] where the user can enter the ID here of the comment
[ 628.08– 633.08] and they can use it to update or delete that particular comment.
[ 633.08– 638.08] So here you can also ask me that why are we using this kind of nesting in URL?
[ 638.08– 641.08] Why are we not sending the data in the request?
[ 641.08– 643.08] So that is also possible. We can do like this.
[ 643.08– 648.08] We can go to this comments and we can pass the request body
[ 648.08– 654.08] in which we will pass the post ID to get all the comments associated with this post.
[ 654.08– 660.08] This is also possible but this is not recommended as there is a direct relationship between two entities.
[ 660.08– 663.08] We don't normally go for this body approach.
[ 663.08– 667.08] We go for the URL approach because it is easy to understand also.
[ 667.08– 670.08] So when do we go for the body approach?
[ 670.08– 675.08] So the body approach is used when we are trying to filter any data.
[ 675.08– 677.08] So we understood two concepts here.
[ 677.08– 680.08] First is the nesting data versus filtering.
[ 680.08– 682.08] So when to use which one?
[ 682.08– 687.08] If you have a clear relationship between two entities and it is clean,
[ 687.08– 694.08] so you can go for nesting and also in filtering apart from sending the data like this in post ID,
[ 694.08– 701.08] you can also use the URLs like this comments and then in query parameter you use post ID.
[ 701.08– 706.08] Now this is again not recommended because there is a direct relationship between comments and post.
[ 706.08– 709.08] So it should be a nested type of URL.
[ 709.08– 715.08] So if there are clear relationship, we can use nesting and if the relationship is complex,
[ 715.08– 717.08] we can go for filtering.
[ 717.08– 722.08] Also the filtering will be used whenever we are trying to do pagination
[ 722.08– 727.08] or we are trying to filter particular records based on multiple ways like
[ 727.08– 731.08] we can go for any e-commerce page where we are seeing different products
[ 731.08– 735.08] and we can filter our product based on our color, price range and all these things.
[ 736.08– 740.08] So those things normally go for query parameters as a URL, right?
[ 740.08– 746.08] And we don't go for nesting there because it will be complex to handle a long path with nesting data.
[ 746.08– 752.08] So the crux is if the relationship is pretty straightforward and we will go with respect to the other entity,
[ 752.08– 757.08] we will go for nesting kind of URLs and if there are complex relationships
[ 757.08– 763.08] or the filtering is used, we will go for the query parameters.
[ 763.08– 767.08] Now let's move to the next part. How do we pass the actual data to the endpoint?
[ 767.08– 773.08] So there are three ways. Either we can use path, so we can integrate the IDs in the path
[ 773.08– 778.08] or we can use some query parameter or we can use body.
[ 778.08– 781.08] I have given you glimpse of these all three in the previous section
[ 781.08– 784.08] but now let's talk about this specifically.
[ 784.08– 790.08] So for path, it is very specific that we will only pass the recommended IDs
[ 790.08– 795.08] or maybe slugs or maybe that particular unique identifier only.
[ 795.08– 801.08] So this is unique identifier. It can be ID or slug.
[ 801.08– 804.08] Slug is basically a short form of that particular post.
[ 804.08– 809.08] If you are using any blog site, so let's say the blog site, the blog is about
[ 809.08– 817.08] what is Java and in slug, you can see something like blog slash what is Java, like this.
[ 817.08– 823.08] So this is our slug. Again, this slug will be unique throughout our blogs.
[ 823.08– 827.08] So the name of the URL, I have also written blogs, it is wrong.
[ 827.08– 831.08] Normally we address the URL in the form of plurals.
[ 831.08– 835.08] So it is going to access in multiple areas, multiple scenarios.
[ 835.08– 841.08] So normally we don't go for blog, we go for blogs, like this. Cool.
[ 841.08– 845.08] Now for query parameters, whenever we are filtering or maybe sorting,
[ 845.08– 850.08] we can go for query parameter. Suppose we are again scrolling through our blogs
[ 850.08– 857.08] and in blogs, we can write like sort ASC or we can assign some numbers also.
[ 857.08– 860.08] So ascending means sort ascending maybe by date.
[ 860.08– 863.08] So whichever date they are created, they will be sorted by that.
[ 863.08– 870.08] Or maybe we can use DESC for decreasing order so that the latest post will be pop-up first.
[ 870.08– 874.08] With this again, we can use the query parameter for filtering.
[ 874.08– 880.08] So maybe we will use blogs again here and with that we will pass query parameter.
[ 880.08– 884.08] So this is Q for maybe query search or search step.
[ 884.08– 891.08] So anyone is searching for Java and it will give us a list of blogs for Java
[ 891.08– 895.08] which have Java in their name or their content or their category.
[ 895.08– 897.08] So this is all about query parameters.
[ 897.08– 901.08] Now whenever we pass any information in query parameter and path,
[ 901.08– 905.08] those informations are going to be exposed, right?
[ 905.08– 911.08] So that means we can't pass any sensitive information into query parameters or path.
[ 911.08– 915.08] So for that we have body. So let's say we have a login path
[ 915.08– 920.08] and now we can pass username and password in the body which is not exposed at all.
[ 920.08– 922.08] So it is safe.
[ 922.08– 926.08] So the rules are pretty clear when we use path query params and body.
[ 926.08– 929.08] Now with this, let's see a full request in action.
[ 929.08– 932.08] The first thing is we will have our method.
[ 932.08– 939.08] So this is maybe a post method and we are using some API of version 3 maybe.
[ 939.08– 944.08] For version 3, we are using users and then we can also pass the metadata.
[ 944.08– 951.08] Suppose content type we can pass which is application slash JSON here
[ 951.08– 954.08] because we are passing the information in the form of JSON.
[ 954.08– 958.08] We can also use XML or if you have latest information,
[ 958.08– 962.08] we also have a new format in town which is tone.
[ 962.08– 967.08] So we can also use various kind of information but because currently we are using JSON,
[ 967.08– 971.08] so we can pass it like this and with this we have our body.
[ 971.08– 976.08] In body we can pass anything maybe some data we are trying to add and then maybe username.
[ 976.08– 982.08] So like this, we can pass the entire request or the data to our server.
[ 982.08– 990.08] So this is what, this is our method, this is the path, this again is metadata and this is our...
