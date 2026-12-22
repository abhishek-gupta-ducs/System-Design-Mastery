# Replication Algorithms

Slug: `32-replication-algorithms`
Range: 03:24:39 → 03:44:26

[   0.00–   6.80] can we achieve replication? So, we are going to talk about three algorithms. The first algorithm is
[   6.80–  13.92] single leader replication. That means there will be a database which will be our leader
[  13.92–  19.12] and from the leader only we will replicate the data to other follower nodes or follower data
[  19.12–  26.00] centers. Suppose there is any user who is maybe updating their profile picture and when they are
[  26.00–  31.52] updating their profile picture the request from our client basically moves to a server
[  31.52–  37.68] and from server we are only sending that request to our leader only. We don't directly communicate to
[  37.68–  43.12] our followers because it is the leader who is going to then replicate our data to followers.
[  43.12–  48.96] So, every request will go to our leader to be specific every right request will go to our leader
[  48.96–  54.24] and then the data will be replicated to our followers. This is how a single leader approach
[  54.80–  62.00] let's understand this through another background. This is our user maybe this is our leader and we
[  62.00–  68.80] have our F1 follower database and follower 2. Assume this as a timeline okay. Now what we are going
[  68.80–  75.60] to do suppose at this point the user is requesting to update the profile picture and this request
[  75.60–  82.00] will eventually go to our leader node and once the request is taken care by leader they will
[  82.08–  88.24] send the same request to our follower nodes as well. Follower node 1 maybe it is taking longer time
[  88.24–  94.96] because it is far so at this point the request went to follower 1 and follower 2. At this point
[  94.96– 101.92] two things can happen. First thing is if the calls from leader node to follower node are async
[ 101.92– 108.08] in that case leader will do its work and update the user that the task is done and in the back
[ 108.16– 114.88] processes the follower nodes can continue updating the profile picture and will eventually update our
[ 114.88– 120.16] leader that the task is done. This type of request where leader updates the user directly after
[ 120.16– 125.76] updating the data without getting the acknowledgement from these follower nodes is called async
[ 125.76– 131.84] operation. Async basically means once the request is catered by a leader it will directly
[ 131.84– 137.44] update our user and in the back end it will also share the same request for follower 1 and
[ 137.44– 142.96] follower 2 node to perform the same task and update our leader in the back end. In this case
[ 142.96– 148.96] even if our f1 fails to update f2 fails to update on anything went wrong with these other nodes the
[ 148.96– 154.40] leader have already given the confirmation to our user. So the task is done and eventually
[ 154.40– 160.56] when the nodes are recovered these operations will be performed again on f1 and f2 to keep the
[ 160.56– 165.60] sync alive. After async let's also talk about sync approach where the user updates the profile
[ 165.60– 172.48] picture the request basically carried by our leader and it sends the update request to our
[ 172.48– 180.08] follower nodes as well f1 and f2 and the leader in this case will not give any confirmation until
[ 180.08– 188.64] it get the okay response from both of our followers. So this gives okay and again this gives okay.
[ 188.64– 194.96] Once it get confirmation from both of these follower nodes then only our database is going to
[ 194.96– 200.64] update our server and eventually our user that the task is done. So this kind of approach is called
[ 200.64– 207.20] sync approach where the leader will provide the same operations to be performed by f1 and f2.
[ 207.20– 213.60] It will wait for the responses and once the response is taken then only it will update the user.
[ 213.60– 219.04] So this is going to take a lot of time because our databases can be placed into multiple places
[ 219.04– 223.36] there can be two follower nodes as we have mentioned here or more. So in that case
[ 223.44– 229.36] our time will increase and eventually it will update the user after getting the confirmation from
[ 229.36– 234.96] each and every follower. Now let's talk about advantages and disadvantages of both of these
[ 234.96– 240.24] approaches. If we talk about synchronized approach sync approach the advantage is all of
[ 240.24– 246.16] the followers will always have the updated values. The other advantage of sync can be even if our
[ 246.16– 251.76] leader fails. It will be easier to select another leader because every node we know
[ 251.76– 257.84] have the current updated data. So it will be easy to migrate our leader to any of the follower nodes
[ 257.84– 264.72] maybe follower 1 maybe follower 2. The disadvantages will be it is going to take a longer time and
[ 264.72– 270.80] also after getting any request our leader is waiting for the responses from other follower nodes.
[ 271.36– 276.48] It is going to block that particular resource and other operations on that particular resource
[ 276.64– 282.64] also be blocked because of our asset principles right and because of these two disadvantages
[ 282.64– 288.48] we can say that the sync operation here while replication is an impractical approach.
[ 288.48– 293.60] Any leader can't wait for all the followers to update them first and then they will update the
[ 293.60– 300.08] user. So we always prefer async approach here. In async approach as we can see clearly
[ 300.08– 305.76] no resources are blocked right and the responses will also be faster and if we talk about
[ 305.76– 313.52] disadvantages we are basically trading off our consistency that means our data will be mismatched.
[ 313.52– 320.32] Suppose if a user is updating any data to leader node and leader provides the response to user our
[ 320.32– 326.96] user will assume that the task is done. So even if they read from any other follower nodes the data
[ 326.96– 332.16] should be reflected and in the async approach it is very possible that if user is trying to access
[ 332.16– 338.88] the data and it get connected to any follower nodes it will see the stale data which is eventually going
[ 338.88– 343.36] to update by our leader but currently they are seeing the stale data. So this is the issue
[ 343.36– 349.28] in our async approach. Now before moving to the other algorithms let's first talk about how can we
[ 349.28– 356.08] add a new follower. So let's say we already have a system where we have a leader and we have maybe
[ 356.08– 363.28] follower 1 and follower 2 already in our system. Now we need to add our follower 3. How can we add it?
[ 363.28– 370.24] Now in order to add a new node into our system we need to perform some operations. Our follower 3
[ 370.24– 377.04] will also need to have all the data which our leader have. So for that what we do we create
[ 377.04– 383.68] snapshot of the data from leader or maybe we can create it from follower as well but we need to
[ 383.68– 390.00] make sure that if we are picking follower 2 in order to do the replication we will again need to use
[ 390.00– 397.20] f2 only to update the data. Let's say the current time is 12.55 pm and we are taking the snapshot
[ 397.20– 406.80] of f1 or f2 at this point. So that means whatever the state of our f2 is at this 12.55 pm we are
[ 406.80– 413.52] only capturing the current state of that particular database and we are that dumping it into our
[ 413.52– 421.12] new node which is f3. Now this process is going to take time for sure. So this is our snapshot 1
[ 421.12– 429.52] which is at 255. So this will contain the entire state of our f2 node. Now what will happen again
[ 429.52– 436.48] is suppose the replication process took 2 hours or 3 hours maybe because the data is huge and
[ 436.48– 443.76] everything. Now we need to know what changes did the f2 went through in this 2 and 3 hours. So in
[ 443.76– 448.48] that case what we will do we will again take the snapshot but this time we don't have to capture
[ 448.48– 454.32] the entire state. We only need to capture the difference between the snapshot and the current
[ 454.32– 461.60] time. So we will create another snapshot which will include the changes from 12.55 to current
[ 461.60– 467.28] time and finally we are going to dump this data also in f3. Once we get to know that the f3 is
[ 467.28– 474.16] completely in sync with f2 and f2 is already in sync with leader we will make the connections of
[ 474.16– 480.08] leader to our f3 also and with this we will have a new follower node into our system
[ 480.08– 485.36] with all the updated data. After this what happens if the leader only fails let's say
[ 485.36– 493.52] we are having this topology again leader f1 and f2 again we have some databases linking
[ 493.52– 499.92] the replication process is working fine then suddenly our leader fails. In this case we need
[ 499.92– 506.32] to elect a new leader. Now how will we elect? Basically we will take care of two factors.
[ 506.32– 512.72] The first factor is which of these f1 and f2 have the latest information. So we can take
[ 512.72– 518.40] care of that by seeing the timestamp of the latest update. So whichever we will see we will pick from
[ 518.40– 526.40] f1 and f2 and we will see which one is updated recently and the second step is we need to update
[ 526.40– 533.92] f1 to become a leader and our f2 to see f1 as a leader now. So this is the process of
[ 533.92– 538.80] electing a new leader when the leader goes down. With this you may have also heard these terms
[ 538.88– 545.84] like fs image or maybe edit logs. These things are highly used in the replication process.
[ 545.84– 552.32] fs image basically contains the full metadata snapshot and edit logs is used to update the
[ 552.32– 558.72] current changes. So these both are also used while doing the replication and while choosing the new
[ 558.72– 564.48] leader or adding a new follower these two things are also helpful. Now that we understand how to
[ 564.48– 569.76] add new leader, how to add new follower, how to take care of things. Let's move to our second
[ 569.76– 575.60] algorithm which is multi-leader algorithm. So as the name suggests it is having multiple leaders
[ 575.60– 582.16] instead of one. So that means there is a possibility that every data center be it ds1 and ds2 will
[ 582.16– 589.52] have their bunch of leaders and followers. So maybe for ds1 we have this leader and we have
[ 589.52– 597.36] follower like f1 here. Also here we have another leader and follower. So for ds2 the leader is
[ 598.00– 604.64] l2 and for ds1 the leader is l. Now what is going to happen? Let's say the user is maintaining
[ 604.64– 611.68] their records through ds1. So every record which ds1 handles will eventually first go to their leader
[ 611.68– 617.36] and then the leader will update their nodes. With this now leader also needs to update
[ 617.36– 623.12] the other leader into other data centers and then this leader is going to update these nodes.
[ 623.12– 629.20] This is how the process flows and similarly if any request is being made to this data center too,
[ 629.20– 635.68] our leader too is going to update their followers and also will send some query to other leader
[ 635.68– 641.76] to update the leader as well as their followers. So this is how a multi-leader replication works
[ 641.76– 647.28] where the leader will not communicate to each and every nodes but it will communicate to leader
[ 647.28– 653.04] nodes and maybe their follower nodes. So this is going to increase our performance.
[ 653.76– 659.52] Also we have multiple leaders that means even if a leader node breaks we can use the other
[ 659.52– 665.20] leaders to update the other nodes. So we have more tolerance to threats. Now since we have two
[ 665.20– 670.80] leaders we can also perform collaborative operations like they can be working on the same
[ 670.80– 676.48] file. Now we can work on the same Google file, same Google sheet, those kind of operation also we can
[ 676.48– 681.84] perform because one request will not block that resource and the two requests can eventually
[ 681.84– 686.56] work simultaneously. Now when we are saying that both of these resources are going to
[ 686.56– 691.92] perform actions on a similar table or single data that is going to increase our chances of
[ 691.92– 697.12] conflicts. Let me explain it through another diagram. Let's say this is user 1, this is
[ 697.20– 702.64] leader 1, here we have leader 2 and then we have another user. Let me create the timelines again.
[ 702.64– 710.00] Let's say user 1 and user 2 both working on the same file which is named as A. Now user 1
[ 710.00– 717.68] wants to rename that file to B and user 2 want to rename that file to maybe C. Now these both
[ 717.68– 723.52] will eventually hit their request to their particular leaders and based on the async
[ 723.52– 730.32] approaches we have seen our leaders can eventually give the okay response to our users that okay it
[ 730.32– 737.04] is renamed and here also it can give the response that okay it is renamed. So these two users will
[ 737.04– 742.40] see two different data. This is not possible and also our leader is going to communicate with
[ 742.40– 748.64] each other. So this will send the request to update the data with C and also this
[ 748.64– 754.80] leader will also send the same request to update it to B. Now this is the conflict and how do we
[ 754.80– 760.48] resolve it? Basically there are three ways of resolving it. The first way of resolving is the
[ 760.48– 766.40] last write when. So that is this write is performed let's say at this point and this
[ 766.40– 773.52] write is performed at this point. So as this operation is performed later so that means
[ 773.52– 781.04] our L2 needs to update our file to C. So eventually the file name will be C. This is our first approach.
[ 781.04– 786.48] The second approach here is while working with different leaders we assign some IDs to each and
[ 786.48– 795.36] every leader. Suppose leader 1 have ID 10 and leader 2 have ID 11. Now based on the ID we can decide
[ 795.36– 801.44] which leader is more powerful and which leader we have to follow. Ultimately if leader 2 is
[ 801.44– 806.88] of higher ID that means we have to follow leader 2 and now it doesn't matter if the last write was
[ 806.88– 814.16] performed by L1 or L2 it is going to update it with the value of L2 only. So here instead of the
[ 814.16– 820.96] last write we are going to focus on the ID. So we can say replica with higher ID wins.
[ 821.68– 827.12] Replica is nothing but a replication like every node which have the replica of content can be
[ 827.12– 832.96] called replica. So we can write leader also here. Okay no issues. The third approach basically is the
[ 832.96– 839.04] approach which we also see sometimes on Git when we try to solve merge requests. So the same approach
[ 839.04– 843.60] is used by the replication processes as well. So whenever there are conflicting situations
[ 843.60– 849.44] our leaders or any other nodes are not going to solve it. In this case we will prompt our user
[ 850.08– 855.52] directly that the file name is being changed to C and the last change which you have made
[ 855.52– 861.52] was B. So do you want to keep the current changes or do you want to update it to C? It is up to
[ 861.52– 868.24] user. So in this case we need to add the application logic to basically pass our conflict to the users
[ 868.24– 876.32] and eventually user will update it. After this the third algorithm is leader less replication.
[ 876.32– 882.32] So in this replication we don't assign a specific leader to any data center or to any other node.
[ 882.32– 888.56] We don't have any kind of leader in this leader less replication as the name suggests correctly.
[ 888.56– 895.28] So here what do we do? Here let's say we have any client here. So he is our user and now we have
[ 895.28– 901.68] some databases. Let's say this is our node 1, this is our node 2, this is our node 3. So these are
[ 901.68– 908.72] the three databases onto which our data needs to be replicated. So this time whenever our user
[ 908.72– 914.96] request for any update let's say again this user is updating the profile picture but this time the
[ 914.96– 921.92] request basically goes to all of the nodes and eventually all will update the data and provides
[ 921.92– 928.32] a okay response to the user. Here the thing is in other applications where we had a leader
[ 928.32– 933.28] we can basically rely on that leader replica and based on the response which we get from leader
[ 933.28– 937.28] we can eventually decide that whether the operation is performed correctly or not.
[ 937.36– 944.08] But here we don't have any leader. So what can we do? Do we wait for all the replicas to answer us and
[ 944.08– 949.28] at this point we update our user or there is some other method. Let's talk about that in a bit but
[ 949.28– 956.00] before that let's jot down some points. So the first point here is we don't have any leader
[ 956.00– 962.56] here. So here we are bound to send our queries to more than one replicas, right? More than one
[ 962.56– 970.40] nodes. So every query when I say every query I mean both read as well as write queries. We'll go to
[ 970.40– 977.52] multiple nodes and then collaboratively we will get the response. When I say read also that means
[ 977.52– 982.32] let's say in this database only if there is some other user who is also trying to access some
[ 982.32– 989.20] values and while accessing some values the user can use this replica at this point or this replica
[ 989.20– 996.16] at this point or this replica at this point. In all of these three scenarios the user is going to get
[ 996.16–1002.08] different values. So here the user will get updated profile and from here they will get the stale data.
[1002.08–1007.36] So based on multiple entries we have to decide whether to give this user updated data or the
[1007.36–1012.00] stale data. So this is our struggle with this kind of replication but apart from the struggles
[1012.00–1017.76] which we see here most of the applications in databases use this setup. It is used by various
[1017.76–1024.24] applications like Amazon Dynamo, React, Cassandra, VM all of these use leaderless application. So now
[1024.24–1029.68] the only issue is should we wait for each and every node to give us confirmation so that we can
[1029.68–1035.52] proceed to tell any user any response or is there any other way? So as you may have guessed
[1035.52–1041.52] definitely we can't wait for this long. There is a way. That way is basically term as quorum.
[1041.52–1047.12] So in quorum what do we do? Suppose we have total number of nodes as three. We denote them by
[1047.12–1055.84] n and for reading we have to use more than half of the total nodes. So it should be more than n by 2.
[1055.84–1061.76] Again for writing we should get the confirmation from more than the half nodes. This way we maintain
[1061.76–1068.08] the quorum and we will get the responses which we want for. So in the same example if I redraw it
[1068.08–1073.92] suppose the user is again going to update any information so updating profile picture again
[1073.92–1080.24] maybe and the request went like this for first node for second node maybe the network is faster here
[1080.24–1086.80] and for the third node. Now this is the time each node took in order to perform the operation.
[1086.80–1092.72] So here we don't have to wait for this response because we already got the responses from more
[1092.72–1098.80] than the half of the nodes. So we can easily say that profile picture is updated. So here we
[1098.80–1105.04] can confirm that the operation of updating profile picture is done again if a new user appears here
[1105.04–1111.92] and the user is trying to access the value. So it can basically sends a read operation from these
[1111.92–1117.84] all nodes maybe at this point maybe at this point. Suppose this point gives a result here then this
[1117.84–1123.20] point also gives a result here. So in these two responses the user is getting different values
[1123.20–1127.60] because this is giving them stale data and this is giving them updated data because the
[1127.60–1133.12] updation is already done here. So in this case there are various other mechanisms also you can go
[1133.12–1138.24] for timestamp or they can go for any other mechanisms but let's say they don't go for any
[1138.24–1143.60] other mechanism there is one more mechanism here where that is if the requests are equal
[1143.60–1148.80] and we are still getting the different data we will consider the third request and response
[1148.80–1155.12] and then again calculate the results. So here we are getting updated value from two of the nodes
[1155.12–1160.80] and we are getting stale value from one of them. So we will move ahead with the updated value and this
[1160.80–1167.68] user will get the updated profile picture. So there can be various ways of solving these conflicts
[1167.68–1172.96] but the thing is ultimately the user don't have to wait for each and every response.
[1172.96–1177.04] This is a special case where half of the nodes are saying that things are done and half are
[1177.04–1182.40] saying things are not done. We don't have three servers also we have more than 10 or 12 servers
[1182.40–1187.92] in a large system. So this case becomes a rare case. So yeah this is all about the replication which we
[1187.92–1188.40] need to
