class Laptop:
    storage_type = "ssd"

    def __init__(self, ram , storage):
        self.ram = ram
        self.storage = storage

    def get_info(self):  #Instance Method
        print(f"laptop has {self.ram} RAM & {self.storage} {self.storage_type}")

l1 = Laptop("16gb","512gb")
l2 = Laptop("8gb","256gb")

l1.get_info()
l2.get_info()