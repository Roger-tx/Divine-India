class Products:
    count=0

    def __init__(self, name, price):
        self.name = name
        self.price = price
        Products.count += 1 #update class attribute if write self.count crete an new object attribute

    def get_info(self):
        print(f"Name of Product is {self.name} price = {self.price}")

    @classmethod
    def get_count(cls):
        print(f"total product {cls.count} ")
    @staticmethod
    def discount_on_product (price,discount):
        final_price = price-(discount*price/100)
        print(f"Final Price is ={final_price}")

product1 = Products("Phone", 10000 )
Product2 = Products("TV", 40000)

product1.get_info()
Products.get_count()
product1.discount_on_product(product1.price, 12)