# Modern SR Dashboard - SLTMobitel Service Request Management System

A modern, full-stack MERN application for managing service requests with a contemporary UI/UX design built using React.js, Node.js, Express.js, and MongoDB.

## 🚀 Features

### Core Functionality
- **Authentication System**: JWT-based secure authentication with role management
- **Service Request Management**: Full CRUD operations for service requests
- **Modern Dashboard**: Real-time analytics and insights with interactive charts
- **File Upload**: Secure RCA (Root Cause Analysis) file upload and management
- **Data Export**: CSV export functionality with filtering options
- **Search & Filter**: Advanced filtering by status, service number, and date ranges
- **Responsive Design**: Mobile-first approach with modern Material-UI components

### Modern UI/UX Enhancements
- **Contemporary Design**: Clean, minimal design with modern color schemes
- **Smooth Animations**: Framer Motion animations and micro-interactions
- **Interactive Charts**: Recharts integration for data visualization
- **Modern Components**: Material-UI with custom theming
- **Mobile Responsive**: Optimized for all device sizes
- **Loading States**: Skeleton screens and loading indicators
- **Toast Notifications**: User-friendly feedback system

### Technical Features
- **TypeScript Ready**: Structured for easy TypeScript adoption
- **React Query**: Efficient data fetching and caching
- **Form Validation**: Comprehensive validation using React Hook Form
- **Error Boundaries**: Robust error handling
- **Security**: Helmet, CORS, rate limiting, and input validation
- **Performance**: Code splitting, lazy loading, and optimization

## 📁 Project Structure

```
SR_Dashboard-For-SLTMobitel-main/
├── server/                     # Backend (Node.js + Express.js)
│   ├── config/
│   │   └── database.js        # MongoDB connection configuration
│   ├── middleware/
│   │   ├── auth.js           # JWT authentication middleware
│   │   └── validation.js     # Input validation middleware
│   ├── models/
│   │   ├── ServiceRequest.js # Service request data model
│   │   └── User.js          # User authentication model
│   ├── routes/
│   │   ├── auth.js          # Authentication routes
│   │   ├── serviceRequests.js # Service request API routes
│   │   └── upload.js        # File upload routes
│   ├── uploads/             # File storage directory
│   ├── .env                 # Environment variables
│   ├── package.json         # Backend dependencies
│   └── server.js           # Express server entry point
├── client/                  # Frontend (React.js)
│   ├── public/
│   │   ├── index.html       # HTML template
│   │   └── manifest.json    # PWA manifest
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout/      # Layout components (Header, Sidebar)
│   │   ├── contexts/
│   │   │   └── AuthContext.js # Authentication context
│   │   ├── pages/
│   │   │   ├── DashboardPage.js
│   │   │   ├── LoginPage.js
│   │   │   ├── ServiceRequestsPage.js
│   │   │   ├── AddEditRequestPage.js
│   │   │   └── NotFoundPage.js
│   │   ├── theme/
│   │   │   └── theme.js     # Material-UI theme configuration
│   │   ├── utils/
│   │   │   └── api.js       # API utilities and axios configuration
│   │   ├── App.js           # Main application component
│   │   └── index.js         # React entry point
│   ├── .env                 # Frontend environment variables
│   └── package.json         # Frontend dependencies
└── README.md               # Project documentation
```

## 🛠️ Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16.x or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **Git** - [Download](https://git-scm.com/)
- **npm** or **yarn** package manager

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd SR_Dashboard-For-SLTMobitel-main
```

### 2. Database Setup

#### Option A: Local MongoDB Installation

1. Install MongoDB Community Edition from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS (with Homebrew)
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   ```

#### Option B: MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get your connection string
4. Update the `MONGODB_URI` in server `.env` file

### 3. Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create .env file (copy from example above)
# Update the environment variables according to your setup

# Start the development server
npm run dev
```

The backend server will start on `http://localhost:5000`

### 4. Frontend Setup

```bash
# Open a new terminal and navigate to client directory
cd client

# Install dependencies
npm install

# Create .env file (copy from example above)

# Start the development server
npm start
```

The frontend will start on `http://localhost:3000`

## 🔧 Environment Variables

### Server Environment Variables (server/.env)

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://127.0.0.1:27017/serviceDashboardDB

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Upload Configuration
UPLOAD_DIR=uploads
MAX_FILE_SIZE=10485760

