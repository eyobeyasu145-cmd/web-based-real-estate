const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
const propertiesRouter = require('./routes/properties');
app.use('/api/properties', propertiesRouter);

// Basic Test Route
app.get('/', (req, res) => {
    res.send("Vita Real Estate Backend is active.");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
