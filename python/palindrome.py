str=input("enter the string: ")
rstr=""
i = len(str)-1
while i >= 0:
    rstr=rstr+str[i]
    i=i-1

if  str == rstr:
    print("palindrome")

else:
    print("not palindrome")

# palindrome in string using while loop