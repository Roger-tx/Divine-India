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

    @staticmethod   
    def cal_discount (price, discount):   #Static Method
        final_price = price -(discount* price / 100)
        print(f"Discounted Price = {final_price}")

l1 = Laptop("16gb","512gb")
l2 = Laptop("8gb","256gb")

l1.cal_discount(40000, 10)
