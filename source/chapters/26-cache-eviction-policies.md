# Cache Eviction Policies

Slug: `26-cache-eviction-policies`
Range: 02:47:10 → 02:53:14

[   0.00–   5.28] our databases. So this way it is going to handle million of requests and status updates at
[   5.28–  11.12] a particular time. So up to now we have understood that how do we handle the data into our cache
[  11.12–  17.16] but we have only added the data we haven't deleted the data. So now let's understand
[  17.16–  21.56] the cache eviction policies through which we are going to remove the data which is
[  21.56–  26.88] not used by our cache. Here I am writing policies here we can easily use strategies
[  26.88–  32.20] I just wanted to sound a little different so that's why I added policies just for
[  32.20–  39.20] fun you may say. So the first policy basically is LRU. LRU basically stands
[  39.20–  48.12] for Least Recent Used. So as the name suggests Least Recent Used that means
[  48.12–  54.12] the data which is not used recently will be evicted from our cache. Suppose
[  54.12–  63.12] Apple launches a new iPhone which is 17 Pro Max updated something something very
[  63.12–  68.84] acronyms synonyms of Pro Max ultra something and now everyone is keep
[  68.84–  76.04] looking for 17 Pro no one is in today's time looking for 11. So that means 11 is
[  76.04–  81.56] a stale data which was used earlier by our cache maybe but in today's time we
[  81.56–  86.80] don't need to store that information into our cache because a very few clicks were
[  86.80–  91.80] there who are still searching for 11. Now with this let's talk about the second
[  91.80–  99.20] policy which is MRU the exact opposite of LRU. There we were saying Least here
[  99.20– 104.20] we will say most recent used. So here we are going to delete the data which is
[ 104.20– 108.72] most recently used. This sound a bit strange right why do we delete something
[ 108.76– 113.60] which is most recently used but if you think about it let's say you are surfing
[ 113.60– 118.48] through any commerce application and you already apply a particular coupon. So in
[ 118.48– 122.96] that case we don't need that particular coupon into our cache right so we will
[ 122.96– 127.32] directly remove that. Also if you think about it we have streaming
[ 127.32– 132.12] applications for example let's say this YouTube only. So in YouTube's the
[ 132.12– 137.08] streaming normally happens in sections when you are watching any video let's say
[ 137.08– 143.44] you have watched the video till here at this point this data gets loaded and you
[ 143.44– 148.76] may see a white line moving forward which denotes that the data up to that
[ 148.76– 153.48] point is loaded right now. Let's say currently we are at this point and this
[ 153.48– 157.92] data is already loaded. Now at this point we don't need the previous video
[ 157.92– 164.08] information this can easily be deleted from our cache at least because in
[ 164.08– 169.20] this case the chances of me going back into the video is very slow. So that's
[ 169.20– 173.84] where we remove the most recently used data. So I hope you are getting all the
[ 173.84– 180.68] points. The next part the next eviction policy is LFU. LFU basically stands
[ 180.68– 186.56] for least frequently used. So LFU basically means the data which is not
[ 186.56– 191.80] frequently used will be evicted from our cache. What does that mean? Let's say
[ 191.84– 199.12] today I opened any e-com application and search for plan. Also I am a gadget guy I
[ 199.12– 205.92] basically purchase a lot of gadgets. So suppose I have a history of seeing any
[ 205.92– 211.68] secondary screen also. With that I also purchase a lot of clothes. So clothes
[ 211.68– 216.52] section is also there. Now between these three I keep on seeing about the
[ 216.52– 221.28] secondary screen and I keep on seeing the clothes in one or the other manner
[ 221.76– 227.88] but the plan search I only did once. Maybe I saw some YouTube video or liked
[ 227.88– 233.08] some plant into some Instagram story of others. Only at that time I thought of
[ 233.08– 238.40] purchasing a plant and after that I didn't think about it again. So that
[ 238.40– 243.40] means the plant is the least frequently used terms for my search history of that
[ 243.40– 247.92] e-commerce applications. So now whenever we are going to evict any data it is
[ 247.96– 253.08] going to be this. So this is another strategy where we remove the least
[ 253.08– 259.40] frequently used data from our cache. After LFU we have two standard ways of
[ 259.40– 264.64] handling cache data or removing the cache data. The first strategy is FIFO.
[ 264.64– 269.64] We all know about it. FIFO basically stands for first in first out.
[ 269.64– 274.64] Suppose we have assigned 180 MB to our cache and we don't want to
[ 274.64– 280.20] exceed this limit. Now whenever we are trying to add any value and if we
[ 280.20– 284.24] have reached our limit first data which we are going to remove is the
[ 284.24– 287.48] first data which we entered into the cache without thinking about
[ 287.48– 291.20] anything without thinking about frequency without thinking about how
[ 291.20– 295.72] recently they are being used. We will simply remove the first added
[ 295.72– 299.52] data from our cache. And with this we have the last eviction policy
[ 299.52– 305.96] which is LFU. LFU basically stands for last in first out. You may think of a
[ 305.96– 310.52] stack kind of situation here right? Where the last object which is inserted
[ 310.52– 316.00] will be evicted first. So this is how LFU works. So in this what we will do
[ 316.00– 321.56] again we have 180 MB memory and here we I have written bytes. Here it is
[ 321.56– 326.24] bits. Don't worry about that it doesn't matter. Now in that 180 MB
[ 326.28– 331.20] memory I don't want to store any other information. So what information will I
[ 331.20– 336.88] remove? I'll remove the most recent information which I added. Okay. So maybe
[ 336.88– 342.48] this information which is added first will be there for the longest time and
[ 342.48– 348.76] we will keep on removing this or this or this information in order to have more
[ 348.76– 353.20] space for the added information. So this is about LFU and FIFO. I have not
[ 353.36– 359.20] added any application areas for LFU and FIFO both. I want you to explore this a bit
[ 359.20– 363.60] and tell me in the comments. And with this we have understood about caches,
[ 363.60– 369.60] their eviction policies and how do we add the data into our cache. I hope you all get it.
