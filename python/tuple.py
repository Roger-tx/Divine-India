tup = (1,2,3,4,5,6,7,8,9)
even_tup = ()
odd_tup = ()
for i in tup:
    if(i%2 == 0):
        even_tup += (i,)
    else:
        odd_tup += (i,)

# (i ,) 
#  │ │
#  │ └── comma → tells Python "this is a tuple"
#  └──── i → the value inside the tuple

# just n, an integer
# a tuple containing n



print("even numbers in tuple are: ",even_tup)
print("odd numbers in tuple are: " ,odd_tup)

