class Student:
    def __init__(self, name, cgpa):   #parameterized constructor
        self.name = name
        self.cgpa = cgpa

    def get_cgpa(self):
         return self.cgpa

stu1 = Student("Roger", 9.0)
stu2 = Student("Uravashi", 8.0)
stu3 = Student("Aleena", 8.5)

# print(stu1.name, stu1.cgpa)
# print(stu2.name, stu2.cgpa)
# print(stu3.name, stu3.cgpa)

print(f"{stu1.name} has cgpa = {stu1.get_cgpa()}")