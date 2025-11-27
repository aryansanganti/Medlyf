require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const hospitalsRoute = require('./routes/hospitals');
const Job = require('./models/Job');
const Vehicle = require('./models/Vehicle');
const Vendor = require('./models/Vendor');
const { assignJob } = require('./services/scheduler');
const { startSimulation, startReturnSimulation } = require('./services/tracker');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Allow all for dev
        methods: ["GET", "POST"]
    }
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Connected to Atlas'))
    .catch((err) => console.error('Atlas connection error:', err));

// Add debugging middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

app.use('/api/hospitals', hospitalsRoute);

// Job Routes
app.post('/api/jobs', async (req, res) => {
    try {
        const { type, priority, hospitalId } = req.body;
        const job = new Job({ type, priority, hospitalId });
        await job.save();

        // Trigger Scheduler
        const assignment = await assignJob(job._id);

        if (assignment) {
            io.emit('job_update', assignment.job);
            // Simulation will be started by client after fetching route
            // startSimulation(io, assignment.job._id);
        }

        res.status(201).json(job);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/jobs', async (req, res) => {
    try {
        const jobs = await Job.find().populate('vehicleId').sort({ scheduledAt: -1 });
        res.json(jobs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/vehicles', async (req, res) => {
    try {
        const vehicles = await Vehicle.find().populate('vendorId');
        res.json(vehicles);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/vendors', async (req, res) => {
    try {
        const vendors = await Vendor.find();
        res.json(vendors);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/', (req, res) => {
    res.json({ message: 'MedLyf Server is running', status: 'ok' });
});

app.get('/api/health', (req, res) => {
    res.json({ message: 'API is working', timestamp: new Date().toISOString() });
});

// Socket.io connection
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    socket.on('start_delivery', (data) => {
        const { jobId, routePoints } = data;
        console.log(`Starting delivery for job ${jobId} with ${routePoints?.length} points`);
        startSimulation(io, jobId, routePoints);
    });

    socket.on('return_to_base', (data) => {
        const { vehicleId, routePoints } = data;
        console.log(`Vehicle ${vehicleId} returning to base with ${routePoints?.length} points`);
        startReturnSimulation(io, vehicleId, routePoints);
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
