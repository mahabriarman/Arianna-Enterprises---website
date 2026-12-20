const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

app.post("/api/contact", (req, res) => {

    const { name, email, message } = req.body;

    console.log("Name:", name);
    console.log("Email:", email);
    console.log("Message:", message);

    res.json({
        message: "Thank you for contacting Arianna Enterprises!"
    });
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});