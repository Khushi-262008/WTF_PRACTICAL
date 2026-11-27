const bookList = document.getElementById("bookList");
const searchInput = document.getElementById("searchInput");
const bookSelect = document.getElementById("bookSelect");
const borrowForm = document.getElementById("borrowForm");
const message = document.getElementById("message");

let books = [];

async function loadBooks() {
   try {
       const response = await fetch("/api/books");

       if (!response.ok) {
           throw new Error("Unable to load books");
       }

       books = await response.json();
       displayBooks(books);
       populateBookSelect(books);
   } catch (error) {
       bookList.textContent = "Unable to load the book catalog.";
   }
}

function displayBooks(bookArray) {
   bookList.replaceChildren();

   if (bookArray.length === 0) {
       bookList.textContent = "No books found.";
       return;
   }

   bookArray.forEach(book => {
       const column = document.createElement("div");
       column.className = "col-12 col-sm-6 col-lg-4";

       const card = document.createElement("div");
       card.className = "card book-card";

       const body = document.createElement("div");
       body.className = "card-body";

       const title = document.createElement("h5");
       title.className = "card-title";
       title.textContent = book.title;

       const author = document.createElement("p");
       author.className = "card-text";
       author.textContent = "Author: " + book.author;

       const availability = document.createElement("p");
       availability.className = "text-success";
       availability.textContent =
           book.available ? "Available" : "Currently unavailable";

       body.append(title, author, availability);
       card.appendChild(body);
       column.appendChild(card);
       bookList.appendChild(column);
   });
}

function populateBookSelect(bookArray) {
   bookSelect.replaceChildren();

   const defaultOption = document.createElement("option");
   defaultOption.value = "";
   defaultOption.textContent = "Choose a book";
   bookSelect.appendChild(defaultOption);

   bookArray.filter(book => book.available).forEach(book => {
       const option = document.createElement("option");
       option.value = book._id;
       option.textContent = book.title;
       bookSelect.appendChild(option);
   });
}

searchInput.addEventListener("input", () => {
   const query = searchInput.value.toLowerCase().trim();

   const filtered = books.filter(book =>
       book.title.toLowerCase().includes(query) ||
       book.author.toLowerCase().includes(query)
   );

   displayBooks(filtered);
});

borrowForm.addEventListener("submit", async event => {
   event.preventDefault();

   if (!borrowForm.checkValidity()) {
       borrowForm.reportValidity();
       return;
   }

   const requestData = {
       name: document.getElementById("studentName").value.trim(),
       email: document.getElementById("studentEmail").value.trim(),
       bookId: bookSelect.value
   };

   try {
       const response = await fetch("/api/borrow", {
           method: "POST",
           headers: {
               "Content-Type": "application/json"
           },
           body: JSON.stringify(requestData)
       });

       const result = await response.json();

       message.textContent = result.message;
       message.className = response.ok
           ? "mt-3 text-success"
           : "mt-3 text-danger";

       if (response.ok) {
           borrowForm.reset();
           await loadBooks();
       }
   } catch (error) {
       message.textContent = "Server connection failed.";
       message.className = "mt-3 text-danger";
   }
});

loadBooks();
