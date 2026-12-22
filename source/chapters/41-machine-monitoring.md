# Machine Monitoring

Slug: `41-machine-monitoring`
Range: 04:41:38 → 04:42:50

[   0.00–   5.64] for us now. So this is how we take care of latency of our system as well. So after APIs, let's
[   5.64–  11.24] talk about machine monitoring. By machine, I mean hardware, right? The factors of measuring
[  11.24–  16.72] how our hardware is are working. The first factor if we talk about it can be our CPU
[  16.72–  21.92] usage, like how much power has been consumed by that particular operation or that particular
[  21.92–  28.08] hardware while doing some particular operation. And if that usage basically exceeds any limit,
[  28.08–  33.72] let's say I'm taking an example of 75, maybe you can take 70, 90 accordingly, we should get
[  33.72–  40.88] an alert that your CPU usage is already attained a 75%. So you need to take care of the systems.
[  40.88–  46.32] Again the other thing can be memory usage. Let's say already we have consumed 90% of
[  46.32–  52.44] the memory. So we know now that our database will not be able to hold more values. So
[  52.44–  57.52] we need to immediately either scale our system or we need to see whether we are getting
[  57.52–  62.92] some error or not. Similarly, we have a lot of input-output operations as well. So we have to
[  62.92–  68.40] take care of disk IO operations as well as network also. In both of these cases,
[  68.40–  73.96] we can set the limit and once the limit is exceed, we can send alerts accordingly.
[  73.96–  76.96] So this is all about monitoring our APIs and
