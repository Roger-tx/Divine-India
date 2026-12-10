word = "python"
print(len(word))
print(word[2])

for ch in word:
    print("charcter of string :" ,ch)

#slicing string

str = "String"
print(str [2:4])

str2 = "I hate programing so what do u want form me baaakkkkkkkkkkkkkkkkkaaaaaaaaaa!!!!!!!!!!!!"
print(str2[17:])
# it assume we want to go till end of string
# ending index default value is len(string_variable_name)

str3 = "I hate programing so what do u want form me baaakkkkkkkkkkkkkkkkkaaaaaaaaaa!!!!!!!!!!!!"
print(str3[:17])
# starting index default value is 0

str4 = "I hate programing so what do u want form me baaakkkkkkkkkkkkkkkkkaaaaaaaaaa!!!!!!!!!!!!"
print(str4[:])

print(str4[-25:-13])
# using negative index

a=5
b=20
sum=a+b
print("sum is {}".format(sum))
print("language is {}".format("python"))
print("sum of {} and {} is {}".format(a,b,sum))
# string formatting (normal formatting)

print("sum of {1} and {0} is {2}".format(a,b,sum))
# index based formatting

print("value of variable {x} and {y}".format(x=10,y=188))
# value based formatting

q=15
p=99
print(f"sum of {q} & {p} is {q+p}")
# F-string method
