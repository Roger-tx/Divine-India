class Student:
    college_name="abc"   #Class Attribute
    pi = 3.1
    def __init__(self, name, gpa):
        self.name = name    #Instance  Attribute
        self.gpa = gpa
        self.pi = 3.14
stu1 = Student("Roger" , 9.0)
print(stu1.name)
print(Student.college_name)
print(stu1.college_name)
print(stu1.pi)