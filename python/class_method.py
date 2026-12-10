class Laptop:
    storage_type = "ssd"

    def __init__(self, ram , storage):
        self.ram = ram
        self.storage = storage

    @classmethod
    def get_storage_type(cls):  # Class Method
        print(f"storgae type = {cls.storage_type}")

    def get_info(self):  #Instance Method
        print(f"laptop has {self.ram} RAM & {self.storage} {self.storage_type}")

l1 = Laptop("16gb","512gb")
l2 = Laptop("8gb","256gb")

l1.get_info()
l2.get_info()
Laptop.get_storage_type()
l1.get_storage_type()