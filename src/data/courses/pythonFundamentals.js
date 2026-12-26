export const PYTHON_FUNDAMENTALS_COURSE = {
    schemaVersion: 1,
    id: "python-fundamentals",
    slug: "python",
    language: "Python",
    badge: "PY",
    title: "Python Fundamentals",
    description:
        "Learn Python from scratch—syntax, variables, control flow, functions, error handling, and working with standard and third-party libraries.",
    lessons: [
        {
            schemaVersion: 1,
            id: "py-intro",
            courseId: "python-fundamentals",
            order: 0,
            slug: "pythonIntro",
            title: "Introduction to Python",
            estimatedMinutes: 8,
            objectives: [
                "Explain what Python is and why its readability makes it effective for beginners and professionals.",
                "Identify major Python domains including web development, data science, AI, automation, and games.",
                "Recognize local and browser-based ways to run Python programs.",
            ],
            prerequisites: [],
            quizId: "quiz-py-intro",
            nextSlug: "pyintroquiz",
            nextLabel: "Take Intro Quiz",
            blocks: [
                {
                    type: "paragraph",
                    text: "Python is a powerful, high-level, interpreted programming language. It was created by Guido van Rossum and first released in 1991. Python emphasizes simplicity and readability, making it an ideal choice for both beginners and experienced developers.",
                },
                {
                    type: "heading",
                    text: "What Can You Do With Python?",
                },
                {
                    type: "paragraph",
                    text: "Python is used in a variety of domains and industries, making it one of the most versatile programming languages available.",
                },
                {
                    type: "list",
                    items: [
                        {
                            label: "Web Development",
                            text: "Python is widely used for building web applications with frameworks like Django and Flask.",
                        },
                        {
                            label: "Data Science and Analytics",
                            text: "Python is a top choice for data analysis, manipulation, and visualization with libraries like Pandas and Matplotlib.",
                        },
                        {
                            label: "Machine Learning",
                            text: "Python powers machine learning applications with libraries like TensorFlow, Keras, and Scikit-learn.",
                        },
                        {
                            label: "Automation",
                            text: "Automate repetitive tasks such as file management, data scraping, and more using Python scripts.",
                        },
                        {
                            label: "Artificial Intelligence",
                            text: "Python is widely used to develop AI applications, including natural language processing and computer vision.",
                        },
                        {
                            label: "Game Development",
                            text: "Python supports game development with frameworks like Pygame, making it an excellent choice for building 2D games.",
                        },
                    ],
                },
                {
                    type: "heading",
                    text: "Why Choose Python?",
                },
                {
                    type: "list",
                    items: [
                        {
                            label: "Easy to Learn",
                            text: "Python has simple, clear syntax which is easy for beginners to understand.",
                        },
                        {
                            label: "Extensive Libraries",
                            text: "Python boasts a large number of libraries and frameworks that help developers solve problems without reinventing the wheel.",
                        },
                        {
                            label: "Cross-Platform",
                            text: "Python runs on all major operating systems, allowing for cross-platform development.",
                        },
                        {
                            label: "Community Support",
                            text: "Python has a huge and active community, offering abundant resources, tutorials, and forums for support.",
                        },
                        {
                            label: "Versatile",
                            text: "Python is used in web development, data science, automation, artificial intelligence, and more.",
                        },
                    ],
                },
                {
                    type: "heading",
                    text: "Getting Started with Python",
                },
                {
                    type: "paragraph",
                    text: "All you need to do is install Python on your machine and you're ready to go. There are also browser-based platforms such as Jupyter Notebooks, Google Colab, and Replit where you can write and execute Python code immediately.",
                },
                {
                    type: "callout",
                    variant: "info",
                    title: "Quick Sanity Check",
                    text: "Every lesson in this track ends with an exercise or quiz to reinforce what you just read.",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "py-01-basics",
            courseId: "python-fundamentals",
            order: 1,
            slug: "pylesson1",
            title: "Lesson 1: Python Syntax & Variables",
            estimatedMinutes: 12,
            objectives: [
                "Set up Python from python.org and run a .py file from the terminal.",
                "Declare integer, string, float, and boolean variables using dynamic typing.",
                "Use basic arithmetic operators and print() to output results.",
            ],
            prerequisites: ["py-intro"],
            quizId: "quiz-py-01",
            nextSlug: "pylesson1quiz",
            nextLabel: "Take Lesson 1 Quiz",
            blocks: [
                {
                    type: "heading",
                    text: "Getting Started with Python",
                },
                {
                    type: "paragraph",
                    text: "Python is a versatile, high-level programming language. In this lesson, we cover setting up your environment, defining variables, using basic operators, and writing your first Python program.",
                },
                {
                    type: "link",
                    label: "Download Python from python.org",
                    href: "https://www.python.org/downloads/",
                    prefix: "Install the latest stable release from the official website:",
                },
                {
                    type: "heading",
                    text: "Variables and Data Types",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Defining integer, string, float, and boolean variables",
                    code: `# Defining variables
age = 30  # Integer
name = "John"  # String
height = 5.9  # Float
is_active = True  # Boolean`,
                },
                {
                    type: "paragraph",
                    text: "Variables store values in memory. Python infers each variable's type dynamically from the assigned value (for example int, str, float, or bool).",
                },
                {
                    type: "heading",
                    text: "Basic Operators",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Arithmetic operators in Python",
                    code: `# Example of arithmetic operators
x = 10
y = 5
total = x + y  # Addition -> 15
difference = x - y  # Subtraction -> 5
product = x * y  # Multiplication -> 50
quotient = x / y  # Division -> 2.0`,
                },
                {
                    type: "heading",
                    text: "Your First Python Program",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Save as hello.py and run with: python hello.py",
                    code: `# Simple Python Program
print("Hello, World!")`,
                },
                {
                    type: "exercise",
                    prompt: "Write a Python program that takes the user's name with input() and prints a personalized greeting.",
                    hint: "Combine input(\"Enter your name: \") with an f-string: print(f\"Hello, {name}!\").",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "py-02-control-flow",
            courseId: "python-fundamentals",
            order: 2,
            slug: "pylesson2",
            title: "Lesson 2: Control Structures",
            estimatedMinutes: 15,
            objectives: [
                "Branch execution using if, elif, and else statements with proper indentation.",
                "Iterate over sequences and ranges using for and while loops.",
                "Control loop execution early or skip iterations with break and continue.",
            ],
            prerequisites: ["py-01-basics"],
            quizId: "quiz-py-02",
            nextSlug: "pylesson2quiz",
            nextLabel: "Take Lesson 2 Quiz",
            blocks: [
                {
                    type: "heading",
                    text: "Conditional Statements",
                },
                {
                    type: "paragraph",
                    text: "Conditional statements let your program execute different branches based on boolean expressions. Python uses if, elif, and else together with indentation (4 spaces by convention) to define code blocks.",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Branching with if / elif / else",
                    code: `# Check if the number is positive or negative
num = int(input("Enter a number: "))

if num > 0:
    print("Positive number")
elif num < 0:
    print("Negative number")
else:
    print("Zero")`,
                },
                {
                    type: "heading",
                    text: "Loops in Python",
                },
                {
                    type: "paragraph",
                    text: "Loops repeat a block of code multiple times. Use a for loop to iterate over sequences or ranges, and a while loop to repeat while a condition remains True.",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Iterating over a list with for",
                    code: `# For loop to iterate through a list
fruits = ["apple", "banana", "cherry"]

for fruit in fruits:
    print(fruit)`,
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Repeating with while",
                    code: `# While loop that prints numbers from 1 to 5
count = 1
while count <= 5:
    print(count)
    count += 1`,
                },
                {
                    type: "heading",
                    text: "Break and Continue Statements",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Stopping early with break",
                    code: `# Break loop when number is 3
for num in range(5):
    if num == 3:
        break
    print(num)  # Prints 0, 1, 2`,
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Skipping an iteration with continue",
                    code: `# Skip number 3
for num in range(5):
    if num == 3:
        continue
    print(num)  # Prints 0, 1, 2, 4`,
                },
                {
                    type: "exercise",
                    prompt: "Create a program that asks the user for an integer and prints whether the number is even or odd.",
                    hint: "Use the modulus operator %: a number is even when num % 2 == 0.",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "py-03-functions",
            courseId: "python-fundamentals",
            order: 3,
            slug: "pylesson3",
            title: "Lesson 3: Functions",
            estimatedMinutes: 15,
            objectives: [
                "Define and invoke reusable functions using the def keyword.",
                "Pass parameters into functions and return computed values with return.",
                "Distinguish local variable scope from module-level global scope.",
            ],
            prerequisites: ["py-02-control-flow"],
            quizId: "quiz-py-03",
            nextSlug: "pylesson3quiz",
            nextLabel: "Take Lesson 3 Quiz",
            blocks: [
                {
                    type: "heading",
                    text: "What are Functions?",
                },
                {
                    type: "paragraph",
                    text: "Functions organize code into reusable, named blocks. They improve readability, make testing easier, and reduce duplicated logic.",
                },
                {
                    type: "heading",
                    text: "Defining and Calling Functions",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Defining a function with def",
                    code: `# Function definition
def greet():
    print("Hello, Python!")

greet()`,
                },
                {
                    type: "heading",
                    text: "Function Parameters & Return Values",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Accepting parameters",
                    code: `# Function with parameters
def greet_user(name):
    print(f"Hello, {name}!")

greet_user("John")`,
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Returning values (functions without return evaluate to None)",
                    code: `# Function that returns a value
def add(a, b):
    return a + b

result = add(5, 3)
print(result)  # Output: 8`,
                },
                {
                    type: "heading",
                    text: "Variable Scope in Functions",
                },
                {
                    type: "paragraph",
                    text: "Variables assigned inside a function are local to that function and do not overwrite global variables of the same name unless you explicitly declare global.",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Local vs. global scope",
                    code: `# Local variable example
def show_local():
    x = 10  # Local variable
    print(x)

show_local()

# Global variable example
count = 5
def increment_global():
    global count
    count = 10  # Modifies global count

increment_global()
print(count)  # Output: 10`,
                },
                {
                    type: "callout",
                    variant: "tip",
                    title: "Best Practice",
                    text: "Prefer passing parameters and returning values over mutating global variables—it makes functions predictable and easier to test.",
                },
                {
                    type: "exercise",
                    prompt: "Write a function multiply(x, y) that returns the product of two numbers, then call it with several test inputs.",
                    hint: "Use def multiply(x, y): followed by return x * y.",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "py-04-error-handling",
            courseId: "python-fundamentals",
            order: 4,
            slug: "pylesson4",
            title: "Lesson 4: Error Handling",
            estimatedMinutes: 15,
            objectives: [
                "Handle runtime exceptions safely using try and except blocks.",
                "Catch specific exception types such as ValueError and ZeroDivisionError.",
                "Use finally for cleanup and define custom Exception subclasses with raise.",
            ],
            prerequisites: ["py-03-functions"],
            quizId: "quiz-py-04",
            nextSlug: "pylesson4quiz",
            nextLabel: "Take Lesson 4 Quiz",
            blocks: [
                {
                    type: "heading",
                    text: "What is Error Handling?",
                },
                {
                    type: "paragraph",
                    text: "Error handling lets your Python program respond gracefully to unexpected runtime errors (exceptions) instead of crashing immediately.",
                },
                {
                    type: "heading",
                    text: "Try-Except and Finally Blocks",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Handling invalid integer conversion with try / except",
                    code: `try:
    num = int(input("Enter a number: "))
    print(f"The number is {num}")
except ValueError:
    print("Invalid input! Please enter a valid number.")`,
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Ensuring cleanup with finally",
                    code: `try:
    num = int(input("Enter a number: "))
    print(f"The number is {num}")
except ValueError:
    print("Invalid input!")
finally:
    print("Execution completed.")`,
                },
                {
                    type: "heading",
                    text: "Multiple Except Blocks & Custom Exceptions",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Handling ValueError and ZeroDivisionError separately",
                    code: `try:
    num = int(input("Enter a number: "))
    result = 10 / num
    print(result)
except ValueError:
    print("Please enter a valid integer.")
except ZeroDivisionError:
    print("Division by zero is not allowed.")`,
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Defining and raising a custom exception",
                    code: `class NegativeValueError(Exception):
    def __init__(self, message="Value cannot be negative"):
        self.message = message
        super().__init__(self.message)

def check_value(value):
    if value < 0:
        raise NegativeValueError()

try:
    check_value(-5)
except NegativeValueError as e:
    print(e)`,
                },
                {
                    type: "exercise",
                    prompt: "Create a program that asks the user for a number and divides 100 by it, handling both non-numeric input and division by zero.",
                    hint: "Wrap int(input(...)) and 100 / num in try, then handle ValueError and ZeroDivisionError.",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "py-05-libraries",
            courseId: "python-fundamentals",
            order: 5,
            slug: "pylesson5",
            title: "Lesson 5: Working with Libraries",
            estimatedMinutes: 12,
            objectives: [
                "Import standard library modules with import and from <module> import <name>.",
                "Understand how pip installs third-party packages from PyPI.",
                "Identify popular Python libraries (NumPy, Pandas, Matplotlib, Requests, Flask).",
            ],
            prerequisites: ["py-04-error-handling"],
            quizId: "quiz-py-05",
            nextSlug: "pylesson5quiz",
            nextLabel: "Take Lesson 5 Quiz",
            blocks: [
                {
                    type: "heading",
                    text: "What are Libraries?",
                },
                {
                    type: "paragraph",
                    text: "Libraries are pre-written modules and packages that extend Python with ready-made functions and classes so you do not have to build everything from scratch.",
                },
                {
                    type: "heading",
                    text: "Importing Standard Library Modules",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Full module import vs. selective import",
                    code: `# Importing the math module
import math
print(math.sqrt(16))  # Output: 4.0

# Importing a specific function directly
from math import sqrt
print(sqrt(25))  # Output: 5.0`,
                },
                {
                    type: "heading",
                    text: "Third-Party Libraries & Popular Ecosystem",
                },
                {
                    type: "paragraph",
                    text: "Third-party packages can be installed using pip, the Python package installer, and imported in the same way as standard library modules.",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Installing and calling a third-party library (requests)",
                    code: `# Install in your terminal: pip install requests
import requests

response = requests.get("https://api.github.com")
print(response.status_code)  # Output: 200`,
                },
                {
                    type: "list",
                    items: [
                        {
                            label: "NumPy",
                            text: "Fast N-dimensional arrays, matrices, and numerical operations.",
                        },
                        {
                            label: "Pandas",
                            text: "DataFrame manipulation and tabular data analysis.",
                        },
                        {
                            label: "Matplotlib",
                            text: "Static, animated, and interactive charts and visualizations.",
                        },
                        {
                            label: "Requests",
                            text: "Ergonomic HTTP client library for calling web APIs.",
                        },
                        {
                            label: "Flask",
                            text: "Lightweight web framework for building Python web apps and APIs.",
                        },
                    ],
                },
                {
                    type: "exercise",
                    prompt: "Write a short script using Python's built-in json or math module to compute square roots for a list of numbers.",
                    hint: "Import math and use a for loop with math.sqrt(n).",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "py-06-oop",
            courseId: "python-fundamentals",
            order: 6,
            slug: "pylesson6",
            title: "Lesson 6: Object-Oriented Programming",
            estimatedMinutes: 18,
            objectives: [
                "Define classes with __init__ constructors and instance attributes.",
                "Write instance methods that encapsulate behavior and state.",
                "Prefer composition and clear interfaces over deep inheritance hierarchies.",
            ],
            prerequisites: ["py-05-libraries"],
            quizId: "quiz-py-06",
            nextSlug: "pylesson6quiz",
            nextLabel: "Take Lesson 6 Quiz",
            blocks: [
                {
                    type: "paragraph",
                    text: "Object-Oriented Programming (OOP) groups related data (attributes) and behavior (methods) into reusable blueprints called classes.",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Defining a class with __init__ and methods",
                    code: `class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Deposit must be positive")
        self.balance += amount
        return self.balance

acct = BankAccount("Aaditya", 100)
print(acct.deposit(50))  # 150`,
                },
                {
                    type: "callout",
                    variant: "tip",
                    title: "Composition Over Inheritance",
                    text: "When a class needs behavior from another class, prefer storing an instance of it (composition) rather than creating deep inheritance trees.",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "py-07-files-json",
            courseId: "python-fundamentals",
            order: 7,
            slug: "pylesson7",
            title: "Lesson 7: Files, Context Managers & JSON",
            estimatedMinutes: 15,
            objectives: [
                "Use the with statement so files are always closed safely.",
                "Serialize and deserialize Python dicts/lists with json.dumps and json.loads.",
                "Handle missing files and malformed JSON gracefully.",
            ],
            prerequisites: ["py-06-oop"],
            quizId: "quiz-py-07",
            nextSlug: "pylesson7quiz",
            nextLabel: "Take Lesson 7 Quiz",
            blocks: [
                {
                    type: "paragraph",
                    text: "Real applications persist and exchange structured data. Python's context manager (with) guarantees resources are cleaned up even if an error occurs.",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Safe file handling and JSON serialization",
                    code: `import json

payload = {"user": "ada", "points": 120}
raw = json.dumps(payload)
parsed = json.loads(raw)
print(parsed["user"], parsed["points"])`,
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "py-08-async",
            courseId: "python-fundamentals",
            order: 8,
            slug: "pylesson8",
            title: "Lesson 8: Asynchronous Python",
            estimatedMinutes: 16,
            objectives: [
                "Understand when to use async/await for I/O-bound workloads.",
                "Define coroutines with async def and await them.",
                "Run multiple coroutines concurrently using asyncio.gather.",
            ],
            prerequisites: ["py-07-files-json"],
            quizId: "quiz-py-08",
            nextSlug: "pylesson8quiz",
            nextLabel: "Take Lesson 8 Quiz",
            blocks: [
                {
                    type: "paragraph",
                    text: "Asynchronous I/O lets a single Python thread switch between waiting tasks (like network requests or database queries) instead of blocking.",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Concurrent coroutines with asyncio.gather",
                    code: `import asyncio

async def fetch_item(name):
    await asyncio.sleep(0.05)
    return f"loaded:{name}"

async def main():
    results = await asyncio.gather(fetch_item("a"), fetch_item("b"))
    print(results)

asyncio.run(main())`,
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "py-09-testing",
            courseId: "python-fundamentals",
            order: 9,
            slug: "pylesson9",
            title: "Lesson 9: Unit Testing & Clean Code",
            estimatedMinutes: 16,
            objectives: [
                "Write automated unit tests using Python's built-in unittest module.",
                "Test normal cases, edge cases, and expected exceptions.",
                "Keep functions small, pure, and easy to reason about.",
            ],
            prerequisites: ["py-08-async"],
            quizId: "quiz-py-09",
            nextSlug: "pylesson9quiz",
            nextLabel: "Take Lesson 9 Quiz",
            blocks: [
                {
                    type: "paragraph",
                    text: "Automated tests verify that your code works today and continues working after future refactors.",
                },
                {
                    type: "code",
                    language: "python",
                    caption: "Testing edge cases with unittest",
                    code: `import unittest

def divide(a, b):
    if b == 0:
        raise ValueError("Cannot divide by zero")
    return a / b

class TestMath(unittest.TestCase):
    def test_divide(self):
        self.assertEqual(divide(10, 2), 5)

    def test_divide_by_zero(self):
        with self.assertRaises(ValueError):
            divide(10, 0)`,
                },
            ],
        },
    ],
    quizzes: [
        {
            schemaVersion: 1,
            id: "quiz-py-intro",
            lessonId: "py-intro",
            slug: "pyintroquiz",
            title: "Introduction to Python Quiz",
            passingScore: 7,
            nextLessonSlug: "pylesson1",
            nextLessonLabel: "Start Lesson 1",
            questions: [
                {
                    id: "q-intro-1",
                    prompt: "Who created Python?",
                    options: ["Dennis Ritchie", "Guido van Rossum", "James Gosling", "Linus Torvalds"],
                    correctIndex: 1,
                    explanation: "Guido van Rossum created Python in the late 1980s and released it in 1991.",
                },
                {
                    id: "q-intro-2",
                    prompt: "In which year was Python first released?",
                    options: ["1989", "1995", "1991", "2000"],
                    correctIndex: 2,
                    explanation: "Python 0.9.0 was first released to the public in 1991.",
                },
                {
                    id: "q-intro-3",
                    prompt: "Which framework is used for Python web development?",
                    options: ["Flask", "React", "Laravel", "Spring"],
                    correctIndex: 0,
                    explanation: "Flask (along with Django) is a popular Python web framework.",
                },
                {
                    id: "q-intro-4",
                    prompt: "What is Pandas used for in Python?",
                    options: ["Machine Learning", "Data Analysis", "Web Development", "Game Development"],
                    correctIndex: 1,
                    explanation: "Pandas provides DataFrames and tools for tabular data analysis and manipulation.",
                },
                {
                    id: "q-intro-5",
                    prompt: "Which library is popular for machine learning in Python?",
                    options: ["Matplotlib", "Pygame", "TensorFlow", "Selenium"],
                    correctIndex: 2,
                    explanation: "TensorFlow (alongside Keras and Scikit-learn) is widely used for machine learning.",
                },
                {
                    id: "q-intro-6",
                    prompt: "What can Python automate?",
                    options: ["File management", "Data scraping", "Repetitive tasks", "All of the above"],
                    correctIndex: 3,
                    explanation: "Python scripts commonly automate file handling, scraping, and repetitive workflows.",
                },
                {
                    id: "q-intro-7",
                    prompt: "Python is known for its ____?",
                    options: ["Complex syntax", "Low readability", "Simplicity and readability", "Obscurity"],
                    correctIndex: 2,
                    explanation: "Python prioritizes clean, readable syntax with minimal boilerplate.",
                },
                {
                    id: "q-intro-8",
                    prompt: "Which of these is a 2D game development library in Python?",
                    options: ["TensorFlow", "Flask", "Pygame", "Keras"],
                    correctIndex: 2,
                    explanation: "Pygame provides modules for graphics, sound, and input in 2D Python games.",
                },
                {
                    id: "q-intro-9",
                    prompt: "What type of language is Python?",
                    options: ["Low-level", "High-level, interpreted", "Assembly language", "Binary language"],
                    correctIndex: 1,
                    explanation: "Python is a high-level, interpreted language with dynamic typing.",
                },
                {
                    id: "q-intro-10",
                    prompt: "Where can you write and run Python code online?",
                    options: ["Google Colab", "Notepad", "Photoshop", "Figma"],
                    correctIndex: 0,
                    explanation: "Google Colab runs interactive Python notebooks directly in the browser.",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "quiz-py-01",
            lessonId: "py-01-basics",
            slug: "pylesson1quiz",
            title: "Lesson 1: Syntax & Variables Quiz",
            passingScore: 7,
            nextLessonSlug: "pylesson2",
            nextLessonLabel: "Proceed to Lesson 2",
            questions: [
                {
                    id: "q-01-1",
                    prompt: "What is Python?",
                    options: ["A snake", "A high-level programming language", "A car brand", "A type of coffee"],
                    correctIndex: 1,
                    explanation: "Python is a general-purpose, high-level programming language.",
                },
                {
                    id: "q-01-2",
                    prompt: "Which website is used to download Python?",
                    options: ["python.org", "pypi.org", "python.com", "download.com"],
                    correctIndex: 0,
                    explanation: "Official Python installers and releases are hosted at python.org.",
                },
                {
                    id: "q-01-3",
                    prompt: "What is the correct syntax to print a message in Python?",
                    options: ["echo('Hello')", "print('Hello')", "console.log('Hello')", "System.out.println('Hello')"],
                    correctIndex: 1,
                    explanation: "Python uses the built-in print() function to output text.",
                },
                {
                    id: "q-01-4",
                    prompt: "Which symbol is used for single-line comments in Python?",
                    options: ["//", "/*", "#", "--"],
                    correctIndex: 2,
                    explanation: "Python single-line comments start with the # character.",
                },
                {
                    id: "q-01-5",
                    prompt: "Which of the following is an integer in Python?",
                    options: ["'10'", "10.5", "10", "True"],
                    correctIndex: 2,
                    explanation: "10 without quotes or a decimal point is an int; '10' is str and 10.5 is float.",
                },
                {
                    id: "q-01-6",
                    prompt: "How do you declare a string variable in Python?",
                    options: ["str name = 'John'", "name = 'John'", "string name = 'John'", "var name = 'John'"],
                    correctIndex: 1,
                    explanation: "Python does not use type keywords or var; assign directly with name = 'John'.",
                },
                {
                    id: "q-01-7",
                    prompt: "What is the result of 10 + 5 in Python?",
                    options: ["15", "105", "Error", "50"],
                    correctIndex: 0,
                    explanation: "Adding two integers with + performs arithmetic addition, yielding 15.",
                },
                {
                    id: "q-01-8",
                    prompt: "Which operator is used for multiplication in Python?",
                    options: ["x", "*", "×", "**"],
                    correctIndex: 1,
                    explanation: "* multiplies numbers (** is exponentiation).",
                },
                {
                    id: "q-01-9",
                    prompt: "Which function is used to take input from the user in Python?",
                    options: ["get()", "scan()", "input()", "read()"],
                    correctIndex: 2,
                    explanation: "input() reads a line of text from standard input as a string.",
                },
                {
                    id: "q-01-10",
                    prompt: "What is the output of: print(\"Hello, World!\")?",
                    options: ["Hello World", "Hello, World!", "World Hello", "Syntax Error"],
                    correctIndex: 1,
                    explanation: "print() outputs the exact string characters inside the quotes: Hello, World!.",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "quiz-py-02",
            lessonId: "py-02-control-flow",
            slug: "pylesson2quiz",
            title: "Lesson 2: Control Structures Quiz",
            passingScore: 7,
            nextLessonSlug: "pylesson3",
            nextLessonLabel: "Proceed to Lesson 3",
            questions: [
                {
                    id: "q-02-1",
                    prompt: "What keyword is used for conditional statements in Python?",
                    options: ["switch", "if", "cond", "when"],
                    correctIndex: 1,
                    explanation: "Python conditional branching begins with the if keyword.",
                },
                {
                    id: "q-02-2",
                    prompt: "Which Python loop is used to iterate over a sequence?",
                    options: ["for loop", "while loop", "do-while loop", "repeat loop"],
                    correctIndex: 0,
                    explanation: "A for loop iterates directly over items in lists, strings, tuples, or ranges.",
                },
                {
                    id: "q-02-3",
                    prompt: "What will 'break' do in a loop?",
                    options: ["Skip one iteration", "End the loop", "Continue loop", "Restart loop"],
                    correctIndex: 1,
                    explanation: "break terminates the innermost enclosing loop immediately.",
                },
                {
                    id: "q-02-4",
                    prompt: "Which statement skips the current iteration and moves to the next one?",
                    options: ["skip", "continue", "pass", "break"],
                    correctIndex: 1,
                    explanation: "continue jumps straight to the next iteration of the loop.",
                },
                {
                    id: "q-02-5",
                    prompt: "How do you check if a number is even or odd in Python?",
                    options: ["Using modulus operator %", "Using division /", "Using multiplication *", "Using subtraction -"],
                    correctIndex: 0,
                    explanation: "num % 2 == 0 is True for even numbers and False for odd numbers.",
                },
                {
                    id: "q-02-6",
                    prompt: "What does the 'elif' keyword mean?",
                    options: ["else if", "end loop if", "exit line", "evaluate if"],
                    correctIndex: 0,
                    explanation: "elif is short for 'else if' and checks another condition when prior branches were False.",
                },
                {
                    id: "q-02-7",
                    prompt: "Which loop continues until a condition becomes False?",
                    options: ["while loop", "for loop", "each loop", "constant loop"],
                    correctIndex: 0,
                    explanation: "A while loop re-evaluates its condition before every iteration until it is False.",
                },
                {
                    id: "q-02-8",
                    prompt: "What happens if none of the 'if' or 'elif' conditions are met?",
                    options: ["The program stops", "The 'else' block runs", "An error occurs", "Nothing happens"],
                    correctIndex: 1,
                    explanation: "When an else clause is present, it executes if all preceding if/elif conditions are False.",
                },
                {
                    id: "q-02-9",
                    prompt: "How are code blocks delimited in Python?",
                    options: ["Curly braces {}", "Indentation (spaces/tabs)", "Semicolons ;", "Quotes"],
                    correctIndex: 1,
                    explanation: "Python uses consistent indentation (typically 4 spaces) to group statements in a block.",
                },
                {
                    id: "q-02-10",
                    prompt: "Which loop type is commonly used with range()?",
                    options: ["while loop", "for loop", "foreach loop", "do loop"],
                    correctIndex: 1,
                    explanation: "for i in range(n): is the idiomatic Python pattern for counted iteration.",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "quiz-py-03",
            lessonId: "py-03-functions",
            slug: "pylesson3quiz",
            title: "Lesson 3: Functions Quiz",
            passingScore: 7,
            nextLessonSlug: "pylesson4",
            nextLessonLabel: "Proceed to Lesson 4",
            questions: [
                {
                    id: "q-03-1",
                    prompt: "Which keyword is used to define a function in Python?",
                    options: ["func", "define", "def", "function"],
                    correctIndex: 2,
                    explanation: "Python function definitions begin with the def keyword.",
                },
                {
                    id: "q-03-2",
                    prompt: "How do you call a function named 'greet' in Python?",
                    options: ["call greet()", "invoke greet", "greet()", "run greet()"],
                    correctIndex: 2,
                    explanation: "Call a function by writing its name followed by parentheses: greet().",
                },
                {
                    id: "q-03-3",
                    prompt: "What is the purpose of the return statement in a function?",
                    options: [
                        "It prints a value",
                        "It stops function execution and returns a value to the caller",
                        "It loops through the function",
                        "It defines a global variable",
                    ],
                    correctIndex: 1,
                    explanation: "return exits the current function call and sends the specified value back to the caller.",
                },
                {
                    id: "q-03-4",
                    prompt: "Which statement is true about function parameters?",
                    options: [
                        "Functions cannot take parameters",
                        "Parameters allow passing values into functions",
                        "Parameters are only used in loops",
                        "Parameters must be defined outside the function",
                    ],
                    correctIndex: 1,
                    explanation: "Parameters act as named inputs that receive arguments passed when calling the function.",
                },
                {
                    id: "q-03-5",
                    prompt: "What happens if a function defines a local variable with the same name as a global variable?",
                    options: [
                        "The global variable is overwritten automatically",
                        "Python raises a SyntaxError",
                        "The local variable shadows the global variable inside the function",
                        "Both variables merge into a list",
                    ],
                    correctIndex: 2,
                    explanation: "Without the global keyword, assignments inside a function create a local variable shadowing the outer name.",
                },
                {
                    id: "q-03-6",
                    prompt: "How do you modify a module-level global variable inside a function?",
                    options: [
                        "Use the 'global' keyword",
                        "Define it again inside the function",
                        "Use the 'return' keyword",
                        "Use the 'var' keyword",
                    ],
                    correctIndex: 0,
                    explanation: "Declaring global var_name tells Python to bind assignments to the module-level variable.",
                },
                {
                    id: "q-03-7",
                    prompt: "What does a Python function return if no return statement is executed?",
                    options: ["0", "None", "An empty string", "An error"],
                    correctIndex: 1,
                    explanation: "Functions without an explicit return statement implicitly return None.",
                },
                {
                    id: "q-03-8",
                    prompt: "Which of the following is valid syntax for defining a function with two parameters?",
                    options: ["def add(a, b):", "function add(a, b):", "def add = (a, b)", "add(a, b):"],
                    correctIndex: 0,
                    explanation: "Function headers follow def name(param1, param2): with parentheses and a trailing colon.",
                },
                {
                    id: "q-03-9",
                    prompt: "What happens if top-level code calls a function before its def statement has been executed?",
                    options: [
                        "It executes normally via hoisting",
                        "It raises a NameError",
                        "It returns None",
                        "It creates an empty function",
                    ],
                    correctIndex: 1,
                    explanation: "Python executes top-level statements sequentially; calling an undefined name raises NameError.",
                },
                {
                    id: "q-03-10",
                    prompt: "What does this function do?",
                    code: `def multiply(x, y):
    return x * y`,
                    options: [
                        "Prints the product of x and y",
                        "Returns the product of x and y",
                        "Adds x and y",
                        "Causes a syntax error",
                    ],
                    correctIndex: 1,
                    explanation: "multiply(x, y) computes x * y and returns the result without printing it.",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "quiz-py-04",
            lessonId: "py-04-error-handling",
            slug: "pylesson4quiz",
            title: "Lesson 4: Error Handling Quiz",
            passingScore: 6,
            nextLessonSlug: "pylesson5",
            nextLessonLabel: "Proceed to Lesson 5",
            questions: [
                {
                    id: "q-04-1",
                    prompt: "What is the purpose of error handling in Python?",
                    options: [
                        "To stop the program immediately when any error occurs",
                        "To handle runtime errors gracefully so the program can recover or exit cleanly",
                        "To speed up arithmetic execution",
                        "To prevent the use of variables",
                    ],
                    correctIndex: 1,
                    explanation: "Exception handling catches runtime errors so your program can recover or show helpful messages.",
                },
                {
                    id: "q-04-2",
                    prompt: "Which keyword starts a protected block whose runtime exceptions can be caught by except?",
                    options: ["try", "catch", "error", "handle"],
                    correctIndex: 0,
                    explanation: "Python pairs try (the guarded block) with except (the exception handler).",
                },
                {
                    id: "q-04-3",
                    prompt: "What happens if an unhandled exception occurs without a matching except block?",
                    options: [
                        "The program terminates with a traceback",
                        "Python handles it silently",
                        "The offending line is skipped",
                        "Python prints 'Error handled'",
                    ],
                    correctIndex: 0,
                    explanation: "Uncaught exceptions propagate up the call stack and terminate the script with a traceback.",
                },
                {
                    id: "q-04-4",
                    prompt: "What is the purpose of the 'finally' block?",
                    options: [
                        "To execute code only when an error occurs",
                        "To always execute cleanup code regardless of whether an exception occurred",
                        "To skip the try-except block",
                        "To define custom exceptions",
                    ],
                    correctIndex: 1,
                    explanation: "Code inside finally always runs after try/except finishes, whether or not an exception was raised.",
                },
                {
                    id: "q-04-5",
                    prompt: "Which built-in exception is raised when dividing by zero?",
                    options: ["ValueError", "ZeroDivisionError", "TypeError", "IndexError"],
                    correctIndex: 1,
                    explanation: "Dividing or taking modulo by 0 raises ZeroDivisionError.",
                },
                {
                    id: "q-04-6",
                    prompt: "How do you trigger an exception intentionally in Python?",
                    options: [
                        "throw Exception('message')",
                        "raise Exception('message')",
                        "error Exception('message')",
                        "catch Exception('message')",
                    ],
                    correctIndex: 1,
                    explanation: "Python uses the raise keyword (not throw) to raise exceptions.",
                },
                {
                    id: "q-04-7",
                    prompt: "Which snippet correctly defines a custom exception class?",
                    options: [
                        "class MyError(Exception): pass",
                        "def MyError(): raise Exception",
                        "try: raise MyError()",
                        "MyError = Exception.create()",
                    ],
                    correctIndex: 0,
                    explanation: "Custom exceptions subclass Python's built-in Exception class.",
                },
                {
                    id: "q-04-8",
                    prompt: "What will the following code output?",
                    code: `try:
    print(10 / 0)
except ZeroDivisionError:
    print("Cannot divide by zero!")`,
                    options: ["0", "An unhandled crash", "Cannot divide by zero!", "No output"],
                    correctIndex: 2,
                    explanation: "10 / 0 raises ZeroDivisionError, which is caught by except ZeroDivisionError and prints the message.",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "quiz-py-05",
            lessonId: "py-05-libraries",
            slug: "pylesson5quiz",
            title: "Lesson 5: Working with Libraries Quiz",
            passingScore: 4,
            nextLessonSlug: null,
            nextLessonLabel: null,
            questions: [
                {
                    id: "q-05-1",
                    prompt: "What is a Python library?",
                    options: [
                        "Only the print() function",
                        "A collection of pre-written code modules that add reusable functionality",
                        "A special loop keyword",
                        "A syntax error check",
                    ],
                    correctIndex: 1,
                    explanation: "Libraries package reusable modules and functions so developers can build faster.",
                },
                {
                    id: "q-05-2",
                    prompt: "How do you import the built-in math module in Python?",
                    options: ["import Math", "import math", "import mathematics", "include math"],
                    correctIndex: 1,
                    explanation: "Module names in Python are case-sensitive; the standard module is lowercase math.",
                },
                {
                    id: "q-05-3",
                    prompt: "Which command is used to install third-party packages from PyPI?",
                    options: ["install package", "python get package", "pip install", "import package"],
                    correctIndex: 2,
                    explanation: "pip install <package-name> downloads and installs third-party Python packages.",
                },
                {
                    id: "q-05-4",
                    prompt: "Which Python library is commonly used for tabular data manipulation and analysis?",
                    options: ["Matplotlib", "Flask", "Pandas", "Requests"],
                    correctIndex: 2,
                    explanation: "Pandas is built for structured tabular data manipulation via DataFrames.",
                },
                {
                    id: "q-05-5",
                    prompt: "What does `from math import sqrt` do?",
                    options: [
                        "Imports the entire math module under an alias",
                        "Imports only the sqrt function directly into the current namespace",
                        "Imports all math functions except sqrt",
                        "Causes an ImportError",
                    ],
                    correctIndex: 1,
                    explanation: "from math import sqrt binds sqrt directly so you can call sqrt(25) without a math. prefix.",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "quiz-py-06",
            courseId: "python-fundamentals",
            lessonId: "py-06-oop",
            slug: "pylesson6quiz",
            title: "Lesson 6: Object-Oriented Programming Quiz",
            passingScore: 70,
            nextLessonSlug: "pylesson7",
            nextLessonLabel: "Next: Files & JSON",
            questions: [
                {
                    id: "q-06-1",
                    prompt: "What is the purpose of `__init__` in a Python class?",
                    options: [
                        "It deletes an object from memory",
                        "It initializes a newly created instance's attributes",
                        "It converts a class into a module",
                        "It imports parent classes automatically",
                    ],
                    correctIndex: 1,
                    explanation: "__init__ runs when an instance is created and sets up its initial attributes.",
                },
                {
                    id: "q-06-2",
                    prompt: "What does `self` refer to inside an instance method?",
                    options: [
                        "The global module",
                        "The current class definition only",
                        "The specific instance on which the method was called",
                        "The parent class",
                    ],
                    correctIndex: 2,
                    explanation: "self binds to the specific object instance calling the method.",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "quiz-py-07",
            courseId: "python-fundamentals",
            lessonId: "py-07-files-json",
            slug: "pylesson7quiz",
            title: "Lesson 7: Files & JSON Quiz",
            passingScore: 70,
            nextLessonSlug: "pylesson8",
            nextLessonLabel: "Next: Async Python",
            questions: [
                {
                    id: "q-07-1",
                    prompt: "Why should you open files using a `with` block?",
                    options: [
                        "It makes files read-only",
                        "It guarantees the file is closed automatically even if an exception occurs",
                        "It compresses the file automatically",
                        "It skips encoding checks",
                    ],
                    correctIndex: 1,
                    explanation: "The context manager protocol (__enter__/__exit__) closes the file when exiting the block.",
                },
                {
                    id: "q-07-2",
                    prompt: "Which function converts a Python dictionary into a JSON string?",
                    options: ["json.loads()", "json.dumps()", "json.parse()", "json.decode()"],
                    correctIndex: 1,
                    explanation: "json.dumps() serializes a Python object into a JSON-formatted string.",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "quiz-py-08",
            courseId: "python-fundamentals",
            lessonId: "py-08-async",
            slug: "pylesson8quiz",
            title: "Lesson 8: Asynchronous Python Quiz",
            passingScore: 70,
            nextLessonSlug: "pylesson9",
            nextLessonLabel: "Next: Unit Testing",
            questions: [
                {
                    id: "q-08-1",
                    prompt: "What does `await asyncio.gather(a(), b())` do?",
                    options: [
                        "Runs a() and b() concurrently and waits for both to finish",
                        "Deletes both coroutines",
                        "Runs them in separate OS processes",
                        "Blocks the CPU without yielding",
                    ],
                    correctIndex: 0,
                    explanation: "asyncio.gather schedules multiple awaitables concurrently on the event loop.",
                },
            ],
        },
        {
            schemaVersion: 1,
            id: "quiz-py-09",
            courseId: "python-fundamentals",
            lessonId: "py-09-testing",
            slug: "pylesson9quiz",
            title: "Lesson 9: Unit Testing & Clean Code Quiz",
            passingScore: 70,
            nextLessonSlug: null,
            nextLessonLabel: null,
            questions: [
                {
                    id: "q-09-1",
                    prompt: "Which `unittest` helper verifies that a function raises a specific exception?",
                    options: ["assertEqual", "assertTrue", "assertRaises", "assertIsNone"],
                    correctIndex: 2,
                    explanation: "with self.assertRaises(ValueError): verifies that the expected exception is raised.",
                },
            ],
        },
    ],
};
