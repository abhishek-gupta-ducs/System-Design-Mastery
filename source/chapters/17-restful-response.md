# RESTful Response

Slug: `17-restful-response`
Range: 01:37:28 → 01:47:25

[   0.00–   5.84] This is the path, this again is metadata and this is our body.
[   5.84–  11.28] Now, once we have understood the request correctly, it is time to understand the responses.
[  11.28–  15.76] So, in order to understand the response, first we need to understand the response code.
[  15.76–  20.48] So, there are specific codes assigned to a specific type of response,
[  20.48–  24.24] which if the user gives, we will clearly understand what they want to tell us.
[  24.24–  28.64] So, let me start with those status codes and then we will move forward.
[  28.64–  31.60] So, these are all the response codes which we have to know.
[  31.60–  36.72] 200 stands for OK. So, this means everything is working as expected.
[  36.72–  37.92] Don't worry about it.
[  37.92–  44.56] Then we have 201. 201 is basically used when there is a new entity created in the database.
[  44.56–  51.36] So, this is created. Then we have 204. 204 is again saying that everything is working fine,
[  51.36–  56.16] but I don't have anything to provide to you. Let's say we are deleting any entity,
[  56.16–  60.80] so it is successfully deleted, but they don't have any response body to give to us.
[  60.80–  66.08] So, that means there is no content to give to us, but the request is working fine.
[  66.08–  74.40] Then we have 301. 301 is basically used for redirects and 301 indicates that it is a permanent
[  74.40–  82.24] redirect and if the redirect is not permanent, then we use 302, that is temporary redirect.
[  82.24–  88.72] Then we will come to the 400 series. So, all the 400 series basically says that there is some issue
[  88.72–  96.24] with the request we are having. So, the 400 stands for bed request. That means some or the other
[  96.24– 102.56] data is not correctly mentioned in the body. Either they have some validation issue, either
[ 102.56– 107.76] they are missing when they are required, either they have some other issues. But request which
[ 107.76– 113.52] we are getting, the body doesn't have the correct information. So, in that case, we normally give
[ 113.52– 121.76] 400 bed request as a response. Then we have 401. 401 is given when someone is trying to access
[ 121.76– 129.36] some information for which they are not basically authorized. So, 401 is unauthorized. With that,
[ 129.36– 135.76] we have 403 which is used for forbidden. Suppose on LMS, you have not enrolled for a course
[ 135.76– 141.52] and you want to access a particular video or lesson part of that course which is not publicly accessible.
[ 141.52– 146.96] So, in that case, you will receive 403 forbidden because you are not allowed to see that particular
[ 146.96– 153.76] resource. With this, we have 404, page not found. This is basically used whenever the URL is
[ 153.76– 159.44] incorrect or trying to access some or the other resource which is not there in our system. And
[ 159.52– 166.96] at last, we have 500. So, 500 is the response which is given to a front end when there is
[ 166.96– 173.04] something wrong with the back end. So, this is related to back end. Some or the other error is
[ 173.04– 178.40] there in the back end. Maybe some syntax error, maybe some other error, some logic is missing,
[ 178.40– 184.72] some data is missing. Something is wrong with back end. So, this is internal server error.
[ 184.72– 191.92] There are many errors which we don't want users to see. So, those all are handled by 500 because we
[ 191.92– 196.80] don't want the user to understand what is the issue we are facing with our database connection or
[ 196.80– 202.72] anything. So, we will create logs into our system and through which we will resolve the 500 error
[ 202.72– 208.24] issues. So, these are all the most commonly used response codes which we have to understand.
[ 208.24– 212.96] So, now whenever we are creating any APIs, if the response is completely fine,
[ 212.96– 219.84] we will provide 200. If we are creating any entity, we will provide 201. If we are deleting or
[ 219.84– 225.76] performing some operations where we don't have to give any content or any data or any body in
[ 225.76– 233.04] the response, we will use 204. Then if the permanent redirection is there, we will use 301.
[ 233.04– 240.48] If the redirection is for temporary basis, we will use 302. For any bad request in the body,
[ 240.48– 248.56] we will use 400. For unauthorization, we will use 401. For forbidden or the content which requires
[ 248.56– 256.80] some spatial access, we will give 403. 404 we will give when they are trying to access any resource
[ 256.80– 262.56] which is not there and 500 we will give when there is any issue in the internal server.
[ 262.56– 268.00] So, with this, let's move to the next part which is response body. So, normally in response
[ 268.00– 274.72] body, what is allowed first we start with that. So, we can return an array, right? Also,
[ 274.72– 281.76] we can return an object. With this, also we can return data as nested objects. Now,
[ 281.76– 286.64] in most of the applications, whenever you are going through any YouTube tutorial or any course
[ 286.64– 292.96] also sometimes, when you are dealing with multiple responses, let's say the responses
[ 292.96– 299.84] for this is normally an array, right? But it is not recommended to handle the response
[ 299.84– 306.64] as array. It should always be wrapped in the form of an object. And if you want, you can use any other
[ 306.64– 314.96] key for this users and in the value, you will give these responses. Now, these can also be string
[ 315.60– 320.96] or an object. Normally an object only of all the users, but it should be handled like this.
[ 320.96– 327.92] So, this is the correct or I would say recommended way. So, every response body should be an object.
[ 327.92– 334.32] And even if we are trying to give an array, we have to wrap it up into an object and give us in
[ 334.32– 339.76] the key value form. So, this is a good practice and through this, we will achieve a more long-lasting
[ 339.76– 345.44] code. Why? Let's say today we are passing the user details only and tomorrow we understand that
[ 345.44– 351.76] okay, we have to add more fields. So, we don't have to change much on the front-end side or the
[ 351.76– 360.08] receiving side, but we will simply update our response, change the object here and maybe
[ 360.08– 366.56] add some other field, user count and pass that information, maybe 29. And with this, we can
[ 366.56– 373.28] add our object here. So, we can pass as many informations as we want, but if we have used
[ 373.28– 379.04] a single array as a response, then we have to struggle with it and we have to change the entire
[ 379.04– 385.28] architecture of our response. So, it is always recommended to pass the response always in the
[ 385.28– 392.16] form of an object. So, let me write returning as array not recommended. Let me know in the comments
[ 392.16– 396.72] if you already knew about this or you are hearing this for the first time. So, with this,
[ 396.72– 403.52] let me create a map of request type and responses. So, let's say here we have request,
[ 403.52– 409.44] here are the responses which we are going to receive. So, if the request type is get and we
[ 409.44– 416.24] are trying to access many records, so maybe we are trying to access users, it is going to give
[ 416.24– 423.04] an array of records, right? So, it is normally going to give 200 as a response code and going
[ 423.04– 428.96] to give an array. Now, we understand that we have to not give array directly. So, it will be
[ 428.96– 436.08] wrapped in the form of an object. Now, the next request is also a get request where we want to
[ 436.08– 443.28] access a particular object. Let's say one. Now, you can think that we will give the user
[ 443.28– 448.64] information directly, but again it is not recommended to give that directly. We will use the nested
[ 448.64– 456.08] object for the same reason. So, in this object, we will use the user as key and pass on the user
[ 456.08– 462.48] information into this object. So, this is the actual user object, but we are wrapping it into
[ 462.48– 468.96] another object because it will give us flexibility to pass some more information if we want to.
[ 468.96– 474.80] So, let me clear this up for now. So, normally we are going to get 200 response
[ 475.52– 482.72] with this kind of nested objects. Also, it is possible that this ID is not there in our DB.
[ 482.72– 489.12] In that case, we can also give 404 response. Now, if we are adding anything, we will use post with
[ 489.12– 497.36] the same URL and normally it is going to give 201 response, which means the entity is created
[ 497.36– 504.56] and also we can use 200 response if we want. But if we are using 201, normally we give the
[ 504.64– 513.44] ID or the new object as response. Now, here with post request, we are also giving the body. So,
[ 513.44– 521.04] it can also have 400 issues, right? 400 bed request issue. And also, if the format doesn't sink,
[ 521.04– 526.64] it can also give 500 issue. If the data is coming properly and there is some issue in the back
[ 526.64– 533.28] end, it can also give 500 easily. So, these are most common response codes which you can have
[ 533.28– 539.04] while working with post. Now, let's talk about delete. In delete, also, we will pass this
[ 539.84– 548.00] URL with some ID and this can also give 200 as a response. And also, if it is deleted correctly
[ 548.00– 554.72] and we don't want to give any body in the response, we can go for 204. If this entity is
[ 554.72– 560.08] not present, maybe the ID they are using is 1 and we don't have any record with the ID1,
[ 560.08– 567.36] we can have 404 or we can have 500 if there are any dependencies and which is not handled correctly
[ 567.36– 573.60] by our back end. With this, you can also see 401 here if you are unauthorized person to delete
[ 573.60– 578.88] that particular record or you are not allowed to delete that particular entity, you can also get
[ 578.88– 585.36] 401. So, these are the most common request responses and with that, we have also discussed
[ 585.36– 590.08] what can be there in the response body. So, with this, we have covered the entire request section
[ 590.64– 596.56] and the response part of the REST APIs and I hope the information which you get from this video
[ 596.56– 602.08] is going to help you in your entire development career whenever you are dealing with REST APIs.
