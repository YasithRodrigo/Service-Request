const express = require('express');
const ServiceRequest = require('../models/ServiceRequest');
const { validateServiceRequest } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// GET all service requests with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      serviceNumber,
      status,
      node,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build query
    let query = {};

    if (serviceNumber) {
      query.serviceNumber = { $regex: serviceNumber, $options: 'i' };
    }

    if (status && status !== 'all') {
      query.status = status;
    }

    if (node) {
      query.node = { $regex: node, $options: 'i' };
    }

    if (search) {
      query.$text = { $search: search };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const [requests, totalCount] = await Promise.all([
      ServiceRequest.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      ServiceRequest.countDocuments(query)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.json({
      success: true,
      data: {
        requests,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCount,
          hasNextPage,
          hasPrevPage,
          limit: limitNum
        }
      }
    });
  } catch (error) {
    console.error('Error fetching service requests:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching service requests'
    });
  }
});

// GET service request statistics
router.get('/stats', async (req, res) => {
  try {
    const stats = await ServiceRequest.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalCount = await ServiceRequest.countDocuments();
    
    // Format stats
    const formattedStats = {
      total: totalCount,
      open: 0,
      'in-progress': 0,
      closed: 0
    };

    stats.forEach(stat => {
      formattedStats[stat._id] = stat.count;
    });

    // Calculate additional metrics
    const avgDaysOpen = await ServiceRequest.aggregate([
      {
        $match: { status: { $in: ['open', 'in-progress'] } }
      },
      {
        $group: {
          _id: null,
          avgDays: {
            $avg: {
              $divide: [
                { $subtract: [new Date(), '$openDate'] },
                1000 * 60 * 60 * 24
              ]
            }
          }
        }
      }
    ]);

    formattedStats.avgDaysOpen = avgDaysOpen.length > 0 
      ? Math.round(avgDaysOpen[0].avgDays) 
      : 0;

    res.json({
      success: true,
      data: formattedStats
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics'
    });
  }
});

// GET single service request by ID
router.get('/:id', async (req, res) => {
  try {
    const request = await ServiceRequest.findById(req.params.id);
    
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Service request not found'
      });
    }

    res.json({
      success: true,
      data: { request }
    });
  } catch (error) {
    console.error('Error fetching service request:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching service request'
    });
  }
});

// CREATE new service request
router.post('/', validateServiceRequest, async (req, res) => {
  try {
    const requestData = {
      ...req.body,
      createdBy: req.user.username
    };

    const request = new ServiceRequest(requestData);
    await request.save();

    res.status(201).json({
      success: true,
      message: 'Service request created successfully',
      data: { request }
    });
  } catch (error) {
    console.error('Error creating service request:', error);
    
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Service request number already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating service request'
    });
  }
});

// UPDATE service request
router.put('/:id', validateServiceRequest, async (req, res) => {
  try {
    const updateData = {
      ...req.body,
      updatedBy: req.user.username
    };

    const request = await ServiceRequest.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Service request not found'
      });
    }

    res.json({
      success: true,
      message: 'Service request updated successfully',
      data: { request }
    });
  } catch (error) {
    console.error('Error updating service request:', error);
    
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Service request number already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error updating service request'
    });
  }
});

// DELETE service request
router.delete('/:id', async (req, res) => {
  try {
    const request = await ServiceRequest.findByIdAndDelete(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Service request not found'
      });
    }

    res.json({
      success: true,
      message: 'Service request deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting service request:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting service request'
    });
  }
});

// EXPORT service requests as CSV
router.get('/export/csv', async (req, res) => {
  try {
    const { status, node, serviceNumber } = req.query;
    
    // Build query based on filters
    let query = {};
    if (status && status !== 'all') query.status = status;
    if (node) query.node = { $regex: node, $options: 'i' };
    if (serviceNumber) query.serviceNumber = { $regex: serviceNumber, $options: 'i' };

    const requests = await ServiceRequest.find(query)
      .sort({ createdAt: -1 })
      .lean();

    // CSV headers
    const headers = [
      'Service Number',
      'Node',
      'Issue',
      'Remark',
      'Open Date',
      'Closed Date',
      'Mobitel Contact',
      'Huawei Contact',
      'Status',
      'RCA File',
      'Description',
      'Work Around/Rectification',
      'Days Open',
      'Created By',
      'Created Date'
    ].join(',');

    // Convert requests to CSV rows
    const csvRows = requests.map(req => {
      const daysOpen = req.closedDate 
        ? Math.ceil((new Date(req.closedDate) - new Date(req.openDate)) / (1000 * 60 * 60 * 24))
        : Math.ceil((new Date() - new Date(req.openDate)) / (1000 * 60 * 60 * 24));

      return [
        `"${(req.serviceNumber || '').replace(/"/g, '""')}"`,
        `"${(req.node || '').replace(/"/g, '""')}"`,
        `"${(req.issue || '').replace(/"/g, '""')}"`,
        `"${(req.remark || '').replace(/"/g, '""')}"`,
        `"${new Date(req.openDate).toLocaleDateString()}"`,
        `"${req.closedDate ? new Date(req.closedDate).toLocaleDateString() : ''}"`,
        `"${(req.responsePersonMobitel || '').replace(/"/g, '""')}"`,
        `"${(req.responsePersonHuawei || '').replace(/"/g, '""')}"`,
        `"${req.status || ''}"`,
        `"${req.rcaFileName || ''}"`,
        `"${(req.description || '').replace(/"/g, '""')}"`,
        `"${(req.workAroundRectification || '').replace(/"/g, '""')}"`,
        `"${daysOpen}"`,
        `"${req.createdBy || ''}"`,
        `"${new Date(req.createdAt).toLocaleDateString()}"`
      ].join(',');
    });

    const csv = [headers, ...csvRows].join('\n');
    const fileName = `service_requests_${new Date().toISOString().split('T')[0]}.csv`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.send(csv);
  } catch (error) {
    console.error('Error exporting CSV:', error);
    res.status(500).json({
      success: false,
      message: 'Error exporting data'
    });
  }
});

module.exports = router;