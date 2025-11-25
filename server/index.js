require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const hospitalsRoute = require('./routes/hospitals');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Connected to Atlas'))
    .catch((err) => console.error('Atlas connection error:', err));

// Add debugging middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

app.use('/api/hospitals', hospitalsRoute);

app.get('/', (req, res) => {
    res.json({ message: 'MedLyf Server is running', status: 'ok' });
});

app.get('/api/health', (req, res) => {
    res.json({ message: 'API is working', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
