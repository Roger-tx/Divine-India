# square = []
# for i in range(6):
#     square.append(i*i)
# print(square)


# above code in one line

square =[i*i for i in range(6) if i%2 !=0]
print(square)