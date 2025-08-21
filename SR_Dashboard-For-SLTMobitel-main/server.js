const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const app = express();
const port = 3000;

// --- 1. DATABASE CONNECTION ---
mongoose.connect('mongodb://127.0.0.1:27017/serviceDashboardDB')
    .then(() => console.log('Successfully connected to MongoDB'))
    .catch(err => console.error('Connection error', err));

// --- 2. DEFINE A SCHEMA AND MODEL ---
const serviceRequestSchema = new mongoose.Schema({
    serviceNumber: { type: String, required: true, unique: true },
    node: String,
    issue: String,
    remark: String,
    openDate: { type: Date, default: Date.now },
    closedDate: Date,
    responsePersonMobitel: String,
    responsePersonHuawei: String,
    status: { type: String, enum: ['open', 'in-progress', 'closed'], default: 'open' },
    rcaFilePath: String,
    description: String,
    workAroundRectification: String
}, { timestamps: true });

const ServiceRequest = mongoose.model('ServiceRequest', serviceRequestSchema);

// --- 3. MIDDLEWARE ---
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Simple in-memory user store
const permittedUsers = {
    "ns6": "$2b$10$c/Rd1fg6Cng/gnRVsHsrROLJxWsGmBsTy2KTEai.5oExX6a81PU0W",
    "Huawei": "$2b$10$gtJnzTXGBQ0/Zew/jL1jVOiJYvr1w2I5kOL1jNjNVvmGkr9IR/qV6",
    "Mobitel": "$2b$10$gtJnzTXGBQ0/Zew/jL1jVOiJYvr1w2I5kOL1jNjNVvmGkr9IR/qV6"
};

// Login endpoint
const bcrypt = require('bcrypt');

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    const storedPassword = permittedUsers[username];
    if (!storedPassword) return res.status(401).json({ message: 'Invalid credentials' });
    const match = await bcrypt.compare(password, storedPassword);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    res.status(200).json({ message: 'Login successful!' });
});
// --- 4. FILE UPLOAD CONFIGURATION ---
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// --- 5. API ENDPOINTS ---

// GET all service requests with search capability
app.get('/api/requests', async (req, res) => {
    try {
        const { serviceNumber, status } = req.query;
        let query = {};
        if (serviceNumber) query.serviceNumber = { $regex: serviceNumber, $options: 'i' };
        if (status && status !== 'all') query.status = status;
        const requests = await ServiceRequest.find(query).sort({ createdAt: -1 });
        res.json(requests);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// CREATE a new service request
app.post('/api/requests', async (req, res) => {
    const request = new ServiceRequest(req.body);
    try {
        const newRequest = await request.save();
        res.status(201).json(newRequest);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// UPDATE a service request
app.put('/api/requests/:id', async (req, res) => {
    try {
        const updatedRequest = await ServiceRequest.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedRequest);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE a service request
app.delete('/api/requests/:id', async (req, res) => {
    try {
        await ServiceRequest.findByIdAndDelete(req.params.id);
        res.json({ message: 'Deleted Service Request' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// UPLOAD RCA file
app.post('/api/upload-rca', upload.single('rcaFile'), (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded.' });
    res.status(200).json({ filePath: `/uploads/${req.file.filename}` });
});

// EXPORT all requests as CSV
app.get('/api/export-requests', async (req, res) => {
    try {
        const requests = await ServiceRequest.find().sort({ createdAt: -1 });
        const csv = [
            'Service Number,Node,Issue,Remark,Open Date,Closed Date,Mobitel Contact,Huawei Contact,Status,RCA File,Description,Work Around',
            ...requests.map(req => {
                const fields = [
                    req.serviceNumber || '',
                    req.node || '',
                    req.issue || '',
                    req.remark || '',
                    req.openDate ? new Date(req.openDate).toLocaleString() : '',
                    req.closedDate ? new Date(req.closedDate).toLocaleString() : '',
                    req.responsePersonMobitel || '',
                    req.responsePersonHuawei || '',
                    req.status || '',
                    req.rcaFilePath || '',
                    `"${(req.description || '').replace(/"/g, '""')}"`,
                    `"${(req.workAroundRectification || '').replace(/"/g, '""')}"`
                ];
                return fields.join(',');
            })
        ].join('\n');

        res.header('Content-Type', 'text/csv');
        res.attachment('service-requests.csv');
        res.send(csv);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- 6. START SERVER ---
app.listen(port, () => console.log(`Server running on http://localhost:${port}` ));
