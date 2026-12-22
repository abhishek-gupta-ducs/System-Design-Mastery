# Types of APIs

Slug: `15-types-of-apis`
Range: 01:13:25 → 01:21:04

[   0.00–   1.44] also use the same API.
[   1.44–   4.16] Now let's move forward to the type of APIs.
[   4.16–   8.24] The first type of API is called as REST API.
[   8.24–  10.80] If you are a developer, you already are using this.
[  10.80–  12.44] Also if you are creating projects,
[  12.44–  14.62] you might already have created them
[  14.62–  16.60] or use them in your application.
[  16.60–  19.56] Now REST basically stands for
[  19.56–  22.36] representational state transfer.
[  22.36–  25.24] REST is one of those APIs which you will see
[  25.24–  27.08] in most of the application nowadays
[  27.08–  30.84] because of its easiness, structure and its ability
[  30.84–  33.24] to easily maintain a large amount of data
[  33.24–  35.00] with low volume.
[  35.00–  36.96] So that's why we use REST.
[  36.96–  40.40] Mostly in REST we use JSON,
[  40.40–  43.08] which is JavaScript object notation,
[  43.08–  45.32] which is a way or a format through which
[  45.32–  47.76] we will send or retrieve the data.
[  47.76–  49.40] It is a easy to use format.
[  49.40–  51.56] That's why we are sticking with this
[  51.56–  52.88] for this today's video
[  52.88–  55.56] and we are going to cover this in details in a minute.
[  55.56–  59.80] Also we have some other types that is SOAP.
[  59.80–  62.00] SOAP basically stands for
[  62.00–  63.76] simple object access protocol.
[  63.76–  66.28] This is also one way of handling the data
[  66.28–  69.28] across applications, across different platforms.
[  69.28–  72.76] And SOAP basically use XML formats
[  72.76–  74.88] in order to transfer the data.
[  74.88–  77.60] XMLs are replaced by JSON
[  77.60–  80.64] because XMLs were really bulky in nature
[  80.64–  84.80] because in order to create every object or every array,
[  84.80–  88.00] we have to mention the attributes again and again,
[  88.00–  90.04] which is solved by JSON.
[  90.04–  93.56] So that's why we prefer JSON over XML
[  93.56–  95.36] any day in today's time.
[  95.36–  99.04] But the SOAP or the XML was famous back then.
[  99.04– 101.32] So that means there are a lot of applications
[ 101.32– 103.52] which are still using XMLs.
[ 103.52– 104.36] Why?
[ 104.36– 106.00] Because there are legacy applications,
[ 106.00– 108.28] they are built way earlier
[ 108.28– 111.80] when JSON was introduced and still are using XML.
[ 111.84– 113.40] So in legacy system,
[ 113.40– 118.12] if the APIs are created and exposed using XML,
[ 118.12– 121.88] that means in order to make our system work,
[ 121.88– 124.28] we also need to know about XMLs
[ 124.28– 127.72] so that we can integrate those APIs into our system.
[ 127.72– 131.16] Also, you can use some middleware application
[ 131.16– 134.92] where the data will be taken in the form of XML
[ 134.92– 137.92] and will be converted into JSON
[ 137.92– 141.28] and your application can use the data afterwards.
[ 141.28– 143.64] So that's why if you are working with a legacy system,
[ 143.64– 146.72] it is preferred to understand the XMLs also
[ 146.72– 148.92] so that you can convert them in JSON
[ 148.92– 152.08] or you can work them without converting them as well.
[ 152.08– 154.52] So after SOAP, let's jump to the third one,
[ 154.52– 156.48] which is GraphQL.
[ 156.48– 158.88] So GraphQL is also used widely
[ 158.88– 161.84] across many applications, many platforms.
[ 161.84– 164.56] So the basic thing in GraphQL is,
[ 164.56– 169.12] GraphQL basically says that I'll provide a single endpoint,
[ 169.12– 172.12] only a single endpoint and based on that,
[ 172.12– 174.92] you can send whichever query you want.
[ 174.92– 177.36] So in FE from FE side,
[ 177.36– 179.76] we will not hit multiple endpoints,
[ 179.76– 182.72] but we will send our request as a query.
[ 182.72– 186.72] That's why the GraphQL stands for Graph Query Language.
[ 186.72– 189.20] So GraphQL also have a query language
[ 189.20– 190.72] that is similar to SQL.
[ 190.72– 192.92] In SQL also, we have multiple queries
[ 192.92– 195.28] from which we can do our things.
[ 195.28– 198.28] In this also, only one point is exposed,
[ 198.28– 201.28] as I told earlier, and using that only,
[ 201.28– 204.28] the front end now can send multiple queries
[ 204.28– 206.88] and access that particular endpoint
[ 206.88– 208.52] and get the data which they want.
[ 208.52– 210.96] So this is the core concept of GraphQL.
[ 210.96– 213.36] So as I said, GraphQL is also present
[ 213.36– 214.92] in our today's time also.
[ 214.92– 217.76] So there can be a chance that you're learning GraphQL
[ 217.76– 219.00] and working on it.
[ 219.00– 222.24] The other type of API is GRPC.
[ 222.24– 225.88] Here, the RPC stands for Remote Procedural Calls.
[ 225.88– 229.08] And for G, some may say that G stands for Google
[ 229.08– 231.28] because it is created by Google,
[ 231.28– 236.28] but it is GRCP, Remote Procedural Calls only.
[ 237.40– 239.72] So instead of using XML and JSON,
[ 239.72– 242.88] we have a new format here, which is called Protocol Buffers.
[ 242.88– 247.16] It is very much efficient than JSON and XML combined.
[ 247.16– 249.68] So that means the size of protocol buffers
[ 249.68– 252.72] are usually very small than XML or JSON.
[ 252.72– 256.20] So that will enable the data to transfer faster.
[ 256.20– 260.16] So because of this only, Google created this and uses this.
[ 260.16– 264.88] So this is small in size and faster to transfer.
[ 264.88– 268.64] In today's applications where we have microservices, right?
[ 268.64– 272.32] So in microservices, this is our entire application.
[ 272.32– 275.24] And let's say our applications is divided
[ 275.24– 277.48] into multiple applications,
[ 277.48– 280.96] which is combining the data of their endpoints
[ 280.96– 281.80] through each other.
[ 281.80– 284.24] Let's say these are the connections.
[ 284.24– 285.08] And through this,
[ 285.08– 288.56] they are going to provide the actual API to the outer world.
[ 288.56– 292.56] Now for this communication between these microservices,
[ 292.56– 294.40] we often use GRPC.
[ 294.40– 295.24] Why?
[ 295.24– 297.28] Because internally, at least,
[ 297.28– 299.04] the communication should be faster
[ 299.04– 302.84] to provide the relevant information in a low latency.
[ 302.84– 306.64] This will also help us having multiple microservices
[ 306.64– 309.60] and having various kind of communications between them
[ 309.64– 312.36] before giving the actual data to the other application
[ 312.36– 313.52] or the frontend.
[ 313.52– 316.56] Now let's jump to the last one in our list today,
[ 316.56– 318.60] which is WebSockets.
[ 318.60– 320.96] WebSockets are also used in today's time,
[ 320.96– 323.76] in today's application for various purposes.
[ 323.76– 327.20] For every notifications, if we see WebSockets are used,
[ 327.20– 329.84] in order to maintain a chatting stream,
[ 329.84– 331.16] WebSockets are used,
[ 331.16– 334.00] wherever you need some real-time connections,
[ 334.00– 335.40] WebSockets are used.
[ 335.40– 338.08] So its architecture is slightly different
[ 338.08– 339.72] from the other services.
[ 339.72– 340.84] In other services,
[ 340.84– 343.00] frontend or the other application
[ 343.00– 345.68] will place some request to the application
[ 345.68– 348.08] and then they will provide the response.
[ 348.08– 350.00] But in WebSockets,
[ 350.00– 353.00] whenever frontend creates a request,
[ 353.00– 354.48] a channel is created.
[ 354.48– 356.60] Now once the channel is established,
[ 356.60– 360.08] then the conversation can be lead through back-end also.
[ 360.08– 361.68] Whereas in other forms,
[ 361.68– 363.56] only frontend or the other application
[ 363.56– 365.60] which is trying to access the information,
[ 365.60– 367.76] they send the request and get the request.
[ 367.76– 369.00] But in this case,
[ 369.00– 372.16] since the back-end also can initiate the conversation,
[ 372.16– 375.04] that means it can also send
[ 375.04– 377.92] some or the other information by itself.
[ 377.92– 380.44] Those information can be the chat
[ 380.44– 382.28] or the notifications,
[ 382.28– 384.44] which is very helpful for frontend to get.
[ 384.44– 386.64] Because if this channel is not there,
[ 386.64– 389.76] the frontend have to constantly ask the back-end
[ 389.76– 392.12] whether there are some new notifications or not,
[ 392.12– 394.32] or whether the chat is there or not.
[ 394.32– 397.32] But once the channel is maintained through WebSockets,
[ 397.36– 400.76] it is easy to navigate message from back-end to frontend
[ 400.76– 402.44] and frontend to back-end as well.
[ 402.44– 404.92] With this, also if you have played quizzes
[ 404.92– 407.72] on our Telescope platform only, the Telescope channel,
[ 407.72– 409.80] in which you may see an application
[ 409.80– 413.16] which Davin Sir presents in order to share the quiz with you all,
[ 413.16– 416.28] you use that application in order to give the responses.
[ 416.28– 419.20] Now those responses or the marks are calculated
[ 419.20– 420.96] based on the response time
[ 420.96– 422.96] and the correctness of the answer.
[ 422.96– 426.76] Now those connections are also maintained through WebSockets.
[ 426.76– 428.68] That's why you see many notifications
[ 428.68– 430.64] or some GIF or something something.
[ 430.64– 432.12] So this is about WebSocket.
[ 432.12– 434.32] And with this I would like to conclude this session
[ 434.32– 436.68] because it is going to be a long session
[ 436.68– 439.72] and it is better to understand these things in parts.
[ 439.72– 444.28] So these are the most used five type of APIs,
[ 444.28– 445.48] which we have.
[ 445.48– 447.76] Now in order to understand them briefly,
[ 447.76– 450.92] in the next video I'm going to talk about RESTful APIs,
[ 450.92– 453.44] in which we will discuss the various aspects
[ 453.44– 456.28] or the parts of the APIs
[ 456.28– 458.48] and also see what are the recommendations
[ 458.48– 460.28] and usage of those APIs.
