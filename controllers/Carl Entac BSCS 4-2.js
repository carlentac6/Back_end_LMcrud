const db = require('/Users/aizel/Documents/back_end_library/config/db');
const { validateBook } = require('/Users/aizel/Documents/back_end_library/models/book');

// GET /api/books
exports.getAllBooks = (req, res) => {
    const books = db.getAll('books');
    return res.status(200).json(books);
};

exports.getBookById = (req, res) => {
    const book = db.getById('books', req.params.id);
    if (!book) {
        return res.status(404).json({ message: 'Book not found.' });
    }
    return res.status(200).json(book);
};

// POST /api/books
exports.createBook = (req, res) => {
    const { isbn, title, author, copies } = req.body;
    
    // Validate data using the model
    const validationError = validateBook(req.body);
    if (validationError) {
        return res.status(400).json({ message: validationError });
    }

    const newBook = db.create('books', {
        isbn,
        title,
        author,
        copies: parseInt(copies),
        availableCopies: parseInt(copies) // New books start with all copies available
    });
    
    return res.status(201).json(newBook);
};

// PUT /api/books/:id
exports.updateBook = (req, res) => {
    const bookId = req.params.id;
    const { isbn, title, author, copies } = req.body;
    
    // Check if book exists
    const existingBook = db.getById('books', bookId);
    if (!existingBook) {
        return res.status(404).json({ message: 'Book not found.' });
    }

    // Validate the update payload (only validate provided fields)
    const validationError = validateBook({ ...existingBook, ...req.body });
    if (validationError) {
        return res.status(400).json({ message: validationError });
    }

    const updatedCopies = parseInt(copies);
    
    // Business logic: Update availableCopies based on change in total copies
    let availableCopies = existingBook.availableCopies;
    if (updatedCopies !== existingBook.copies) {
        const currentlyLoaned = existingBook.copies - existingBook.availableCopies;
        if (updatedCopies < currentlyLoaned) {
             return res.status(400).json({ message: `Cannot reduce total copies below currently loaned amount (${currentlyLoaned}).` });
        }
        // Calculate new available copies based on the new total and current loans
        availableCopies = updatedCopies - currentlyLoaned;
    }

    const updatedBook = db.update('books', bookId, { 
        isbn, 
        title, 
        author, 
        copies: updatedCopies,
        availableCopies
    });

    return res.status(200).json(updatedBook);
};

// DELETE /api/books/:id
exports.deleteBook = (req, res) => {
    const bookId = req.params.id;
    const existingBook = db.getById('books', bookId);

    // Prevent deletion if there are active loans for this book
    if (existingBook && existingBook.copies > existingBook.availableCopies) {
        return res.status(400).json({ message: 'Cannot delete book: active loans exist.' });
    }

    const success = db.remove('books', bookId);
    if (!success) {
        return res.status(404).json({ message: 'Book not found.' });
    }
    
    return res.status(204).send();
}
