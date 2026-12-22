# Domain Name Service (DNS)

Slug: `12-domain-name-service`
Range: 00:56:17 → 01:00:45

[   0.00–   5.32] requirements that will help you and me also in order to understand that we are learning
[   5.32–   7.08] on a similar pace.
[   7.08–  10.04] How does our browser know which web page to hit?
[  10.04–  15.32] Do they know by domain name or do they get these things through IP addresses?
[  15.32–  16.32] Let's find out.
[  16.32–  22.56] So whenever on our browser or on our machine, whenever we write any address, let's say
[  22.56–  29.04] telescope.com, it is going to redirect us to the telescope page, which is our home
[  29.04–  33.28] page, maybe some banners here, maybe some courses section here.
[  33.28–  34.80] It is like this only.
[  34.80–  39.92] Now how do our browser figure out which page to show?
[  39.92–  44.20] Because as humans, we communicate through names, but systems don't communicate
[  44.20–  45.32] through names.
[  45.32–  50.32] In order to establish the communication between one system to another system, we need IP
[  50.32–  51.48] addresses.
[  51.48–  56.16] So that means there should be some place in between or some system in between our
[  56.16–  62.56] browser or our OS through which we are going to get the correct IP addresses of each and
[  62.56–  63.56] every site.
[  63.56–  69.24] So we will send telescope.com and in return we will get some IP addresses.
[  69.24–  71.08] So this can be the IP address of telescope.
[  71.08–  74.36] I am not exactly sure about the IP address, but yeah.
[  74.36–  76.76] Like this our DNS works.
[  76.76–  81.84] So DNS basically stands for domain name system.
[  81.84–  87.76] Domain means any specific URL or any specific domain, domain is this only telescope.com.
[  87.76–  93.16] There can be multiple domains telescope.net, google.com, facebook.com, whatsapp.com,
[  93.16–  96.28] dot web I think, but yeah, you get the point.
[  96.28–  99.28] These all things are domain and what is subdomain?
[  99.28– 106.32] If I write any subdomain, let's say docs.telescope.com or any other subdomain, let's say
[ 106.32– 111.80] course, so they both are subdomains of telescope.com, where telescope.com
[ 112.16– 118.12] acts as an umbrella and under which we can create multiple subdomains if and when required.
[ 118.12– 123.84] So these are the domain and subdomains, but mind it the machines, the computers doesn't
[ 123.84– 126.84] communicate with each other through these domain names.
[ 126.84– 129.08] So they need IP addresses.
[ 129.08– 133.16] Let's figure out ways on which our system can handle the IP addresses.
[ 133.16– 138.08] Let's say we are building a browser, why do we need DNS, why do we need another
[ 138.08– 141.40] system for maintaining the domains?
[ 141.40– 147.20] We can basically install or store all the domain name list on our browser only.
[ 147.20– 149.56] Now is this even possible?
[ 149.56– 154.88] Let's say if we have only 2 or 3 websites, maybe 10 websites, we can store their names,
[ 154.88– 156.48] even 100 also.
[ 156.48– 162.84] But the current number of domains which exist in our world is more than 350 million and
[ 162.84– 167.32] as a browser, browser doesn't know which sites I am going to use, whether I am going to
[ 167.32– 170.44] use Tagore, Flow1Day, NGEM and I the other.
[ 170.44– 176.32] So we can't store all the 350 plus domains into our browser, that will crash our system.
[ 176.32– 182.28] So two reasons because of which we can't store the entire domain list on our browser are
[ 182.28– 187.32] first thing is it will get heavier and to store such amount of information we need a
[ 187.32– 189.16] high storage browser.
[ 189.16– 191.96] So that will also impact the performance of the system.
[ 191.96– 197.28] Now the other point is what if the IP changes after some time?
[ 197.28– 203.12] What if let's say I am running an site Telesco.com, I have purchased my domain from
[ 203.12– 208.72] maybe GoDaddy and tomorrow I decide to discontinue my service from GoDaddy and I will move to
[ 208.72– 210.24] Google domains.
[ 210.24– 213.24] So I will purchase or renew the domain from there.
[ 213.24– 219.96] In that case my IP can be changed and if it restores I need to reassure that in all
[ 219.96– 224.96] the browsers where Telesco.com is running I need to update them, I need to send them
[ 224.96– 225.96] some updates.
[ 225.96– 230.88] But through this we can estimate that it can't be stored in one browser and also it can't
[ 230.88– 234.60] be stored in a single server also because it will also get heavier.
[ 234.60– 236.88] There are more than 350 million domains.
[ 236.88– 241.64] That means if we are going to store it in a tabular manner so here will be the domain
[ 241.64– 245.60] name and the corresponding IP addresses accordingly.
[ 245.60– 249.68] So here we will have any domain names such as Google.com and here we will have the
[ 249.68– 254.28] IP address 1.2.3.4 for example.
[ 254.28– 256.40] So by this we will create the entire list.
[ 256.40– 261.36] This is not possible for a single machine to handle because if that machine breaks then
[ 261.36– 264.68] the entire system the entire internet will break.
[ 264.68– 269.88] Anyone in the world will not be able to use any internet services or any web pages for
[ 269.88– 270.88] that matter.
[ 270.88– 274.16] No APIs will get because it all depends on the DNS.
