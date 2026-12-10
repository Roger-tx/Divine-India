class BankAccount:
    def __init__(self, Account_number ,Owner_name, balance):
        self.Account_number = Account_number
        self.Owner_name = Owner_name
        self.balance = balance

    def deposit(self ,dep_money):
        self.balance = self.balance + dep_money

    def withdraw(self ,wd_money):
        self.balance = self.balance - wd_money

    def final_bal(self):
        return self.balance4


C1 = BankAccount(1234,"roger",20_000_000)
print(f"Name {C1.Owner_name} account number {C1.Account_number} Balance = {C1.balance}")
d=int(input("Enter Amount To Be Deposit = "))
C1.deposit(d)
print(f"deposit successfull Balance = {C1.balance}")
w=int(input("Enter Amount To Be Withdraw = "))
C1.withdraw(w)
print(f"withdraw successfull Balance = {C1.balance}")
print("balance is", C1.final_bal())