# CORS Configuration
CLIENT_URL=http://localhost:3000
```

### Client Environment Variables (client/.env)

```env
# React App Environment Variables
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_NAME=Service Request Dashboard
REACT_APP_VERSION=2.0.0
GENERATE_SOURCEMAP=false
```

## 👤 Default User Accounts

The system comes with pre-configured user accounts:

| Username | Password | Role  | Description |
|----------|----------|-------|-------------|
| admin    | Admin123! | admin | Administrator account |
| ns6      | 1qaz!QAZ  | user  | Network support user |
| Huawei   | 1qaz!QAZ  | user  | Huawei representative |
| Mobitel  | 1qaz!QAZ  | user  | Mobitel representative |

## 📝 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Register new user (admin only)
- `GET /api/auth/profile` - Get current user profile
- `POST /api/auth/refresh` - Refresh JWT token

### Service Requests
- `GET /api/requests` - Get all service requests (with filtering)
- `GET /api/requests/stats` - Get dashboard statistics
- `GET /api/requests/:id` - Get single service request
- `POST /api/requests` - Create new service request
- `PUT /api/requests/:id` - Update service request
- `DELETE /api/requests/:id` - Delete service request
- `GET /api/requests/export/csv` - Export requests as CSV

### File Upload
- `POST /api/upload/rca` - Upload RCA file
- `GET /api/upload/:filename` - Get uploaded file
- `DELETE /api/upload/:filename` - Delete uploaded file

## 🏗️ Build and Deployment

### Development Build

```bash
# Backend
cd server
npm run dev

# Frontend
cd client
npm start
```

### Production Build

#### Backend
```bash
cd server
npm install --production
npm start
```

#### Frontend
```bash
cd client
npm run build
```

The build folder will be created with optimized production files.

### Deployment Options

#### 1. Traditional Hosting (VPS/Dedicated Server)

```bash
# Build frontend
cd client
npm run build

# Copy build files to server static directory or configure reverse proxy
# Start backend server
cd ../server
npm install --production
npm start
```

#### 2. Docker Deployment

Create `docker-compose.yml`:

```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:5.0
    container_name: sr-dashboard-mongo
    restart: always
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    environment:
      MONGO_INITDB_DATABASE: serviceDashboardDB

  backend:
    build: ./server
    container_name: sr-dashboard-backend
    restart: always
    ports:
      - "5000:5000"
    depends_on:
      - mongodb
    environment:
      - MONGODB_URI=mongodb://mongodb:27017/serviceDashboardDB
      - JWT_SECRET=your-production-secret
      - NODE_ENV=production

  frontend:
    build: ./client
    container_name: sr-dashboard-frontend
    restart: always
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  mongodb_data:
```

Deploy with:
```bash
docker-compose up -d
```

#### 3. Cloud Deployment

##### Heroku
```bash
# Backend
heroku create sr-dashboard-api
git subtree push --prefix server heroku main

# Frontend
heroku create sr-dashboard-client
git subtree push --prefix client heroku main
```

##### Vercel (Frontend) + Railway/Render (Backend)
- Deploy frontend to Vercel
- Deploy backend to Railway or Render
- Configure environment variables

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt with salt rounds
- **Input Validation**: Comprehensive validation using Joi
- **Rate Limiting**: Protection against brute force attacks
- **CORS Configuration**: Cross-origin request security
- **Helmet**: Security headers middleware
- **File Upload Security**: Type and size restrictions
- **Environment Variables**: Sensitive data protection

## 🧪 Testing

```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test
```

## 📱 Mobile Responsiveness

The application is built with a mobile-first approach:
- Responsive grid system
- Touch-friendly interface
- Optimized for tablets and mobile devices
- Progressive Web App (PWA) ready

## 🎨 Customization

### Theming
Modify `client/src/theme/theme.js` to customize:
- Color schemes
- Typography
- Component styles
- Spacing and sizing

### Adding New Features
1. Create new API endpoints in `server/routes/`
2. Add corresponding React components in `client/src/components/`
3. Update navigation in `client/src/components/Layout/Sidebar.js`

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `.env`
   - Verify network connectivity

2. **Port Already in Use**
   ```bash
   # Kill process using port 5000
   npx kill-port 5000
   
   # Kill process using port 3000  
   npx kill-port 3000
   ```

3. **CORS Errors**
   - Verify `CLIENT_URL` in server `.env`
   - Check API URL in client `.env`

4. **Build Issues**
   ```bash
   # Clear npm cache
   npm cache clean --force
   
   # Delete node_modules and reinstall
   rm -rf node_modules
   npm install
   ```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the API documentation

---

**Built with ❤️ for SLTMobitel Service Request Management**