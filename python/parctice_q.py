class book:
    def __init__(self, title, author):
        self.title = title
        self.author = author
        self.reviews = []

    def add_new_review(self,review):
        self.reviews.append(review)

    def count_reviews(self):
        return len(self.reviews)

    def display(self):
        for review in self.reviews:
            print(review)

book1 = book("The Alchemist", "Paulo Coelho")

# Add reviews
book1.add_new_review("Very inspiring book.")
book1.add_new_review("Easy to read and meaningful.")
book1.add_new_review("I really enjoyed it.")

# Display book information
print("Title:", book1.title)
print("Author:", book1.author)

# Display reviews
print("\nReviews:")
book1.display()

# Count reviews
print("\nTotal Reviews:", book1.count_reviews())

