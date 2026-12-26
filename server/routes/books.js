
const express = require("express");
const db = require("../db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

router.use(verifyToken);

// CREATE BOOK
router.post("/", (req, res) => {
    const { title, description } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            success: false,
            message: "Book title is required."
        });
    }

    const sql = "INSERT INTO books (title, description, author_id) VALUES (?, ?, ?)";

    db.query(sql, [title.trim(), description || "", req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Book creation failed."
                });
            }

            res.status(201).json({
                success: true,
                message: "Book created successfully!",
                bookId: result.insertId
            });
        }
    );
});

// GET ALL BOOKS
router.get("/", (req, res) => {
    const sql = "SELECT * FROM books WHERE author_id = ? ORDER BY id DESC";

    db.query(sql, [req.user.id], (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Unable to fetch books."
            });
        }

        res.json({
            success: true,
            books: results
        });
    });
});

// UPDATE BOOK
router.put("/:id", (req, res) => {
    const { title, description } = req.body;
    const { id } = req.params;

    if (!title || !title.trim()) {
        return res.status(400).json({
            success: false,
            message: "Book title is required."
        });
    }

    const sql = "UPDATE books SET title = ?, description = ? WHERE id = ? AND author_id = ?";

    db.query(sql, [title.trim(), description || "", id, req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Book update failed."
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Book not found."
                });
            }

            res.json({
                success: true,
                message: "Book updated successfully!"
            });
        }
    );
});

// DELETE BOOK
router.delete("/:id", (req, res) => {
    const sql = "DELETE FROM books WHERE id = ? AND author_id = ?";

    db.query(sql, [req.params.id, req.user.id], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Book deletion failed."
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Book not found."
            });
        }

        res.json({
            success: true,
            message: "Book deleted successfully!"
        });
    });
});

module.exports = router;
