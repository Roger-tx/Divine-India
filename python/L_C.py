l1 = [-1,-2,-3,4,8,5,6,9,-9]
print(l1)
l1 = [0 if val<0 else val for val in l1]
print(l1)

words=["hello","whats","up!"]
print(words)
words=[val.upper() for val in words]
print(words)