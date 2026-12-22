# Application Programming Interface (API)

Slug: `14-application-programming-interface`
Range: 01:08:25 → 01:13:25

[   0.00–   5.32] know in the comments. Have you ever wondered if you see Zomato, if you see Uber, if you
[   5.32–  12.48] see Ola, if you see Rapido and all these applications also Swiggy, they all have an inbuilt map.
[  12.48–  18.72] But did they create their own map in their applications or do they use the existing Google maps in
[  18.72–  25.76] order to do that? Now that is possible only through APIs. So Google maps present some
[  25.76–  31.60] APIs to other applications which they can use. Now in order to understand APIs in detail,
[  31.60–  38.44] let's dig into this video and go to our screen. If we think about API, the API basically stands
[  38.44–  46.32] for application programming interface. Now what does this mean? Suppose this is our application,
[  46.32–  51.68] any application will work. Let's say this is a movie application in which we have all
[  51.68–  58.20] the movies plus we have all the ratings, all the reviews of the movie like IMDB or something,
[  58.20–  62.72] okay, like Rotten Tomatoes or something. So we are already capturing all the details which
[  62.72–  70.56] includes a movie like latest movie, latest hits of 2000, 2010, 2020, everything. Now we already
[  70.56–  75.76] have this amount of data which is stored in our database and our application is already
[  75.84–  82.32] working on that. Let's say now in any other corner of the world someone is trying to create
[  82.32–  88.64] one application based on the data which is already captured in this app. Now they have
[  88.64–  93.04] two options. Either they can create their own engine like this, their own application
[  93.04–  97.76] where they will again curate all the ratings, curate all the reviews and curate all the
[  97.76– 103.72] data. But now where are they going to curate this form? For this every application
[ 103.72– 110.44] leaves some end points which can be used by another application. Now if for our application
[ 110.44– 115.56] or for this developer application, if they want to use rating of some movie application,
[ 115.56– 121.24] they can directly call the APIs of this application and through which they will get the proper
[ 121.24– 126.80] information which is required for them. Now like this, this developer or this application
[ 126.80– 132.40] don't have to create their own application for the task which is already been done.
[ 132.40– 138.60] So they can use the application data directly. But again, can't we directly give access to
[ 138.60– 144.00] our database? This can be dangerous right? Because then this application again have to
[ 144.00– 149.76] handle a lot of scenarios based on the database queries plus they can also delete some important
[ 149.76– 154.72] data in this database which will affect the other applications which are using the
[ 154.72– 159.08] same content. Also there are some added functionalities. Let's say we are giving
[ 159.12– 164.92] an option to write a review again. So in this we have already handled that case through some
[ 164.92– 171.84] or the other API. So instead of creating a new endpoint in this application, we can directly
[ 171.84– 178.28] access the endpoint of the other application which is going to take our review also. So in this
[ 178.28– 183.60] case this application saves a lot of time because they are using another application,
[ 183.60– 188.48] the APIs of another application through which they are going to do the same work. Now in
[ 188.52– 194.52] this case if this application wants to add some data into their database also they can easily do this.
[ 194.52– 201.44] So this is one use case of creating an API or using APIs of other application. Also there can
[ 201.44– 207.68] be a case where you are creating an application and in the backend you are exposing the APIs
[ 207.68– 213.52] which can be used by your frontend. So frontend can be a web application or even a mobile
[ 213.56– 219.56] application. Can be both also. Let's say we are creating some backend and from for the application
[ 219.56– 225.40] we are also creating frontend maybe using React or something and backend using Swift or something.
[ 225.40– 232.24] In both of these cases these languages the React and Swift both are capable of handling APIs.
[ 232.24– 238.52] So they don't care about which language did the backend use in order to provide them the
[ 238.52– 243.48] API. They will directly call the APIs and use the information which they are trying to use.
[ 243.48– 248.88] So this is another scenario where there are no two applications there is only single application
[ 248.88– 254.44] which is divided into frontend and backend part and using the data which backend is providing.
[ 254.44– 261.00] Again in this case also you can think that they will use the database directly but it is
[ 261.00– 265.64] restricted and prohibited for the security of data which we have already discussed in the
[ 265.64– 270.44] first case. So with this we understand the core functionality or usage of the APIs.
[ 270.44– 277.00] Number one is if we want to give access to some other application and number two is if we want
[ 277.00– 283.48] to give access of the endpoints or the APIs to our frontend. Now this both can also happen
[ 283.48– 289.32] at the same time because it is up to us how do we want to expose our APIs. Some applications
[ 289.32– 295.16] or some backend basically restricts the APIs to be used through their frontend applications only
[ 295.16– 301.08] and if you want to make them open you can make them open so that other application can also use the same API.
