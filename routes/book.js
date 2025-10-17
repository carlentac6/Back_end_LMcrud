const express = require('express');
const router = express.Router();
const { getAllBooks, getBookById, createBook, deleteBook } = require('/Users/aizel/Documents/back_end_library/controllers/book');

router.get('/', getAllBooks);
router.get('/:id', getBookById);
router.post('/', createBook);
router.delete('/:id', deleteBook);

module.exports = router;