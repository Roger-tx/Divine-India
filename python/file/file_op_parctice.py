data = True
line = 1

with open("/home/shanks/Desktop/vs code/python/file/sample.txt", "r") as f:
    while data:
        data = f.readline()
        if("python" in data):
            print(f"word found at line {line}")
            break
        else:
            print("word not found")
        print(data)
        line +=1
        