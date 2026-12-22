# Fault/Error

Slug: `38-fault-error`
Range: 04:27:32 → 04:34:39

[   0.00–   5.68] And with this we have covered about message queues. Now let's talk about faults. Whenever we think
[   5.68–  10.96] about faults or errors, we basically while building any system or while building any
[  10.96–  15.76] software as well, we have to take care of each and every fault and error. Now while studying
[  15.76–  20.48] system design, we have encountered very components and we know what the complexity
[  20.48–  26.24] our software also holds. So let's talk about faults and errors. So our faults or errors
[  26.24–  33.36] can be called as in any condition, if our system is not responding in a way it should respond,
[  33.36–  39.68] that means we have some issue or some fault or some error with our system. We can easily categorize
[  39.68–  45.44] them into three categories. The first category is hardware. So hardware faults are basically
[  45.44–  51.52] belongs to our server. Maybe we are using databases so DB can also crash. We are using
[  51.52–  56.64] message queues, we are using each and every components and every component can fail our system
[  56.64–  63.12] if this stops working. So this hardware issue or hardware fault is our first type and the nature
[  63.12–  70.00] of our hardware failures is it can be random, right? Like our system can fail entirely anytime.
[  70.00–  75.44] There can be various reasons of its failure. We can have like a disk is for or something out of
[  75.52–  82.24] memory issue or let's say our server is down. We also use network cables so maybe they are damaged,
[  82.24–  86.96] maybe there is an issue with the power supply, maybe one or the other node is not configured
[  86.96–  93.20] correctly or maybe it is experiencing some spike in request so it is down because of overheating.
[  93.20–  98.00] Also we are using databases so database can also be compromised, right? These all things
[  98.00– 103.36] are basically the fault of our hardware. We do have some control over it like we can pass some
[ 103.36– 110.16] alerts whenever we are sensing any risk out of them but they are like inevitable. Whenever a
[ 110.16– 117.28] hardware fails it mostly fails abruptly. That's why we use multiple systems in databases as well
[ 117.28– 122.64] and in terms of servers as well so that if any server crashes or any databases goes down
[ 123.36– 128.80] we can use our system by using the other database or other server maybe. So this is what
[ 128.80– 135.04] the hardware issue is. Now let's talk about the second category of our issues which is
[ 135.04– 141.20] software issue. Now software issue can be caused through anything. Maybe the code which we are
[ 141.20– 146.88] working on is written badly, maybe we have forgot to handle any exception or anything,
[ 146.88– 151.84] maybe while testing our application we tested all of the cases but there are some edge cases
[ 151.84– 156.96] which comes to our picture when the user actually uses the application. So there can be some
[ 156.96– 162.88] edge cases. Also while coding in microservices or using APIs we also configure them into our
[ 162.88– 168.64] configurations. Maybe there can be some issue with the configuration itself that our system
[ 168.64– 173.28] stops responding or maybe not responding in a way which it should be responding.
[ 173.28– 177.52] Other than that we can have some deployment issues as well. There can be some issues
[ 177.52– 181.68] with the development environment and the production environment mismatch so something is
[ 181.68– 186.16] working on production but not working on our development or vice versa. These things
[ 186.16– 190.64] come on a day to day basis in the life of software developers. So don't worry about this but we have
[ 190.64– 196.32] to take care of this and this is our software issue or software fault we can say. With this if I
[ 196.32– 202.32] have to write any other thing one of the major pain points can be merge requests. So let's say
[ 202.32– 208.56] two developers working on similar feature or same file parallely and when the code compiles of
[ 208.56– 213.92] both of them we need to thoroughly test both of the functionalities so that it doesn't break down
[ 214.00– 219.44] each other on the production or on staging or on any environment. So this is one of the most
[ 219.44– 224.72] pain point thing of any developer. Other than that our software fault or software issue can be
[ 224.72– 230.64] let's say our requests are taking too much time so the performance is also something which
[ 230.64– 236.00] software should take care of but the good and the bad thing about software issues is that it
[ 236.00– 241.36] is not random. There has to be something in the configuration or code file which we can
[ 241.36– 247.28] find out and solve that issue. Also this is not random this is a good thing so that we can find
[ 247.28– 253.36] out the issue but with not random it is also deterministic which means by following the
[ 253.36– 260.00] same steps we can get that proper error again and again and if that error is not fixed sooner
[ 260.00– 266.40] that can basically break our system or give a bad experience to our users. So we need to fix
[ 266.40– 272.80] software issues very carefully and ASAP. Now the third fault is not really a fault
[ 272.80– 277.60] but it comes into the category of fault and is considered the most important
[ 277.60– 284.16] faults in our system which is human fault. We know that every human is unpredictable and we
[ 284.16– 289.36] don't have any control over ourselves we can do basically anything so this kind of
[ 289.36– 296.96] issue or error can cause untreatably. Why? Because humans are considered to be most unreliable
[ 296.96– 301.84] components of software development among all. Every component whenever they are
[ 301.84– 308.40] failing or not working give us an alert beforehand but with humans it is sometimes possible
[ 308.40– 313.36] sometimes not possible based on the value of that particular developer or anyone attached to
[ 313.36– 318.32] the software development cycle. But with saying these all things about developers or humans
[ 318.32– 324.56] we also need to know that it is one of the most powerful component or person in the software
[ 324.56– 330.64] development life cycle. If human stops working nothing is going to work even if the code is
[ 330.64– 336.72] written by AI agents or AI anything cloud open AI or any other open source it is still
[ 337.28– 343.68] needs to be rectified by human only because we need some accountability over that code because
[ 343.68– 349.44] that code is going to build a product which is going to be used by humans only. So we need human in
[ 349.44– 355.68] between all these processes so this is one of the most powerful thing that means that makes us
[ 355.68– 360.80] responsible for handling the code even more. So these are the three categories in which we divide
[ 360.80– 367.28] our faults normally into the software issue the hardware issue and the human fault or human
[ 367.28– 373.04] error. Human issues can be solved by having good behavior or not doing the bandage fixes or
[ 373.12– 379.52] quick fixes in the wrong manner but going deep into the system and fixing the thing entirely for each
[ 379.52– 386.00] and every area. Also by software issues we should not write bad code, handle exceptions properly,
[ 386.00– 391.04] see the edge cases, maybe do testing thoroughly of each and every component every time you make
[ 391.04– 396.00] a build. It can be solved right also deployment issues can be solved if you configure each
[ 396.00– 400.96] and every environment variable carefully. There can be other configurations for databases or for
[ 400.96– 406.48] other APIs which can be configured on development environment as well in order to replicate that
[ 406.48– 411.44] issue and eventually solve it. Now if we talk about hardware, hardware are something which we
[ 411.44– 418.40] don't have any control on. So if any hardware is going down it is mostly unpredictable. So this
[ 418.40– 423.84] is also a danger point that's why we have to scale our system in order to handle the system
[ 423.84– 428.24] perfectly or in a better manner. So this is all about faults and
