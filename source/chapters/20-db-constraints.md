# DB Constraints

Slug: `20-db-constraints`
Range: 01:52:23 → 02:00:20

[   0.00–   4.26] with that plural name. Because then we will know that multiple entries are there and it
[   4.26–   9.38] is a convention to use plural things. So with this let's move to our next topic which is
[   9.38–  14.18] constraints. If we are building any application we can have multiple users who are coming
[  14.18–  19.62] with different backgrounds, different geography and everything. So it is our responsibility
[  19.62–  25.46] to make them enter the data correctly. We will use validations in form and in database
[  25.46–  29.46] we can handle them with the use of constraints. Because every wrong data and
[  29.46–  34.54] every faulty data is of no use. So for that let's dive into the constraints. So the
[  34.54–  39.98] first constraint is unique. Unique basically stands for a unique value
[  39.98–  45.62] throughout the table. For example in the user field let's create the user
[  45.62–  50.66] table again. So this was our user table let's add one more column or one more
[  50.66–  54.98] attribute which is username. Now we don't want two users to share the
[  54.98–  59.10] same username. This is a common thing which we can see on Instagram also. If
[  59.10–  63.50] you're trying to create a new username and if that username is already taken you
[  63.50–  67.38] may get some suggestions with some extra characters or you can change the name
[  67.38–  72.30] entirely. Similarly for Gmail also if the username is taken they suggest you
[  72.30–  76.06] some more username with the extra characters. So that means we can say
[  76.06–  81.30] that the username is unique. Every user will have their unique username. So in
[  81.30–  85.18] order to maintain that username uniqueness what we will do either while
[  85.18–  89.90] creating the table or while adding the username field like we did what we do
[  89.90–  94.94] we add the constraint unique to that particular username so that when any
[  94.94– 102.26] user comes to this entry and if they write ABC no other user can write ABC.
[ 102.26– 106.86] If they want to use the same username again they will not be added into our
[ 106.90– 113.46] databases. Why? Because this username field is unique. The next constraint is not
[ 113.46– 117.82] null. So not null basically represent a value which can't be null. Null is the
[ 117.82– 123.62] default value for any entity right. So whenever you want a field to have a
[ 123.62– 129.42] particular value either given by a system or server or given by our user
[ 129.42– 133.70] we want to have that value. So we can't have null in that. If we see in
[ 133.74– 138.74] user's table the first name can easily come under the not null category. So we
[ 138.74– 142.14] don't want our first name to be null because we are going to address our
[ 142.14– 146.74] user with their first name. So this is a required field. The next constraint is
[ 146.74– 151.38] primary key. So our primary key acts as a unique identifier for that
[ 151.38– 156.46] particular entity. In our whole user table there is no record which can
[ 156.46– 161.34] share that particular value. So if we find any record with ID let's say
[ 161.38– 166.38] ID is equal to 3 so only one record will come out of this. Okay. It
[ 166.38– 169.94] can't give two records because the ID cannot be shared between two
[ 169.94– 174.70] records. So it will give a unique record out of our user's table. So our
[ 174.70– 178.06] primary key basically helps us to track down to that particular
[ 178.06– 182.98] record and also it helps us when we deal with multiple tables because
[ 182.98– 187.50] there we might need some ID to put into some other table as a foreign
[ 187.66– 192.26] key. So in that concept also primary key is used. With this we can
[ 192.26– 197.10] have a fourth option here which is check. Check is basically used in
[ 197.10– 201.10] order to maintain the authenticity of any record. Let's say we are
[ 201.10– 205.18] using a password. So while creating a password or while having a
[ 205.18– 209.78] password we might want our user to use certain constraints like the
[ 209.78– 214.26] length should be greater than 8 or maybe it should have any
[ 214.30– 218.74] numeric values or it can have one or two spatial characters also.
[ 218.94– 223.62] So all these rules which we apply are applied in the DB for that
[ 223.62– 227.90] particular column through the check constraint. Also the other
[ 227.90– 232.62] example of this can be a mobile number or a phone number. So a
[ 232.62– 236.46] phone number will only contain numeric values. It can't have
[ 236.50– 240.26] any characters apart from that. So this is also a check which we
[ 240.26– 244.50] can apply for our phone number field. Also the checks can be
[ 244.50– 248.26] applied to any field. Let's say for first name we can't have any
[ 248.26– 253.66] name whose length is less than maybe 2 because A, B, C, D this
[ 253.66– 256.82] can't be stored as a name. The shortlist name I know is
[ 256.82– 260.86] Ohm right. It is also two characters long. So we want to
[ 260.86– 264.22] have that check. So all the checks are covered with the
[ 264.22– 267.78] check constraint. Now with this let's move to the other
[ 267.82– 270.98] constraint which is foreign key. So let's understand foreign
[ 270.98– 273.78] key through an example. Let's say we are creating a block
[ 273.78– 278.30] site where we have user stable again. So the user stable is
[ 278.30– 282.10] basically the author stable or let me rename it to author
[ 282.10– 285.46] then. So this contains the list of all the authors who are
[ 285.46– 289.42] going to publish some or the other blogs. So there we have
[ 289.42– 293.02] this ID and then from this ID let's say we only have two
[ 293.02– 297.46] fields first name and last name. We can have multiple
[ 297.50– 300.46] fields if you want. For the sake of this example I am
[ 300.46– 304.42] creating this smaller. So let's say we have one and the
[ 304.42– 309.70] author is Akshay Agarwal. Let's say I have two authors. Okay.
[ 309.70– 313.34] Now these two authors are not going to write only single
[ 313.34– 316.58] posts. They are going to write multiple posts. So we will
[ 316.58– 320.22] have to create a separate table for posts and in that
[ 320.22– 323.86] post we will have some ID. I'll have data or maybe
[ 323.86– 326.70] content is the better word. So I'll change the name
[ 326.74– 331.54] data of two content and that content is provided by some
[ 331.54– 334.74] or the other author. So here we will have author ID also.
[ 334.74– 339.38] So now let's say our post first post have some data about
[ 339.38– 344.22] HTML and who wrote that post maybe Akshay. So for Akshay
[ 344.22– 347.42] I'm not going to write the entire details about the
[ 347.42– 350.82] author again into this table. So for that what I will
[ 350.82– 353.82] use I'll use the common identifier which is our ID.
[ 354.14– 357.66] So our ID is our primary key here and which will be
[ 357.66– 361.34] used as the foreign key here. So this is our foreign key
[ 361.34– 363.98] and we will simply write one. With this particular
[ 363.98– 367.14] information we are going to get that okay this author
[ 367.14– 370.70] ID is one that means it is written by Akshay.
[ 370.70– 373.42] Similarly if we have multiple fields like this let's
[ 373.42– 378.50] say post two is on AI maybe and it is created by
[ 378.50– 381.50] Gaurav. So we don't have to write the entire
[ 381.54– 384.82] fields or entire information about Gaurav. Only the
[ 384.82– 388.70] primary key will do. So from this two we are going
[ 388.70– 391.66] to again recognize that it is written by our second
[ 391.66– 394.86] author who is Gaurav. So this is the role of our
[ 394.86– 397.50] foreign key to establish the connections between
[ 397.50– 401.06] two entities. With this we also have a next
[ 401.06– 404.02] constraint which is default. So default basically
[ 404.02– 407.14] stands for the area or the field where we can't
[ 407.14– 410.66] have null. So null is not an option and we
[ 410.70– 413.78] don't want our user also to have that entry as
[ 413.78– 417.06] a mandatory field. We can fill in for them. Let's
[ 417.06– 420.02] say we are building anything for subscription and
[ 420.02– 422.98] if user have not paid anything to get our
[ 422.98– 426.10] subscription they might be having free as the
[ 426.10– 428.62] value because they are currently using our free
[ 428.62– 431.22] subscription. So this is one case. The other
[ 431.22– 435.38] case can be let's say you are into our learn.telesco.com
[ 435.38– 438.18] right. So this is RLMS and we are creating them.
[ 438.22– 441.94] So in this every new user or the more number of
[ 441.94– 445.54] users are going to be students only and only few
[ 445.54– 448.90] users are going to be managers or traders or
[ 448.90– 452.86] maybe admin. So those are few categories and
[ 452.86– 456.38] most of them are going to be students. So the
[ 456.38– 460.38] default value of role for every user here is
[ 460.38– 463.66] student, student slash learner. So either
[ 463.66– 466.18] student or learner we can have as a default
[ 466.18– 468.58] role and with time let's say one or the other
[ 468.58– 470.58] student or learner got hired into
[ 470.58– 473.38] telesco only to maintain the nodes or maybe
[ 473.38– 476.90] to teach then we will update their role to
[ 476.90– 479.70] trainer. This is how the system works with
[ 479.70– 481.86] default. So these are all the constraints
[ 481.86– 482.90] which we have in our
