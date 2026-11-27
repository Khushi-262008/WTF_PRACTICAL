const express = require("express");
const mongoose = require("mongoose");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");
require("dotenv").config();

const Book = require("./models/Book");
const BorrowRequest = require("./models/BorrowRequest");

const app = express();

app.use(helmet());
app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.use("/api", rateLimit({
   windowMs: 15 * 60 * 1000,
   max: 100
}));

// Get all books
app.get("/api/books", async (req, res) => {
   try {
       const books = await Book.find().sort({ title: 1 });
       res.json(books);
   } catch (error) {
       res.status(500).json({ message: "Unable to retrieve books." });
   }
});

// Submit a borrowing request
app.post("/api/borrow", async (req, res) => {
   try {
       const { name, email, bookId } = req.body;

       if (
           typeof name !== "string" ||
           typeof email !== "string" ||
           typeof bookId !== "string" ||
           name.trim().length < 2 ||
           name.trim().length > 80 ||
           !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
           email.length > 254 ||
           !mongoose.isValidObjectId(bookId)
       ) {
           return res.status(400).json({
               message: "Please provide valid registration details."
           });
       }

       const book = await Book.findById(bookId);

       if (!book || !book.available) {
           return res.status(400).json({
               message: "This book is currently unavailable."
           });
       }

       await BorrowRequest.create({
           name: name.trim(),
           email: email.trim().toLowerCase(),
           book: book._id
       });

       res.status(201).json({
           message: "Borrowing request submitted successfully!"
       });
   } catch (error) {
       res.status(500).json({
           message: "Unable to submit request."
       });
   }
});

// Start server after database connection
async function startServer() {
   try {
       await mongoose.connect(process.env.MONGO_URI);

       console.log("MongoDB connected");

       // Add sample books when the catalog is empty
       if (await Book.countDocuments() === 0) {
           await Book.insertMany([
               {
                   title: "The Great Gatsby",
                   author: "F. Scott Fitzgerald"
               },
               {
                   title: "To Kill a Mockingbird",
                   author: "Harper Lee"
               },
               {
                   title: "Pride and Prejudice",
                   author: "Jane Austen"
               },
               {
                   title: "1984",
                   author: "George Orwell"
               },
               {
                   title: "The Alchemist",
                   author: "Paulo Coelho"
               }
           ]);
       }

       const PORT = process.env.PORT || 3000;

       app.listen(PORT, () => {
           console.log(`Server running at http://localhost:${PORT}`);
       });
   } catch (error) {
       console.error("Startup error:", error.message);
       process.exit(1);
   }
}

startServer();
