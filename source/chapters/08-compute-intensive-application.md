# Compute Intensive Application

Slug: `08-compute-intensive-application`
Range: 00:43:03 → 00:48:18

[   0.00–   3.00] but the data movements between the components.
[   3.00–   5.48] Now this is all about data intensive applications.
[   5.48–   8.76] Let's now focus on the compute intensive applications.
[   8.76–  14.64] Now the compute intensive application is exactly opposite of a data intensive application.
[  14.64–  19.62] Here the amount of data which we are retrieving from databases are pretty much low but the
[  19.62–  22.84] calculations we need to perform are really heavy.
[  22.84–  28.64] So instead of putting our focus on database caching, replication, sharding maybe, we
[  28.64–  32.80] move our focus from there to CPU and GPUs.
[  32.80–  34.60] So let me write down the challenge now.
[  34.60–  41.92] So we can safely say that here our systems are compute bound or we can say CPU or GPU bound.
[  41.92–  43.88] Let me take some examples of this.
[  43.88–  48.24] The most common example can be image processing, video rendering.
[  48.24–  52.12] The machine learning model training can also be a good example of this.
[  52.12–  55.68] Also we can talk about simulation and cryptography.
[  55.68–  60.88] Now in all these examples the data which we are getting from the database are in a smaller
[  60.88–  62.28] level only.
[  62.28–  67.52] But the kind of processing we need to do in order to show these data to user is heavy.
[  67.52–  71.60] That's why they come under the category of compute intensive applications.
[  71.60–  75.44] Now let's discuss about the worries of a compute intensive application.
[  75.44–  80.32] The first worry is pretty simple that is how fast can we do the calculation or how
[  80.32–  82.20] fast can we compute?
[  82.20–  87.40] The second worry can be can we do something, some processes in parallel in order to show
[  87.40–  89.36] the data faster to the user?
[  89.36–  94.32] You may have seen a lot of systems in which in parallel the image is being processed and
[  94.32–  97.64] you are able to move further with the application.
[  97.64– 101.48] Let the image process and the meanwhile you are moving to the other features of the
[ 101.48– 102.48] application.
[ 102.48– 108.28] The next issue can be how can we reduce the computational cost?
[ 108.28– 114.48] And also as a system designer we can also think about can we use GPU instead of CPU?
[ 114.48– 119.92] So these are the common worries of a compute intensive application where the data is not
[ 119.92– 123.04] much but the processing is the king.
[ 123.04– 127.48] Let me also take a good example of a compute intensive application.
[ 127.48– 132.20] So in order to create a simulator machine it is very important for the simulator to
[ 132.20– 136.08] work exactly how the actual machine works.
[ 136.08– 142.24] So think about a scenario that our country is hiring a lot of pilots every year and we
[ 142.24– 148.36] can't spend too much on the actual aircraft when the pilot doesn't know how to ride it
[ 148.36– 150.24] or how to fly it.
[ 150.24– 156.12] In order to train them we need to give them simulators, machines and on which they train
[ 156.12– 159.68] themselves first and then sit on the actual plane.
[ 159.68– 164.72] So now in simulation machine our common worries or the task which we are going to have
[ 164.80– 167.56] is can we do anything in parallel again?
[ 167.56– 170.08] Can we use GPU instead of CPU?
[ 170.08– 172.92] Again how can we reduce the cost of our simulator?
[ 172.92– 178.96] Also we need to find a way to gather a lot of good algorithms in order to do the task
[ 178.96– 179.84] frequently.
[ 179.84– 183.92] Now at this point I think we are very clear on how our data intensive
[ 183.92– 188.96] applications are different from compute intensive applications and why we need to
[ 188.96– 194.64] put our focus on computation on different algorithms on GPU or CPU in order
[ 194.72– 199.44] to make a compute intensive application works because the data is very low and in data
[ 199.44– 204.64] intensive application if we start focusing on GPU and CPU there will not be any big
[ 204.64– 209.36] changes because the issue lies in the database, network calls, caching
[ 209.36– 212.16] algorithms or maybe server.
[ 212.16– 216.52] So in order to fix them we need to put our effort into the right category, into
[ 216.52– 220.96] the right components so that our application works seamlessly and why
[ 220.96– 226.16] this is important because if we put our efforts into the wrong components our
[ 226.16– 231.20] components are not free they are going to cost us money and if we put the money
[ 231.20– 235.68] in the wrong place and not getting any help in order to solve our issue
[ 235.68– 239.28] it is going to be a bad system design for the entire game.
[ 239.28– 243.36] Now when we talk about data intensive or compute intensive applications
[ 243.36– 247.44] we often think that these two are very separate applications but in today's
[ 247.44– 252.80] time we live in the environment of multiple applications and each application
[ 252.80– 257.92] performs multiple tasks so that means our data intensiveness or the compute
[ 257.92– 262.16] intensiveness of the application can also depend on the feature we are working in.
[ 262.16– 264.56] For example we have YouTube right.
[ 264.56– 268.56] YouTube is data intensive for serving the videos.
[ 268.56– 272.72] There are a lot of videos in YouTube environment and you get the videos
[ 272.72– 278.40] and we can say that it is compute intensive when it comes to the recommendation
[ 278.40– 283.28] because in order to get the recommendations we have to get what you are watching right now.
[ 283.28– 287.92] So I think it is pretty sorted now that in order to fix a particular issue
[ 287.92– 292.96] you need to first think whether the issue which we are facing is compute intensive
[ 292.96– 296.96] or data intensive and then you get into the components and fix that.
[ 296.96– 300.80] There is a trick to understand whether the feature is data intensive or
[ 300.80– 305.44] compute intensive that is if the time is lost in data movement
[ 305.44– 310.72] probably it is data intensive application or if the time is lost in the computation
[ 310.72– 314.40] it is probably a compute intensive feature or the task.
[ 314.40– 319.12] This one distinction saves you a lot of money, time and complex.
