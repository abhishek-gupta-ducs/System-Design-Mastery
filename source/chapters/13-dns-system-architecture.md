# DNS System Architecture

Slug: `13-dns-system-architecture`
Range: 01:00:45 → 01:08:25

[   0.00–   2.56] because it all depends on the DNS.
[   2.56–   5.56] So one thing is sure, we need a certain kind of system
[   5.56–   7.48] in order to fulfill this requirement.
[   7.48–  10.44] That's why we have one of the most beautifully designed
[  10.44–  12.00] system DNS.
[  12.00–  13.60] Let's start from the high level.
[  13.60–  16.56] So this is our machine, which is going to use
[  16.56–  18.44] some internet service provider.
[  18.44–  20.32] And under this service provider,
[  20.32–  22.84] we have something called as DNS resolver.
[  22.84–  26.08] So this DNS resolver is responsible for us
[  26.08–  28.86] to getting the correct IP of any websites
[  28.86–  31.70] or any domain which we are trying to process.
[  31.70–  33.42] In order to understand this clearly,
[  33.42–  35.90] let me take this and put it aside
[  35.90–  39.70] so that I can draw more things onto our screen.
[  39.70–  42.70] So the first call it is going to make
[  42.70–  44.94] is to our root server.
[  44.94–  49.78] Now there are 13 root servers in this entire world.
[  49.78–  51.82] That means there are 30 companies
[  51.82–  55.94] who own 13 web servers in this entire world.
[  55.94–  57.50] They are not physically 13,
[  57.50–  59.54] but they are categorized into 13.
[  59.54–  61.86] So that means out of these 13,
[  61.86–  64.50] we are going to hit one of them and get the response.
[  64.50–  67.98] These root servers are typically named from A to M,
[  67.98–  68.82] like this.
[  68.82–  71.14] Again, from this A to M,
[  71.14–  73.58] they are owned from various companies.
[  73.58–  76.02] So you can see the complete list of the root servers
[  76.02–  79.18] with the companies which own that root servers.
[  79.18–  81.50] On the screen, you don't have to remember all of them.
[  81.50–  83.42] You just have to see and understand
[  83.42–  85.38] that these aren't the service providers
[  85.38–  86.98] or the root servers
[  86.98–  89.26] from which we are going to get some information
[  89.26–  91.74] in order to process our domain.
[  91.74–  93.78] Now let's come back to the screen.
[  93.78–  96.78] As discussed, we were searching for telescu.com.
[  96.78–  99.18] Also, I can remove this now.
[  99.18– 101.78] Now when we are searching for telescu.com,
[ 101.78– 104.70] the root server doesn't know anything about telescu.com,
[ 104.70– 107.30] but it knows about the TLDs,
[ 107.30– 110.10] which are top-level domains.
[ 110.10– 111.78] What is top-level domain?
[ 111.78– 114.50] If I talk about .com,
[ 114.50– 116.38] this is our top-level domain.
[ 116.38– 121.38] .com, .net, .gov, .in, .uk, .us, .education, maybe, .edu,
[ 124.78– 125.98] we use them.
[ 125.98– 129.46] These all domains are the top-level domains of any website.
[ 129.46– 132.82] So that means if we need to find out where telescu.com is,
[ 132.82– 134.98] we first need to know which server
[ 134.98– 137.06] is handling all the .coms.
[ 137.06– 138.74] So in order to do that,
[ 138.74– 141.54] our root server will give the response
[ 142.30– 144.58] that you can go to one of the TLDs,
[ 144.58– 148.30] which is handling the top-level domain for .com.
[ 148.30– 151.18] And the root server will return the IP address of that.
[ 151.18– 152.70] Maybe this is the IP address,
[ 152.70– 157.14] and from now we know that we are going to hit any TLD,
[ 157.14– 160.34] top-level domain, for our .com.
[ 160.34– 162.34] Now from this TLD,
[ 162.34– 165.18] we are again not going to get the complete IP address
[ 165.18– 166.18] of the site.
[ 166.18– 168.70] We are going to get the proper server,
[ 168.70– 172.06] or the name server, or the authoritative servers,
[ 172.06– 176.06] which are managing all the IP addresses for our domains.
[ 176.06– 177.74] Let's say this is the IP address
[ 177.74– 179.90] of our authoritative name server.
[ 179.90– 182.94] And from this we are going to make another call,
[ 182.94– 185.58] which are our authoritative name servers.
[ 185.58– 188.50] And from here we are going to actually get
[ 188.50– 192.22] where our telescu.com resides, the IP address,
[ 192.22– 194.78] which was 1928, 3841.
[ 194.78– 198.22] And once this is captured through our browser,
[ 198.22– 200.90] the IP, then it is going to make the call
[ 200.90– 203.10] to telescu.com server,
[ 203.10– 204.82] and it is going to get the webpage,
[ 204.82– 206.30] which is desired for.
[ 206.30– 208.50] I get it, this can be little confusing as start,
[ 208.50– 210.82] so let me reiterate it for once.
[ 210.82– 213.18] So whenever we click on any site,
[ 213.18– 215.66] whenever we want to find any site,
[ 215.66– 217.58] let it be telescu.com.
[ 217.58– 220.70] It is first going to our service provider,
[ 220.70– 222.46] internet service provider.
[ 222.46– 225.74] Also you can see it can go through router,
[ 225.74– 228.50] and router can also have DNS resolver.
[ 228.50– 230.54] So from internet service provider,
[ 230.54– 232.54] which have DNS resolver,
[ 232.54– 236.42] this component is going to resolve all our queries for us.
[ 236.42– 240.30] And ultimately will give us a perfectly fine working
[ 240.30– 242.46] IP address for telescu.com
[ 242.46– 244.50] or any other site for that matter.
[ 244.50– 248.70] So the first step is it will go to the root servers.
[ 248.70– 250.18] What is root servers?
[ 250.18– 254.02] There are 13 companies who own these root servers,
[ 254.06– 257.38] who doesn't know the IP address of your site directly,
[ 257.38– 260.22] but knows with TLD to follow.
[ 260.22– 263.58] So from root server, it is going to check
[ 263.58– 267.26] what is your TLD, top-level domain,
[ 267.26– 269.54] and in this case it is.com.
[ 269.54– 271.06] Now as it is.com,
[ 271.06– 274.26] it is going to get the IP address of the TLD,
[ 274.26– 276.94] which is handling the.com domain.
[ 276.94– 278.50] So after this first call,
[ 278.50– 280.66] now we are going to call the TLD,
[ 280.66– 282.94] which we get from the root server,
[ 282.94– 284.66] and from this also,
[ 284.66– 287.66] we are not going to get the complete IP address of telescu,
[ 287.66– 291.46] we are going to get on which name server we are going to hit
[ 291.46– 295.02] to get the complete IP address of telescu.com.
[ 295.02– 296.74] So from here, we are going to get
[ 296.74– 299.34] the authoritative name servers IP.
[ 299.34– 301.86] And accordingly, we are going to hit our third
[ 301.86– 305.58] and final call to our authoritative name servers.
[ 305.58– 308.66] Our authoritative name servers are mostly
[ 308.66– 311.62] can be configured in GoDaddy or Hostinger
[ 311.62– 315.34] or any other service providers in your content application.
[ 315.34– 317.94] And from these authoritative name servers,
[ 317.94– 321.74] we are going to get the IP address of telescu.com.
[ 321.74– 324.26] Now, in order to click one side,
[ 324.26– 326.54] we have to do these three operations.
[ 326.54– 328.18] This can be heavy, right?
[ 328.18– 330.14] So this is only done first time.
[ 330.14– 332.66] And the next time when you click on anything,
[ 332.66– 335.86] it basically takes the value from cache.
[ 335.86– 338.86] Now cache can be stored in three locations here
[ 338.86– 340.98] or more than three if you think about it,
[ 340.98– 343.22] but three are definite locations.
[ 343.22– 347.58] The first is the DNS resolver can have the cache
[ 347.58– 349.54] to have all the common IP addresses
[ 349.54– 350.74] which we are going to take
[ 350.74– 354.58] or all the common domains which we are trying to hit.
[ 354.58– 356.02] It can store it here.
[ 356.02– 359.02] Also on our system, we have two things.
[ 359.02– 361.34] One is OS and one is browser.
[ 361.34– 362.50] In both of these areas,
[ 362.50– 365.90] we can basically add that domain and the IP address
[ 365.90– 368.50] in order to get the details fast.
[ 368.54– 371.14] So browser also maintain that cache OS level.
[ 371.14– 374.34] Also, we can basically maintain the cache.
[ 374.34– 376.86] And on our DNS resolver site,
[ 376.86– 378.50] also a cache is maintained
[ 378.50– 380.86] in order to get the details fast.
[ 380.86– 382.46] Now, when we are at this topic,
[ 382.46– 384.42] let me tell you about one more thing
[ 384.42– 386.70] that whenever we create domain name systems
[ 386.70– 389.18] like this docs or subdomains,
[ 389.18– 393.02] these all entirely creates a zone
[ 393.02– 395.26] in the authoritative name server.
[ 395.30– 399.22] That means telesco.com including all the subdomains.
[ 399.22– 402.86] So one zone can contain multiple domain list
[ 402.86– 406.02] which will include only the domain specifically
[ 406.02– 408.14] to that particular main domain.
[ 409.02– 412.62] And through this, it is easier to get to the main domain.
[ 412.62– 416.06] So in this case, whenever we are hitting the root server,
[ 416.06– 419.82] we are getting the IP of TLD again hitting the TLD,
[ 419.82– 422.70] getting the IP of authoritative name server.
[ 422.70– 424.54] And in authoritative name servers,
[ 424.54– 429.10] we can have different zones attached to different domains.
[ 429.10– 432.18] And in this zone, if it is telesco zone,
[ 432.18– 434.06] in that case, all the domains
[ 434.06– 437.14] which are associated with telesco.com will be here.
[ 437.14– 439.26] So if instead of telesco.com,
[ 439.26– 441.94] if we are hitting courses.telesco.com,
[ 441.94– 444.70] and from this, the authoritative name server
[ 444.70– 447.54] will get that this is our telesco zone.
[ 447.54– 448.78] And in telesco zone,
[ 448.78– 453.22] we will get the courses.telesco.com IP address also.
[ 453.22– 455.82] So yeah, this is it for DNS for now.
[ 455.82– 457.30] I hope you understand it.
[ 457.30– 459.34] If you get it, let me know in the comments.
[ 459.34– 461.98] If you have any queries also, let me know in the comments.
