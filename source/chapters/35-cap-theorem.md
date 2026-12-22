# CAP Theorem

Slug: `35-cap-theorem`
Range: 03:57:20 → 04:03:40

[   0.00–   3.84] So these are the ways of handling partitioning into our system.
[   3.84–   8.32] After understanding about partitioning, replication and load balancing,
[   8.32–  14.32] we now know that we need to segregate our data into multiple nodes in order to scale them.
[  14.32–  18.48] We can't scale them into a single database after an extent.
[  18.48–  23.44] So after understanding this, let's see what cap theorem basically says.
[  24.16–  29.12] Cap theorem is one of those theorems which we have to know whenever you think about trade-offs
[  29.20–  34.88] between capacity and availability. So first see what cap theorem really stands for.
[  34.88–  41.76] In cap theorem, there are three terms basically. C stands for consistency whereas A stands for
[  41.76–  48.24] availability and P stands for partition tolerance. So cap theorem basically states that you can
[  48.24–  54.56] only provide two of these three variables which means if we talk about consistency,
[  54.56–  59.76] what does it mean? Consistency basically means providing latest information to every user.
[  60.32–  66.08] So consistency stands for latest information. Now if we are providing latest information,
[  66.08–  71.60] let's see what it really means. Let's say this is our partition 1, this is our partition 2.
[  71.60–  79.20] Some data is updated on partition 1 and someone is reading that data immediately after the
[  79.20–  85.92] updation. So this updation from partition 1 and partition 2 will also take some time and at
[  85.92–  92.24] that time we basically show something like system is loading or data is loading kind of thing to
[  92.24–  98.16] user until the change is completed on P2. Then only we can show the latest data.
[  98.16– 103.60] So this means that we will trade off our availability of that particular information
[ 103.60– 109.12] for consistency. The second thing is availability. Availability basically states that we will
[ 109.28– 115.52] always respond to every request. Now what does this mean? In the same scenario,
[ 115.52– 122.56] if it is taking time to upload a data from P1 to P2 and while updating someone request in between,
[ 122.56– 128.80] so they will not see loading icon instead they will see the stale data. So this is what availability
[ 128.80– 134.56] means. Now third term which is partitioning. Partitioning we all know now we need to divide
[ 134.64– 140.88] our data into multiple nodes. Now with partition we can also see tolerance here. What does it mean?
[ 140.88– 148.48] Let's say there are some nodes attached or linked to each other. Now this is partition tolerant
[ 148.48– 155.20] when the network of this node is completely broken. So this can't be updated from any other method.
[ 155.20– 160.32] We can either wait to basically fix this partition connection and update the value
[ 160.32– 165.92] or we can keep it working to provide the information. But then the information we are going to provide is
[ 166.48– 172.40] going to be stale data. Why? Because the connections between this node and the other nodes are broken.
[ 172.40– 179.12] Now let's talk about the combinations one by one. So first combination is CA which means we are
[ 179.12– 184.40] saying that our data will be consistent and it will be available also. In this case we can't
[ 184.40– 189.92] provide the partitioning part because if we are saying that our data is consistent and available
[ 189.92– 196.16] that means we are maintaining a single database. We can't basically have two data centers or two
[ 196.16– 201.28] nodes and think about consistency and availability at the same time. Suppose we have updated any
[ 201.28– 207.52] data here it is going to take at least some fraction of time to update the data to other node. So
[ 207.52– 213.04] in that meantime if someone request about that particular data we can't decide basically whether
[ 213.04– 218.16] to show that data or not because if we show that data that means we are compromising our
[ 218.16– 223.68] consistency there and if we don't show that data and wait for the update that means we are compromising
[ 223.68– 229.52] with the availability. So this combination is only possible when we are working with a single
[ 229.52– 234.56] database or a single node. We can't do partitioning here. With this let's move to our second
[ 234.56– 241.68] combination which is CP. CP means we are choosing consistency over availability. So here we are
[ 241.68– 247.44] saying consistency and partitioning will be there but will be trade off availability.
[ 247.44– 252.80] Now we have understood this term let me take the example again these are our two nodes and the
[ 252.80– 258.40] partition happens basically the connection between these nodes break. Now this doesn't have the
[ 258.40– 264.40] updated value. Now when we are choosing consistency we have to let go of the availability. So we
[ 264.40– 270.56] are saying no request will be processed by this node until when until it gets updated with the
[ 270.56– 275.04] latest data. So this is what happens when we are working in a partition environment and choose
[ 275.04– 280.96] consistency over availability. That means the request which are calling this node will be redirected
[ 280.96– 286.24] to some other nodes which have the latest or consistent data. With this let's see the third
[ 286.24– 293.36] combination as well which is AP. In AP we are providing availability to every request right.
[ 293.36– 299.68] So we are providing availability with partitioning. So what is going to happen here when there are
[ 299.68– 306.48] two nodes and the partition tolerance happens that means this node doesn't have updated no updates.
[ 306.48– 311.52] At that time also because we have chosen availability over consistency we will keep
[ 311.52– 316.88] addressing the request by showing them the stale data and that means we are compromising
[ 316.88– 321.20] with consistency. So why are we learning this cap theorem. The cap theorem basically
[ 321.20– 326.72] states that you have to do some trade-offs in order to keep your application working.
[ 326.72– 332.24] Suppose we are working on Instagram. In Instagram the availability matters over consistency.
[ 332.24– 338.08] Suppose you have updated a video or a photo it doesn't matter for your followers to see that
[ 338.08– 343.68] photo immediately. They can wait for one or two seconds basically. So in Instagram we will be
[ 343.68– 349.92] following AP but in any application let's say banking application where each transaction
[ 350.00– 357.04] matters to us where each change matters to us. So if I have sent 100 rupees to any other account
[ 357.04– 362.72] the person will have to wait in order to process that transaction and after that only they will be
[ 362.72– 370.08] able to see. So here CP matters and for CA CA will be there if we have a single data.
[ 370.08– 375.52] That means for every small application CA can work but when the system scales we don't have
[ 375.60– 380.96] an option to pick CA. That's when we have to choose between consistency and availability.
[ 380.96– 383.20] So this is what cap theorem is. I hope
