const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: errors.array()
    });
  }
  next();
};

const validateServiceRequest = [
  body('serviceNumber')
    .notEmpty()
    .withMessage('Service number is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Service number must be between 3 and 100 characters'),
  
  body('node')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Node cannot exceed 100 characters'),
  
  body('issue')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Issue cannot exceed 500 characters'),
  
  body('remark')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Remark cannot exceed 500 characters'),
  
  body('openDate')
    .optional()
    .isISO8601()
    .withMessage('Open date must be a valid date'),
  
  body('closedDate')
    .optional()
    .isISO8601()
    .withMessage('Closed date must be a valid date')
    .custom((closedDate, { req }) => {
      const status = req.body.status;
      
      // Rule 1: Open status cannot have a closed date
      if (status === 'open' && closedDate) {
        throw new Error('Open status requests cannot have a closed date');
      }
      
      // Rule 2: Closed status must have a closed date
      if (status === 'closed' && !closedDate) {
        throw new Error('Closed status requests must have a closed date');
      }
      
      // Rule 3: Closed date cannot be earlier than open date
      if (closedDate && req.body.openDate) {
        const openDateTime = new Date(req.body.openDate);
        const closedDateTime = new Date(closedDate);
        
        if (closedDateTime < openDateTime) {
          throw new Error('Closed date cannot be earlier than open date');
        }
      }
      
      return true;
    }),
  
  body('responsePersonMobitel')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Mobitel response person name cannot exceed 100 characters'),
  
  body('responsePersonHuawei')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Huawei response person name cannot exceed 100 characters'),
  
  body('status')
    .optional()
    .isIn(['open', 'in-progress', 'closed'])
    .withMessage('Status must be open, in-progress, or closed'),
  
  body('description')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  
  body('workAroundRectification')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('Work around/rectification cannot exceed 2000 characters'),
  
  handleValidationErrors
];

const validateLogin = [
  body('username')
    .notEmpty()
    .withMessage('Username is required')
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be between 3 and 50 characters'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  
  handleValidationErrors
];

const validateUserRegistration = [
  body('username')
    .notEmpty()
    .withMessage('Username is required')
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be between 3 and 50 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  
  body('role')
    .optional()
    .isIn(['admin', 'user'])
    .withMessage('Role must be admin or user'),
  
  handleValidationErrors
];

module.exports = {
  validateServiceRequest,
  validateLogin,
  validateUserRegistration,
  handleValidationErrors
};