try:
    x=int(input("enter the value of x : "))
    ans =10/x
except ZeroDivisionError:
    print("divide by zero is not allowed")
else:
    print(f"ans = {ans}")
finally:
    print("end of program")