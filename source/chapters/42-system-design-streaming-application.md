# System Design of Streaming Application

Slug: `42-system-design-streaming-application`
Range: 04:42:50 → 05:05:25

[   0.00–   3.50] So this is all about monitoring our APIs and machine.
[   3.50–   6.04] Now, let me give you a quick recap of all the things
[   6.04–   8.00] which we have discussed so far.
[   8.00–   9.80] We have discussed about system design,
[   9.80–  11.16] what is system design,
[  11.16–  13.76] what are the different components of system design.
[  13.76–  15.84] Then we have discussed about data intensive
[  15.84–  18.30] and compute intensive applications,
[  18.30–  21.40] then functionality and non-forms strategy requirements,
[  21.40–  23.52] what is DNS, APIs.
[  23.52–  26.00] We have also understood REST APIs in details.
[  26.00–  31.36] After that, we move on to DB, our SQL and no SQL DB with detail.
[  31.36–  34.40] Also cache and the strategies of eviction
[  34.40–  36.72] as well as how to restore the data in cache.
[  36.72–  39.50] We have completed all the cache part very extensively
[  39.50–  42.56] so that we don't get any issues afterwards.
[  42.56–  45.36] We have also covered load balancing and load balancer
[  45.36–  48.56] in which we have talked about how a load balancer acts
[  48.56–  51.20] as a mediator between the coming request
[  51.20–  53.40] and the request which bans to server.
[  53.40–  57.20] Also, it works as an orchestration between different servers
[  57.20–  59.84] and take care of each and everyone's health.
[  59.84–  62.56] With that, we have covered various forms of replication,
[  62.56–  66.30] partitioning, ultimately one of the most important theorems
[  66.30–  69.64] which we are going to cover in each and every interview
[  69.64–  71.10] that is CAP Theorem,
[  71.10–  73.96] whether you will choose availability over consistency
[  73.96–  75.44] or vice versa.
[  75.44–  78.50] After CAP Theorem, we have covered message queues,
[  78.50–  81.36] fault tolerance, and then we had a brief discussion
[  81.36–  84.26] about monitoring and observability also.
[  84.26–  87.56] So with all these topics, now we are ready
[  87.56–  90.46] to give any interview or to design
[  90.46–  93.02] any system design component which we want to.
[  93.02–  95.42] We have a solid foundation now.
[  95.42–  97.90] Now we can design any system.
[  97.90– 100.60] So congratulations, you have unlocked a new trick,
[ 100.60– 103.66] a new component, a new system in your resume
[ 103.66– 105.20] in your abilities.
[ 105.20– 108.26] Also, if you feel like I have missed any point
[ 108.26– 110.96] or any topic, please mention that in the comment.
[ 110.96– 114.36] I may make a video of it in the coming days.
[ 114.36– 117.12] With this, let's move to the last part of our video
[ 117.12– 119.66] which is designing a system.
[ 119.66– 122.82] So whenever you appear in an interview of system design
[ 122.82– 125.36] or maybe you will design a system by yourself,
[ 125.36– 128.12] it is very important to think out loud.
[ 128.12– 130.90] So you have to take your decisions very specifically.
[ 130.90– 133.02] No one is looking for the perfect solution,
[ 133.02– 136.32] but everyone here is looking for what are the trade-offs
[ 136.32– 138.80] you make, what are the components you use.
[ 138.80– 141.40] Also, when I'm talking about components,
[ 141.40– 143.24] whenever you are using a component,
[ 143.24– 146.96] it is very important that you use it for the right reasons.
[ 146.96– 149.24] Just because you know about all the components,
[ 149.24– 151.84] it is not recommended to add all the components
[ 151.84– 153.04] into our system.
[ 153.04– 155.88] Because remember, every component you add
[ 155.88– 158.74] will add the costing of your system also.
[ 158.74– 160.74] So we have to use the component
[ 160.74– 163.34] and design the system very efficiently
[ 163.34– 166.28] so that it can be cost efficient as well as work
[ 166.28– 169.28] efficiently to solve our purpose.
[ 169.28– 173.48] So for now, let's design a video streaming application.
[ 173.48– 175.96] So see, we already have a lot of applications.
[ 175.96– 178.32] We have YouTube for streaming.
[ 178.32– 182.88] We also have, let's say, Hotstar, Netflix, Prime.
[ 182.88– 184.88] Also, if we talk about streaming applications,
[ 184.88– 188.44] we can also say GMeat is also a streaming application
[ 188.44– 191.52] because we can do the live streaming.
[ 191.52– 194.48] We can call it a Zoom call or a GMeat also.
[ 194.52– 196.68] So Zoom can also come into this category
[ 196.68– 200.48] where we stream our video live to other members.
[ 200.48– 203.32] So a call is basically also an example
[ 203.32– 204.80] of a streaming application.
[ 204.80– 207.32] Now with this, we can also use LMS
[ 207.32– 210.32] or any other software for streaming our data.
[ 210.32– 211.96] We can have more applications.
[ 211.96– 215.12] I'm just jotting this down so that you get the idea
[ 215.12– 217.56] of the applications which use streaming.
[ 217.56– 219.76] Now before starting, it is very important
[ 219.76– 221.24] to jot down the requirements.
[ 221.24– 225.72] So for our video, we doesn't care about user login.
[ 225.72– 230.20] We don't care about their reviews and maybe rating also.
[ 230.20– 232.88] We don't care about any other operation,
[ 232.88– 236.72] but we only need to know how a video basically
[ 236.72– 241.80] process from one system to finally our client system.
[ 241.80– 245.12] This is what we need to know in this particular example.
[ 245.12– 247.72] Now, whenever you appear on an interview also,
[ 247.72– 250.24] it is very important to jot down the requirement
[ 250.24– 253.52] because let's say they give you an example of designing
[ 253.52– 255.88] any software like Netflix.
[ 255.88– 257.92] You need to know what are the features
[ 257.92– 260.08] the interviewer is interested in.
[ 260.08– 262.80] With that, while creating your systems also,
[ 262.80– 265.68] you need to know specifically what you are designing
[ 265.68– 268.36] because you may be designing an entire LMS,
[ 268.36– 272.32] but for that moment, you need to pick feature by feature
[ 272.32– 274.96] and design each component and at the end,
[ 274.96– 278.32] maybe collect all the findings and create a system.
[ 278.36– 280.76] This is how every system is built.
[ 280.76– 284.24] Now here, we only are talking about this process
[ 284.24– 287.12] of getting a video to our client system
[ 287.12– 289.84] from any server or from any other source.
[ 289.84– 292.68] Okay, so let's start from very basic.
[ 292.68– 294.28] What is a video?
[ 294.28– 297.64] A video is nothing but a collection of different images,
[ 297.64– 301.56] we can say and with this, we also have some audio here.
[ 301.56– 304.20] So different images are combined with audio
[ 304.20– 305.96] to create a video.
[ 305.96– 307.84] So in order to calculate different images,
[ 307.84– 310.72] we can see FPS or frame per second,
[ 310.72– 313.52] we can have 30 or 60.
[ 313.52– 314.84] These two things are available.
[ 314.84– 318.08] Also, we can use 120 or 240 if they are available.
[ 318.08– 320.48] I'm not that sure about it, but yeah,
[ 320.48– 324.68] these two frame rates are quite common in our day-to-day life.
[ 324.68– 328.08] So what does it mean to have 30 and 60 FPS?
[ 328.08– 332.48] Basically, in one second, if we are using 30 FPS,
[ 332.48– 336.40] our video will be divided into 30 images.
[ 336.40– 339.20] And if we are using 60, for one second,
[ 339.20– 341.84] it will be divided into 60 images.
[ 341.84– 345.56] So that means the size of 60 FPS will be more
[ 345.56– 347.96] than that of a 30 FPS video.
[ 347.96– 350.56] But if we talk about the video smoothness,
[ 350.56– 354.32] also the 60 FPS video will be more smoother
[ 354.32– 356.24] than our 30 FPS video.
[ 356.24– 359.32] Now with this, let's stick to 30 FPS thing.
[ 359.32– 362.76] Let's say a size of a normal video,
[ 363.52– 367.00] like I am recording a video in 30 FPS right now,
[ 367.00– 370.40] my recording, let's say went for one hour,
[ 370.40– 372.68] and for the one hour recording video,
[ 372.68– 377.48] the size of my recording is basically around 2 GB.
[ 377.48– 380.04] So if, let's say you are watching this video,
[ 380.04– 383.64] and if you want to download the entire video
[ 383.64– 385.48] in this start before playing,
[ 385.48– 388.40] and then you play, what will happen?
[ 388.40– 390.96] It will add latency to our system,
[ 391.00– 394.52] because downloading 2 GB will take time for sure.
[ 394.52– 396.40] Also, you have to see buffer,
[ 396.40– 399.68] and let's say you downloaded all the 2 GBs of content
[ 399.68– 402.64] into your system just to see a particular section,
[ 402.64– 404.80] or maybe you see the first 10 second of the video
[ 404.80– 405.84] and didn't like it.
[ 405.84– 408.40] So you've wasted your internet and storage.
[ 408.40– 411.40] So this is not a good option to download 2 GB
[ 411.40– 413.76] entirely first hand and then see a video.
[ 413.76– 415.68] It is completely waste of time.
[ 415.68– 417.56] So we have to think about something else.
[ 417.56– 420.64] So the thing is here we have to use some network,
[ 420.64– 423.08] which is suitable for our system.
[ 423.08– 426.32] So in order to process information in video or images form,
[ 426.32– 428.32] we normally go for TCP,
[ 428.32– 432.12] because TCP maintains a sequence of things.
[ 432.12– 433.44] Why do we need sequence?
[ 433.44– 434.60] Let's see in a bit.
[ 434.60– 437.60] So in TCP we have 2 protocols.
[ 437.60– 440.80] One is RTMP, which is real-time messaging protocol,
[ 440.80– 442.56] and the other one is RTSP,
[ 442.56– 444.96] which is real-time streaming protocols.
[ 444.96– 447.16] Both of these protocols basically help us
[ 447.16– 450.52] in order to stream a particular video to our device.
[ 450.56– 452.24] Now what this protocol does is,
[ 452.24– 454.24] let's say we have a complete video here,
[ 454.24– 458.24] it is going to divide our video into different chunks
[ 458.24– 459.84] called as segments.
[ 459.84– 462.24] And our client machine or the server
[ 462.24– 463.76] from which we are watching
[ 463.76– 467.12] is going to pull these segments one by one.
[ 467.12– 470.12] Now in message queues we have talked about pull and push.
[ 470.12– 471.64] This time I'm saying pull.
[ 471.64– 472.96] So just connect the dots.
[ 472.96– 475.44] Keep connecting the dots where I'm saying things, okay?
[ 475.44– 478.24] So this is going to pull our segments one by one
[ 478.24– 480.04] based on the network.
[ 480.04– 482.28] Now we'll come to this part in a bit.
[ 482.28– 484.32] So this will solve our issues.
[ 484.32– 486.52] This will give us a low latency
[ 486.52– 488.84] because we don't have to download the entire video.
[ 488.84– 490.60] We can download some segments also.
[ 490.60– 494.52] With this we'll now be able to stream in a much better way.
[ 494.52– 496.16] And it will be more efficient
[ 496.16– 497.76] than downloading the entire video,
[ 497.76– 501.64] which was consuming our resources and network bandwidth.
[ 501.64– 504.48] Now this time we have to only download some segments
[ 504.48– 507.16] which is going to be more efficient
[ 507.16– 510.76] because this time we are downloading in parts.
[ 510.76– 512.52] So suppose we are watching one video,
[ 512.52– 514.32] first 10 seconds is over
[ 514.32– 516.52] and now we don't want to watch the entire video.
[ 516.52– 518.72] So maybe some or the other sections
[ 518.72– 520.80] will be pre-downloaded for us
[ 520.80– 523.56] so that if we go ahead we don't see buffer,
[ 523.56– 526.00] but we don't have to download the entire video,
[ 526.00– 527.92] which will save us a lot of space
[ 527.92– 530.40] and not of network bandwidth as well.
[ 530.40– 533.76] Now with FPS we also have one more factor
[ 533.80– 537.72] which changed the game entirely, which is resolution.
[ 537.72– 540.72] With videos we have different resolutions, right?
[ 540.72– 543.68] We can use 4K, we can use HD,
[ 543.68– 546.68] we can use maybe 720p,
[ 546.68– 551.68] we can use 480 or 240 or even 144p.
[ 552.04– 554.32] Even 64p was an option, I'm not sure
[ 554.32– 556.48] whether our video will be able to render
[ 556.48– 558.72] in that quality or not.
[ 558.72– 561.24] Like way before when I was in school,
[ 561.28– 563.72] maybe I saw that after that I didn't.
[ 563.72– 566.04] So yeah, these are all the resolutions
[ 566.04– 568.24] on which we can see our video.
[ 568.24– 570.96] 4K will obviously have better quality
[ 570.96– 575.52] and 144p is going to have bad quality.
[ 575.52– 577.60] But why are we talking about resolutions
[ 577.60– 582.32] is even if let's say we are streaming a 4K video,
[ 582.32– 585.72] which I already said for one hour video
[ 585.72– 588.84] we need to store it in 2GB space.
[ 588.84– 591.48] Suppose we divide this into multiple segments
[ 591.48– 596.48] for each second, then one second will be 0.57 MB.
[ 596.48– 598.88] Now this looks small but is a huge size
[ 598.88– 600.00] if we talk about network.
[ 600.00– 601.92] What if we have a poor network?
[ 601.92– 603.32] What if we are traveling?
[ 603.32– 605.72] So our network is keep on fluctuating
[ 605.72– 606.92] on a different level.
[ 606.92– 609.12] Also if we sit by working on our office
[ 609.12– 613.20] or on system, our networks keep on fluctuating as well.
[ 613.20– 615.52] So that means we are not going to have
[ 615.52– 618.80] a common bandwidth throughout our video viewing experience.
[ 618.84– 622.64] So our network will keep on increasing and decreasing.
[ 622.64– 624.76] So we have to take care of that also.
[ 624.76– 628.16] Let's say I record videos in HD only
[ 628.16– 630.76] and if I start recording in 4K,
[ 630.76– 634.80] that means the size of 2GB can become big, right?
[ 634.80– 637.28] The 2GB can go to 4GB.
[ 637.28– 639.44] Maybe I use multi-cam setups.
[ 639.44– 643.56] At that time the 4GB can also go up to 8GB maybe.
[ 643.56– 646.72] Also in my videos I'm not doing much activity.
[ 646.72– 648.24] The frames are pretty still.
[ 648.24– 651.04] Only my hand movements can be shown once in a while.
[ 651.04– 652.08] I'm sitting still.
[ 652.08– 654.00] I'm just facing the camera or the screen
[ 654.00– 655.52] and not doing much activities.
[ 655.52– 658.20] Also the screen you are seeing is black
[ 658.20– 659.60] on which I'm writing in white.
[ 659.60– 661.64] So there are no colors also.
[ 661.64– 664.44] So this is pretty easy video to see.
[ 664.44– 666.60] But if I start recording outside
[ 666.60– 669.24] or maybe I start recording any action sequence,
[ 669.24– 673.28] so in that case the size can also get to 16GB
[ 673.28– 676.12] for the same 4K video of 1 hour.
[ 676.16– 679.28] So this size can also be increased to 4 times.
[ 679.28– 681.44] So that will be around 4MB.
[ 681.44– 683.36] So the issue here is
[ 683.36– 686.76] for even one second video we are using 4MB.
[ 686.76– 689.04] And if our network is not that good,
[ 689.04– 693.16] we are still going to see buffer or face loading issues.
[ 693.16– 696.28] Which is going to basically ruin the experience of our viewer
[ 696.28– 698.48] and they will leave the application.
[ 698.48– 701.04] This is not what we want entirely, right?
[ 701.04– 702.60] So we have to do something about it.
[ 702.60– 704.04] Also if we think about it,
[ 704.04– 706.32] there are different screens on which you work on.
[ 706.32– 708.64] We may be watching something on TV.
[ 708.64– 711.28] We may be using our laptop screen.
[ 711.28– 713.52] Also we can use our mobile screen.
[ 713.52– 715.00] Maybe our watch as well.
[ 715.00– 717.08] Maybe we are seeing it on iPad.
[ 717.08– 720.80] We don't want 4K qualities in all of them, right?
[ 720.80– 722.32] Let's say we are watching on watch.
[ 722.32– 724.28] We don't want 4K.
[ 724.28– 727.20] Maybe on watch, 480 works fine.
[ 727.20– 730.56] And also on iPad also I don't think 4K is required.
[ 730.56– 733.64] Maybe we can show them in HD and it will be enough.
[ 733.68– 736.00] On TV, we basically require 4K
[ 736.00– 738.32] like we don't have to compromise here.
[ 738.32– 742.36] But on laptop also we can switch between HD and 4K.
[ 742.36– 743.00] We can choose.
[ 743.00– 744.60] We can pick based on the requirement
[ 744.60– 747.72] or based on the configuration, based on the network also.
[ 747.72– 751.20] On mobile also we can work pretty well with HD.
[ 751.20– 753.04] We don't need 4K here as well.
[ 753.04– 754.92] So that means not only network,
[ 754.92– 756.92] but based on our screen size,
[ 756.92– 759.52] we can change the resolution of our video.
[ 759.52– 761.16] So why are we changing?
[ 761.20– 764.20] Because it is going to reduce the size of our segment
[ 764.20– 767.56] and the lesser the size, the faster it will be to show.
[ 767.56– 769.36] So in order to maintain streaming,
[ 769.36– 773.32] we have one mechanism which is adaptive bitrate streaming.
[ 773.32– 774.92] What it basically conveys is,
[ 774.92– 778.92] let's say you start watching a video on 300 mbps.
[ 778.92– 780.92] And your networks keep on fluctuating.
[ 780.92– 784.16] Maybe it went down till 10 mbps.
[ 784.16– 785.72] So when the network fluctuates,
[ 785.72– 788.52] we can't download with the same consistency.
[ 788.52– 790.24] And if we are not able to download
[ 790.24– 791.56] with the same consistency,
[ 791.56– 794.96] there is high chance of seeing the buffer icon.
[ 794.96– 796.80] And we don't want that.
[ 796.80– 799.00] So in order to achieve this, what can we do?
[ 799.00– 803.28] We have a source video of 4K, right?
[ 803.28– 806.80] We have to divide this video into different segments
[ 806.80– 807.92] that we know.
[ 807.92– 810.24] Also we have to divide those segments
[ 810.24– 812.08] into different qualities.
[ 812.08– 814.56] So for example, this 4K video
[ 814.56– 817.72] is divided into 10 segments of 4K quality.
[ 817.72– 820.20] But now also we have to divide these segments
[ 820.20– 823.36] into more configurations, the lower configurations.
[ 823.36– 826.84] Now our basic resolutions and segments are ready.
[ 826.84– 831.28] Now let's see in real time how our function really works.
[ 831.28– 833.36] So let's say here we have our client
[ 833.36– 836.48] who is watching something on our desktop screen.
[ 836.48– 840.56] In starting, the network connection was 300 mbps.
[ 840.56– 843.64] So we start showing them the 4K video.
[ 843.64– 847.80] So it sees segment one, maybe segment two also we watch.
[ 847.84– 851.36] And then the network drops to 10 mbps.
[ 851.36– 854.04] So at this point, maybe this is already loaded
[ 854.04– 856.20] into their system in the form of cache.
[ 856.20– 859.16] So they can still see this section into 4K.
[ 859.16– 861.96] But after that, we need to load the data again.
[ 861.96– 864.96] And the network is now at 10 mbps.
[ 864.96– 867.16] So we can't load the 4K data.
[ 867.16– 868.32] What we'll do?
[ 868.32– 870.92] We will load the lower configuration data.
[ 870.92– 874.84] Maybe according to this, we will pick 48pp.
[ 874.84– 877.32] So we'll start downloading this data.
[ 877.36– 882.16] And once the network restores to maybe 300 or 150 mbps,
[ 882.16– 885.36] we'll start switching our configurations accordingly.
[ 885.36– 888.88] So we can go to 1080p as well.
[ 888.88– 892.24] And if it then drops to 50 mbps,
[ 892.24– 894.88] we can still give them 720p.
[ 894.88– 899.84] And at the end, if network basically restores to 300 mbps,
[ 899.84– 903.56] we can show them the last segment in 4K again.
[ 903.60– 908.00] So this is how any YouTube or any other stream basically works.
[ 908.00– 911.56] They will keep switching our quality based on our network bandwidth
[ 911.56– 916.04] because we are mostly seeing that entire video on a single screen.
[ 916.04– 919.92] And based on our network, they will keep switching the qualities.
[ 919.92– 923.08] And we see the entire video into one go.
[ 923.08– 925.24] Without seeing the much difference there,
[ 925.24– 928.56] because normally the network doesn't drop so drastically,
[ 928.56– 931.04] we just keep these segments in order to show them
[ 931.04– 932.84] into different devices.
[ 932.84– 936.20] If you pay attention in most of the streaming applications
[ 936.20– 939.52] where you are seeing the video, in the side corner,
[ 939.52– 942.72] you also see a segment where you can switch your configurations
[ 942.72– 943.44] again.
[ 943.44– 947.96] You can choose between auto, maybe HD,
[ 947.96– 950.40] or maybe they will directly use the configuration that
[ 950.40– 955.20] is 720p or 48pp, something like this.
[ 955.20– 956.68] So you can choose between them.
[ 956.68– 959.32] And if you choose auto, they are going
[ 959.32– 962.44] to perform this orchestration or this game
[ 962.44– 964.28] while you watch the entire video.
[ 964.28– 965.88] So what did we see here?
[ 965.88– 969.56] If the network throughput, that means our network speed,
[ 969.56– 973.64] is greater than the bit rate of the downloaded segment,
[ 973.64– 976.96] that means we have downloaded in a lower quality.
[ 976.96– 979.84] And now network is greater than that.
[ 979.84– 984.24] So we can now switch to a better quality.
[ 984.24– 986.68] Similarly, if the network throughput
[ 986.68– 992.72] is less than the bit rate of downloaded segment,
[ 992.72– 994.76] so in this case what we will do?
[ 994.76– 998.00] We will switch down the quality of our video.
[ 998.00– 999.88] So after getting all this knowledge,
[ 999.88–1002.80] after discussing all these things with your interviewer
[1002.80–1006.76] or with your team, then you start deciding what components
[1006.76–1009.00] we use in your system design.
[1009.00–1011.08] Now the path is very clear.
[1011.08–1014.84] We need to store the current data or the actual data
[1014.84–1015.80] somewhere.
[1015.80–1020.04] Maybe this is our CDN where the actual data or the actual video
[1020.04–1022.28] is uploaded and it is uploaded from where?
[1022.28–1023.56] From any server.
[1023.56–1025.84] Now from here, we need to create the segments.
[1025.84–1029.84] So that means we need to give this data to a service which
[1029.84–1031.88] can basically transform our video.
[1031.88–1032.92] So we can name that.
[1032.92–1035.92] We can say it is a transformation service.
[1035.92–1040.44] Now after this, we have to send the segments to our queue.
[1040.44–1042.24] We can use priority queue here.
[1042.24–1044.40] So we can create a queue.
[1044.40–1045.96] And why we are using priority queue?
[1045.96–1047.40] You need to answer yourself.
[1047.40–1051.16] Now from this message queue, our system
[1051.16–1054.48] is going to use the services of downgrading each and every
[1054.48–1055.44] quality.
[1055.44–1058.36] So we use worker term here.
[1058.36–1061.60] Worker is basically used in order to denote another service.
[1061.60–1066.56] So we may be using worker one for downgrading it to HD.
[1066.56–1070.04] Also we can use worker two for maybe downgrading it
[1070.04–1073.00] to 720p and so forth.
[1073.00–1075.00] So after working with these revolutions,
[1075.00–1078.28] again we need a message queue to store the results
[1078.28–1079.32] into segments.
[1079.32–1081.64] And again, we need a priority queue here.
[1081.64–1084.04] OK, with this, we will send this request
[1084.04–1086.76] to a distributed CDN kind of services
[1086.76–1090.84] from where it can go into different part of our servers.
[1090.84–1092.76] So if someone is watching from India,
[1092.76–1095.56] they can access the data from this server
[1095.56–1097.68] and they can watch it from US server
[1097.68–1100.48] and the other servers are for other regions.
[1100.48–1102.96] Now by doing this, we have completed
[1102.96–1106.48] the entire system design of our video streaming application.
[1106.48–1109.28] And from the server, eventually we
[1109.28–1112.40] are going to access it on a client machine on which
[1112.40–1115.20] our user is going to watch their video.
[1115.20–1116.84] So now after creating this diagram,
[1116.84–1119.32] let's also do some maths.
[1119.32–1123.24] Let's say our source video is of 50gb
[1123.24–1125.48] and it is of 20 minutes.
[1125.48–1128.08] So it is a high quality video, maybe 4k,
[1128.08–1130.16] and it is having 60 FPS.
[1130.20–1132.32] So that's why the size is too big.
[1132.32–1135.20] So this is we are taking as an average size of the video
[1135.20–1136.64] which we are going to stream.
[1136.64–1138.68] Maybe we are streaming an entire match.
[1138.68–1141.80] So this is the size which we are going for a 20 minute video.
[1141.80–1145.08] Now let's decide how many segments can we divide it to.
[1145.08–1146.96] So I'm doing an easy maths.
[1146.96–1151.28] So 20 minutes multiplied by 60
[1151.28–1153.28] that will convert it into seconds.
[1153.28–1157.20] So it will be 1, 2, 0, 0 seconds.
[1157.20–1159.68] And also I am making the segments also equal.
[1159.68–1163.28] So that means 1, 2, 0, 0 segments as well.
[1163.28–1166.32] Also with this, let's talk about different resolutions.
[1166.32–1169.44] So let's say 4k is of 50gb
[1169.44–1171.84] which will be divided by our segment.
[1171.84–1174.76] So here the size of our segment is too large, right?
[1174.76–1176.48] Because it is a 4k video.
[1176.48–1179.28] Maybe we can divide it into more segments.
[1179.28–1181.88] So but for this example, let's stick to it.
[1181.88–1185.12] Let's say our 1080 pixel video.
[1185.12–1187.32] Let it be for 20gb
[1187.36–1190.44] and again we are going to divide it by 1200.
[1190.44–1193.80] It is going to be again 16.6mb.
[1193.80–1196.52] With this, let me write all the resolutions.
[1196.52–1198.68] Now this is what the calculation looks like
[1198.68–1201.80] if we divide it for each segment for each resolution.
[1201.80–1204.32] For 720 it will be 8.3mb.
[1204.32–1207.12] For 480 it will be 4.17.
[1207.12–1210.16] And for 250 it will be 2.08mb.
[1210.16–1212.52] That means if we combine them all
[1212.52–1217.08] it is going to be 72.65mb approximately.
[1217.12–1220.76] So that means the size of one segment of our video
[1220.76–1224.32] is going to be 72mb which is too huge I feel.
[1224.32–1227.24] So maybe we can divide it into further segments.
[1227.24–1231.72] But for now this is going to be the size of our one segment.
[1231.72–1235.44] And accordingly we need to load the data into our stream.
[1235.44–1237.44] Also while calculating the size
[1237.44–1239.52] we should also take care of our user.
[1239.52–1243.76] That means we should know how many users are going to see the screen.
[1243.76–1246.80] So if the user count is let's say 100.
[1246.80–1250.84] We can use the same server or single server only right for 100 number.
[1250.84–1255.08] If we count this it will come down to 87.5GB.
[1255.08–1260.60] So we can store 87.5GB into a single server
[1260.60–1265.16] and from which these 100 users can view our streaming easily.
[1265.16–1270.60] What if the user changes from 100 users to 100,000 users?
[1270.60–1272.64] Now this will change our picture.
[1272.64–1274.64] Now this is where we will know
[1274.64–1279.52] that our one server is maybe not enough to cater so much requests.
[1279.52–1282.68] So we will divide our servers into two maybe.
[1282.68–1287.36] And based on the number of users we have to keep increasing the count of servers.
[1287.36–1289.36] Maybe we will use message queues.
[1289.36–1291.56] Maybe we will add some caching algorithms
[1291.56–1295.00] and all of this will be managed through our diagram.
[1295.00–1297.44] Here I have not used any caching.
[1297.44–1301.08] But we can use the caching on CDN level
[1301.08–1304.60] or we can use the cache on our browser level.
[1304.64–1307.56] Which is going to hold the segments of the coming part.
[1307.56–1309.44] So this is what the design look like.
[1309.44–1311.08] This is what the calculation is.
[1311.08–1316.64] And this is what is the logic behind the system design of my system
[1316.64–1322.08] which will stream our video to a 10000 or 100000 user.
[1322.08–1326.08] Now this diagram can be different in your case also.
[1326.08–1329.96] It is very possible that you will design a system better than me
[1329.96–1333.24] and it is also possible that you will see some other YouTube video
[1333.24–1337.40] who have designed the video better than me or maybe worse than me.
[1337.40–1341.28] So these designs are basically your practice.
[1341.28–1344.24] The more you practice the more you see other designs
[1344.24–1348.40] the more you read different papers your designs are going to improve.
[1348.40–1351.68] And more your design improves the quality of your system
[1351.68–1354.20] or your workflow increases with time.
[1354.20–1357.64] So with this I end the discussion of system design
