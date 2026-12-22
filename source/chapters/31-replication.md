# Replication

Slug: `31-replication`
Range: 03:23:25 → 03:24:39

[   0.00–   3.36] to cater each and every request with their specific database.
[   3.36–   8.08] We are going to cover both of these topics but for now let's talk about replication.
[   8.08–  12.72] So we have understood the replication basically means keeping the copy of data and why are
[  12.72–  13.72] we doing this?
[  13.72–  15.64] Why are we making copies?
[  15.64–  20.68] The first point is we are avoiding or improving our single point of failure issue.
[  20.68–  23.84] We don't want our database to fail and our system to collapse.
[  23.84–  27.88] We want some other database at that time so that our system will be working.
[  27.88–  30.68] The other reason of this is availability.
[  30.68–  35.56] By having data into multiple databases our availability as a system can increase.
[  35.56–  40.36] We can have different data centers and it will increase our performance.
[  40.36–  45.12] Also as we discussed if we talk about different localities or different regions of area we
[  45.12–  49.56] are increasing the performance by adding particular database into that site.
[  49.56–  53.88] So that will keep the data close to our server and will be retrieved faster and
[  53.88–  58.20] also with all this we are eventually increasing our read throughput.
[  58.20–  64.20] So suppose with a single database we were catering maybe 10,000 requests per second.
[  64.20–  68.92] Now with two databases of same storage and data we can cater two times of the previous
[  68.92–  69.92] one.
[  69.92–  72.28] So this is how the read throughput will also increase.
[  72.28–  76.88] So after understanding what replication is and why do we use it let's talk about
[  76.88–  78.44] how can we achieve replication.
