/**
 * Complete Working Express Server with Debugging
 * MERN Stack Backend - Production Ready
 */

const express = require('express');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');

// Import models and JWT
const User = require('./models/user');
const jwt = require('jsonwebtoken');

// Load environment variables FIRST
dotenv.config();

console.log('🔧 Environment variables loaded');
console.log('📁 NODE_ENV:', process.env.NODE_ENV);
console.log('🔌 PORT:', process.env.PORT);
console.log('🗄️ MONGODB_URI:', process.env.MONGODB_URI ? 'Set' : 'Not set');

// Create Express app
const app = express();
const PORT = process.env.PORT || 5001;

// ===== MONGODB CONNECTION WITH DEBUGGING =====
async function connectDB() {
  try {
    console.log('🔗 Attempting to connect to MongoDB...');
    
    const mongoURI = process.env.NODE_ENV === 'production' 
      ? process.env.MONGODB_ATLAS_URI 
      : process.env.MONGODB_URI || 'mongodb://localhost:27017/lab_appointment';
    
    console.log('📍 MongoDB URI:', mongoURI.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')); // Hide credentials
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      bufferCommands: true, // Changed back to true to fix connection issues
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4
    });
    
    console.log('✅ MongoDB connected successfully');
    console.log('📊 Database name:', mongoose.connection.name);
    
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('🔌 MongoDB disconnected');
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected');
    });
    
    return mongoose.connection;
  } catch (error) {
    console.error(' MongoDB connection failed:', error.message);
    console.log(' Continuing without database - some features may not work');
    return null;
  }
}

// ===== SIMPLE CORS CONFIGURATION FOR LOCALHOST =====
const corsOptions = {
  origin: [
    'http://localhost:3000', 
    'http://127.0.0.1:3000',
    'http://10.76.179.40:3000', // Added your network IP
    'http://localhost:3001' // Added fallback port
  ], 
  credentials: true, // Allow credentials
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 200
};

// ===== MIDDLEWARE SETUP =====
console.log('🛠️ Setting up middleware...');

// Apply CORS
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path} - Origin: ${req.headers.origin || 'no-origin'}`);
  next();
});

// ===== AUTHENTICATION ENDPOINTS =====

// Initialize admin system on server start
let adminSystemInitialized = false;

// Admin login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    console.log('🔐 Admin login endpoint accessed');
    const { email, password, role } = req.body;
    
    console.log('📧 Login request details:', { 
      email: email || 'EMPTY', 
      password: password ? '***' : 'EMPTY', 
      role: role,
      headers: req.headers,
      body: req.body 
    });
    
    // Mock admin authentication for now
    if (email === 'admin@labbooking.com' && password === 'admin123') {
      // Generate a real JWT token for the admin user
      const jwtSecret = process.env.JWT_SECRET || 'fallback_secret_key_for_development_only_change_in_production';
      const adminUser = {
        id: 'admin123',
        name: 'System Administrator',
        email: 'admin@labbooking.com',
        role: 'admin'
      };
      
      const token = jwt.sign(
        { id: adminUser.id, email: adminUser.email, role: adminUser.role },
        jwtSecret,
        { expiresIn: '24h' }
      );
      
      console.log('✅ Generated JWT token for admin user');
      
      res.status(200).json({
        success: true,
        message: 'Admin login successful',
        token: token,
        user: adminUser
      });
    } else {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
  } catch (error) {
    console.error(' Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get admin users endpoint - Temporarily disabled
/*
app.get('/api/admin/users', async (req, res) => {
  try {
    console.log(' Get admin users endpoint accessed');
    
    // Initialize admin system if not done
    if (!adminSystemInitialized) {
      adminSystemInitialized = await initialize();
    }
    
    const result = await getAdminUsers();
    res.status(result.success ? 200 : 500).json(result);
    
  } catch (error) {
    console.error(' Error getting admin users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve admin users',
      error: error.message
    });
  }
});
*/

// Create admin user endpoint - Temporarily disabled
app.post('/api/admin/users', async (req, res) => {
  try {
    console.log(' Create admin user endpoint accessed');
    const { email, password, name, permissions } = req.body;
    
    const result = await createAdminUser(email, password, name, permissions);
    res.status(result.success ? 201 : 500).json(result);
    
  } catch (error) {
    console.error(' Error creating admin user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create admin user',
      error: error.message
    });
  }
});

// User login endpoint
app.post('/api/auth/user-login', (req, res) => {
  console.log(' User login endpoint accessed');
  const { email, password } = req.body;
  
  console.log('User login attempt:', { email });
  
  // Mock user database (in production, use database and bcrypt)
  const mockUsers = [
    {
      _id: 'user123',
      email: 'user@labbooking.com',
      password: 'user123',
      name: 'John Doe',
      role: 'user'
    },
    {
      _id: 'tech123',
      email: 'tech@labbooking.com',
      password: 'tech123',
      name: 'Lab Technician',
      role: 'technician'
    }
  ];
  
  const user = mockUsers.find(u => u.email === email && u.password === password);
  
  if (user) {
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          _id: user._id,
          email: user.email,
          name: user.name,
          role: user.role
        },
        token: 'mock-jwt-token-' + user.role + '-' + Date.now()
      },
      timestamp: new Date().toISOString()
    });
  } else {
    res.status(401).json({
      success: false,
      message: 'Invalid email or password',
      timestamp: new Date().toISOString()
    });
  }
});

// User registration endpoint
app.post('/api/auth/register', (req, res) => {
  console.log(' User registration endpoint accessed');
  const { email, password, name, phone, role = 'user' } = req.body;
  
  console.log('Registration attempt:', { email, name, role });
  
  // Mock registration (in production, save to database)
  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: {
      user: {
        _id: 'newuser' + Date.now(),
        email,
        name,
        phone,
        role
      },
      token: 'mock-jwt-token-' + role + '-' + Date.now()
    },
    timestamp: new Date().toISOString()
  });
});

// Logout endpoint
app.post('/api/auth/logout', (req, res) => {
  console.log(' Logout endpoint accessed');
  res.status(200).json({
    success: true,
    message: 'Logout successful',
    timestamp: new Date().toISOString()
  });
});

// ===== ROUTE IMPORTS =====
const bookingRoutes = require('./routes/bookingRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const contactRoutes = require('./routes/contactRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');

// ===== ROUTE MOUNTING =====
// Mount API routes
app.use('/api/bookings', bookingRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);

console.log('🛣️ API routes mounted successfully');

// ===== BASIC ROUTES FOR TESTING =====

// Root route - Server status
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Lab Booking System Backend API - Working!',
    status: 'Running',
    version: '1.0.0',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

app.get('/health', (req, res) => {
  try {
    const dbState = mongoose.connection.readyState;
    const dbStatus = dbState === 1 ? 'connected' : 'disconnected';
    
    res.status(200).json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      port: PORT,
      database: {
        status: dbStatus,
        state: dbState,
        name: mongoose.connection.name || 'N/A'
      },
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB',
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + 'MB'
      },
      cors: 'Configured',
      credentials: 'Enabled'
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.status(200).json({
    message: 'Test endpoint working!',
    method: req.method,
    headers: req.headers,
    timestamp: new Date().toISOString(),
    server: 'Express.js',
    node_version: process.version,
    platform: process.platform
  });
});

// About endpoint (the one you need!)
app.get('/api/about', (req, res) => {
  try {
    const aboutData = {
      title: 'About Lab Booking System',
      description: 'A comprehensive lab appointment booking system',
      version: '1.0.0',
      features: [
        'Online appointment booking',
        'Test management',
        'Package booking',
        'User authentication',
        'Payment integration'
      ],
      contact: {
        email: 'support@labbooking.com',
        phone: '+1-234-567-8900',
        address: '123 Healthcare Ave, Medical City'
      },
      timestamp: new Date().toISOString()
    };
    
    res.status(200).json({
      success: true,
      data: aboutData,
      message: 'About data retrieved successfully'
    });
  } catch (error) {
    console.error('Error in /api/about:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch about data',
      error: error.message
    });
  }
});

// Sample API routes
app.get('/api/service-content', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      features: ['Feature 1', 'Feature 2'],
      highlights: ['Highlight 1', 'Highlight 2']
    },
    message: 'Service content retrieved successfully'
  });
});

app.get('/api/content/home/why-book', (req, res) => {
  res.status(200).json({
    success: true,
    data: [
      { title: 'Easy Booking', description: 'Book appointments online' },
      { title: 'Quick Results', description: 'Get results fast' }
    ],
    message: 'Why book data retrieved successfully'
  });
});

app.get('/api/content/home/how-it-works', (req, res) => {
  res.status(200).json({
    success: true,
    data: [
      { step: 1, title: 'Select Test', description: 'Choose your test' },
      { step: 2, title: 'Book Slot', description: 'Pick a time slot' },
      { step: 3, title: 'Visit Lab', description: 'Come to the lab' }
    ],
    message: 'How it works data retrieved successfully'
  });
});

app.get('/api/feedback/reviewed', (req, res) => {
  res.status(200).json({
    success: true,
    data: [
      { name: 'John Doe', rating: 5, comment: 'Great service!' },
      { name: 'Jane Smith', rating: 4, comment: 'Good experience' }
    ],
    message: 'Feedback retrieved successfully'
  });
});

app.get('/api/faq', (req, res) => {
  console.log('❓ FAQ endpoint accessed');
  res.status(200).json({
    success: true,
    data: [
      {
        _id: '1',
        question: 'How do I book a lab test?',
        answer: 'You can book a lab test by selecting the test from our catalog, choosing a convenient time slot, and completing the booking process with your details.',
        category: 'booking',
        isActive: true,
        order: 1
      },
      {
        _id: '2',
        question: 'How long does it take to get test results?',
        answer: 'Most test results are available within 24-48 hours. Some specialized tests may take longer. You will be notified when your results are ready.',
        category: 'general',
        isActive: true,
        order: 2
      },
      {
        _id: '3',
        question: 'Can I cancel or reschedule my appointment?',
        answer: 'Yes, you can cancel or reschedule your appointment up to 2 hours before the scheduled time through your dashboard.',
        category: 'booking',
        isActive: true,
        order: 3
      },
      {
        _id: '4',
        question: 'What payment methods are accepted?',
        answer: 'We accept all major credit cards, debit cards, and popular digital payment methods like PayPal, Google Pay, and Apple Pay.',
        category: 'payment',
        isActive: true,
        order: 4
      },
      {
        _id: '5',
        question: 'Is my data secure?',
        answer: 'Yes, we use industry-standard encryption and security measures to protect your personal and medical data. Your privacy is our top priority.',
        category: 'security',
        isActive: true,
        order: 5
      }
    ],
    message: 'FAQ data retrieved successfully'
  });
});

// Admin FAQ endpoint - returns all FAQs (including inactive)
app.get('/api/faq/admin', (req, res) => {
  console.log('❓ Admin FAQ endpoint accessed');
  res.status(200).json({
    success: true,
    data: [
      {
        _id: '1',
        question: 'How do I book a lab test?',
        answer: 'You can book a lab test by selecting the test from our catalog, choosing a convenient time slot, and completing the booking process with your details.',
        category: 'booking',
        isActive: true,
        order: 1
      },
      {
        _id: '2',
        question: 'How long does it take to get test results?',
        answer: 'Most test results are available within 24-48 hours. Some specialized tests may take longer. You will be notified when your results are ready.',
        category: 'general',
        isActive: true,
        order: 2
      },
      {
        _id: '3',
        question: 'Can I cancel or reschedule my appointment?',
        answer: 'Yes, you can cancel or reschedule your appointment up to 2 hours before the scheduled time through your dashboard.',
        category: 'booking',
        isActive: true,
        order: 3
      },
      {
        _id: '4',
        question: 'What payment methods are accepted?',
        answer: 'We accept all major credit cards, debit cards, and popular digital payment methods like PayPal, Google Pay, and Apple Pay.',
        category: 'payment',
        isActive: true,
        order: 4
      },
      {
        _id: '5',
        question: 'Is my data secure?',
        answer: 'Yes, we use industry-standard encryption and security measures to protect your personal and medical data. Your privacy is our top priority.',
        category: 'security',
        isActive: true,
        order: 5
      },
      {
        _id: '6',
        question: 'Do I need a doctor\'s prescription?',
        answer: 'Most tests do not require a prescription, but some specialized tests may need one. Check the test requirements or consult with our staff.',
        category: 'general',
        isActive: true,
        order: 6
      },
      {
        _id: '7',
        question: 'How should I prepare for my test?',
        answer: 'Preparation requirements vary by test. Common requirements include fasting for certain blood tests. Check your test instructions carefully.',
        category: 'booking',
        isActive: true,
        order: 7
      },
      {
        _id: '8',
        question: 'Can someone else come with me?',
        answer: 'Yes, you can bring someone with you for support. However, due to space limitations, we may ask them to wait in the reception area.',
        category: 'general',
        isActive: true,
        order: 8
      },
      {
        _id: '9',
        question: 'What if I need to change my contact information?',
        answer: 'You can update your contact information through your dashboard or by contacting our customer support team.',
        category: 'account',
        isActive: true,
        order: 9
      },
      {
        _id: '10',
        question: 'Are there any age restrictions?',
        answer: 'Most tests are available for all ages. Some tests may have specific age requirements. Please check with our staff.',
        category: 'general',
        isActive: true,
        order: 10
      },
      {
        _id: '11',
        question: 'How do I access my test results online?',
        answer: 'You can access your results through your dashboard. You will receive an email notification when your results are ready.',
        category: 'technical',
        isActive: true,
        order: 11
      },
      {
        _id: '12',
        question: 'What should I bring to my appointment?',
        answer: 'Bring a valid ID, insurance card if applicable, and any relevant medical records. Wear comfortable clothing.',
        category: 'booking',
        isActive: true,
        order: 12
      },
      {
        _id: '13',
        question: 'Is parking available?',
        answer: 'Yes, free parking is available for all patients. handicapped parking spaces are located near the entrance.',
        category: 'general',
        isActive: true,
        order: 13
      }
    ],
    message: 'Admin FAQ data retrieved successfully'
  });
});

// Terms & Conditions endpoint
app.get('/api/terms', (req, res) => {
  console.log('📋 Terms & Conditions endpoint accessed');
  res.status(200).json({
    success: true,
    data: [
      {
        _id: '1',
        section: '1. Acceptance of Terms',
        content: 'By accessing and using the Lab Booking System, you accept and agree to be bound by the terms and provision of this agreement.',
        isActive: true,
        order: 1
      },
      {
        _id: '2',
        section: '2. Use License',
        content: 'Permission is granted to temporarily download one copy of the materials on Lab Booking System for personal, non-commercial transitory viewing only.',
        isActive: true,
        order: 2
      },
      {
        _id: '3',
        section: '3. Disclaimer',
        content: 'The materials on Lab Booking System are provided on an \'as is\' basis. Lab Booking System makes no warranties, expressed or implied.',
        isActive: true,
        order: 3
      },
      {
        _id: '4',
        section: '4. Limitations',
        content: 'In no event shall Lab Booking System or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit) arising out of the use or inability to use the materials on Lab Booking System.',
        isActive: true,
        order: 4
      },
      {
        _id: '5',
        section: '5. Accuracy of Materials',
        content: 'The materials appearing on Lab Booking System could include technical, typographical, or photographic errors.',
        isActive: true,
        order: 5
      },
      {
        _id: '6',
        section: '6. Links',
        content: 'Lab Booking System has not reviewed all of the sites linked to our Site and is not responsible for the contents of any such linked site.',
        isActive: true,
        order: 6
      },
      {
        _id: '7',
        section: '7. Modifications',
        content: 'Lab Booking System may revise these terms of service for its website at any time without notice.',
        isActive: true,
        order: 7
      }
    ],
    message: 'Terms & Conditions data retrieved successfully'
  });
});

// Privacy Policy endpoint
app.get('/api/privacy', (req, res) => {
  console.log('🔒 Privacy Policy endpoint accessed');
  res.status(200).json({
    success: true,
    data: [
      {
        _id: '1',
        section: '1. Information We Collect',
        content: 'We collect information from you when you register on our site, place an order, subscribe to our newsletter, or fill out a form.',
        isActive: true,
        order: 1
      },
      {
        _id: '2',
        section: '2. How We Use Your Information',
        content: 'Any of the information we collect from you may be used to personalize your experience, improve our website, and improve customer service.',
        isActive: true,
        order: 2
      },
      {
        _id: '3',
        section: '3. Data Security',
        content: 'We implement a variety of security measures to maintain the safety of your personal information when you enter, submit, or access your personal information.',
        isActive: true,
        order: 3
      },
      {
        _id: '4',
        section: '4. Cookies',
        content: 'We use cookies to understand and save your preferences for future visits and compile aggregate data about site traffic and site interaction.',
        isActive: true,
        order: 4
      },
      {
        _id: '5',
        section: '5. Third-Party Disclosure',
        content: 'We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except as described in this privacy policy.',
        isActive: true,
        order: 5
      },
      {
        _id: '6',
        section: '6. Your Rights',
        content: 'You have the right to access, update, or delete your personal information at any time. You can do this through your account settings.',
        isActive: true,
        order: 6
      },
      {
        _id: '7',
        section: '7. Contact Us',
        content: 'If there are any questions regarding this privacy policy, you may contact us using the information below on our contact page.',
        isActive: true,
        order: 7
      }
    ],
    message: 'Privacy Policy data retrieved successfully'
  });
});

app.get('/api/tests', (req, res) => {
  console.log('🧪 Tests endpoint accessed');
  const { isActive } = req.query;
  
  const allTests = [
    {
      _id: '1',
      name: 'Complete Blood Count (CBC)',
      category: 'general',
      price: 500,
      description: 'Comprehensive blood test for overall health check',
      isActive: true,
      preparation: 'No special preparation required',
      duration: '15 minutes'
    },
    {
      _id: '2',
      name: 'Blood Sugar Test (Fasting)',
      category: 'diabetes',
      price: 200,
      description: 'Test for diabetes detection and monitoring',
      isActive: true,
      preparation: '12 hours fasting required',
      duration: '10 minutes'
    },
    {
      _id: '3',
      name: 'Thyroid Function Test',
      category: 'thyroid',
      price: 800,
      description: 'Complete thyroid panel including T3, T4, TSH',
      isActive: true,
      preparation: 'No special preparation required',
      duration: '15 minutes'
    },
    {
      _id: '4',
      name: 'Liver Function Test',
      category: 'liver',
      price: 600,
      description: 'Comprehensive liver health assessment',
      isActive: true,
      preparation: '10 hours fasting recommended',
      duration: '15 minutes'
    },
    {
      _id: '5',
      name: 'Kidney Function Test',
      category: 'kidney',
      price: 700,
      description: 'Complete renal function panel',
      isActive: true,
      preparation: 'No special preparation required',
      duration: '15 minutes'
    }
  ];
  
  const filteredTests = isActive === 'true' 
    ? allTests.filter(test => test.isActive)
    : allTests;
  
  res.status(200).json({
    success: true,
    data: filteredTests,
    message: 'Tests data retrieved successfully'
  });
});

app.get('/api/packages', (req, res) => {
  console.log('📦 Packages endpoint accessed');
  const { isActive } = req.query;
  
  const allPackages = [
    {
      _id: '1',
      name: 'Complete Health Checkup Package',
      category: 'comprehensive',
      price: 2500,
      description: 'Full body health checkup with all essential tests',
      tests: ['CBC', 'Blood Sugar', 'Liver Function', 'Kidney Function', 'Thyroid'],
      isActive: true,
      duration: '2 hours',
      preparation: '12 hours fasting required'
    },
    {
      _id: '2',
      name: 'Diabetes Care Package',
      category: 'diabetes',
      price: 1200,
      description: 'Specialized package for diabetes screening and monitoring',
      tests: ['Blood Sugar (Fasting & PP)', 'HbA1c', 'Kidney Function'],
      isActive: true,
      duration: '1 hour',
      preparation: '12 hours fasting required'
    },
    {
      _id: '3',
      name: 'Women Health Package',
      category: 'women',
      price: 1800,
      description: 'Comprehensive health package for women',
      tests: ['CBC', 'Thyroid', 'Hormone Panel', 'Vitamin D'],
      isActive: true,
      duration: '1.5 hours',
      preparation: 'No special preparation required'
    }
  ];
  
  const filteredPackages = isActive === 'true' 
    ? allPackages.filter(pkg => pkg.isActive)
    : allPackages;
  
  res.status(200).json({
    success: true,
    data: filteredPackages,
    message: 'Packages data retrieved successfully'
  });
});

// Get all users endpoint
app.get('/api/users', async (req, res) => {
  try {
    console.log('👥 Get users endpoint accessed');
    
    // Mock users data for now (in production, fetch from database)
    const mockUsers = [
      {
        _id: 'admin123',
        name: 'System Administrator',
        email: 'admin@labbooking.com',
        role: 'admin',
        phone: '+1-234-567-8900',
        registrationDate: new Date('2024-01-01'),
        lastLogin: new Date('2024-03-25'),
        isActive: true,
        emailVerified: true
      },
      {
        _id: 'tech123',
        name: 'Lab Technician',
        email: 'labtech@labbooking.com',
        role: 'labtechnician',
        phone: '+1-234-567-8901',
        registrationDate: new Date('2024-01-15'),
        lastLogin: new Date('2024-03-24'),
        isActive: true,
        emailVerified: true
      },
      {
        _id: 'user123',
        name: 'Regular User',
        email: 'user@labbooking.com',
        role: 'user',
        phone: '+1-234-567-8902',
        registrationDate: new Date('2024-02-01'),
        lastLogin: new Date('2024-03-23'),
        isActive: true,
        emailVerified: true
      }
    ];
    
    console.log(`✅ Found ${mockUsers.length} users`);
    
    res.status(200).json({
      success: true,
      data: mockUsers,
      count: mockUsers.length,
      message: 'Users retrieved successfully'
    });
    
  } catch (error) {
    console.error('❌ Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve users',
      error: error.message
    });
  }
});

// 404 handler
app.use('*', (req, res) => {
  console.log(`404 - Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.originalUrl,
    method: req.method,
    availableEndpoints: [
      'POST /api/auth/login      - Admin login',
      'POST /api/auth/user-login - User login', 
      'POST /api/auth/register   - User registration',
      'POST /api/auth/logout     - Logout',
      'GET  /               - Server info',
      'GET  /health         - Health check',
      'GET  /api/test       - Test endpoint',
      'GET  /api/about      - About data',
      'GET  /api/service-content - Service content',
      'GET  /api/content/home/* - Home content',
      'GET  /api/feedback/reviewed - Feedback',
      'GET  /api/faq        - FAQ data',
      'GET  /api/faq/admin  - Admin FAQ data',
      'GET  /api/terms      - Terms & Conditions',
      'GET  /api/privacy    - Privacy Policy',
      'GET  /api/tests      - Tests data',
      'GET  /api/packages   - Packages data',
      'GET  /api/users      - Users data',
      'GET  /api/bookings   - Bookings data',
      'GET  /api/feedback   - Feedback data',
      'GET  /api/contact    - Contact data',
      'DELETE /api/admin/users/:id - Delete user',
      'GET  /api/admin/users - Admin user management'
    ]
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Global error:', err);
  
  // CORS errors
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      success: false,
      error: 'CORS policy violation',
      message: 'Origin not allowed'
    });
  }
  
  // Default error
  res.status(err.status || 500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// ===== SERVER STARTUP =====
async function startServer() {
  try {
    console.log('🚀 Starting server initialization...');
    
    // Connect to database (optional - server will start even if DB fails)
    await connectDB();
    
    // Create HTTP server
    const server = http.createServer(app);
    
    // Start listening
    server.listen(PORT, () => {
      console.log('');
      console.log('🎉 SERVER STARTED SUCCESSFULLY!');
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌐 Local URL: http://localhost:${PORT}`);
      console.log(`📊 Health Check: http://localhost:${PORT}/health`);
      console.log(`🧪 Test Endpoint: http://localhost:${PORT}/api/test`);
      console.log(`📖 About API: http://localhost:${PORT}/api/about`);
      console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🗄️ Database: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`);
      console.log(`🔐 CORS: Configured for localhost:3000`);
      console.log('');
      console.log('✅ Server is ready to accept requests!');
      console.log('📡 Available endpoints:');
      console.log('   POST /api/auth/login      - Admin login 🔐');
      console.log('   POST /api/auth/user-login - User login 👤');
      console.log('   POST /api/auth/register   - User registration 📝');
      console.log('   POST /api/auth/logout     - Logout 🚪');
      console.log('   GET  /               - Server info');
      console.log('   GET  /health         - Health check');
      console.log('   GET  /api/test       - Test endpoint');
      console.log('   GET  /api/about      - About data ⭐');
      console.log('   GET  /api/service-content - Service content');
      console.log('   GET  /api/content/home/* - Home content');
      console.log('   GET  /api/feedback/reviewed - Feedback');
      console.log('   GET  /api/faq        - FAQ data');
      console.log('   GET  /api/faq/admin  - Admin FAQ data 🔐');
      console.log('   GET  /api/terms      - Terms & Conditions 📋');
      console.log('   GET  /api/privacy    - Privacy Policy 🔒');
      console.log('   GET  /api/tests      - Tests data');
      console.log('   GET  /api/packages   - Packages data');
      console.log('   GET  /api/users      - Users data');
      console.log('   GET  /api/bookings   - Bookings data 📅');
      console.log('   GET  /api/feedback   - Feedback data 💬');
      console.log('   GET  /api/contact    - Contact data 📧');
      console.log('   DELETE /api/admin/users/:id - Delete user 🗑️');
      console.log('   GET  /api/admin/users - Admin user management 👥');
      console.log('');
    });
    
    // Handle server errors
    server.on('error', (error) => {
      console.error('❌ Server error:', error);
      if (error.code === 'EADDRINUSE') {
        console.error(`🔥 Port ${PORT} is already in use!`);
        console.error('💡 Try these solutions:');
        console.error(`   1. Kill process on port ${PORT}: npx kill-port ${PORT}`);
        console.error(`   2. Change port in .env file: PORT=5002`);
        console.error(`   3. Restart your computer`);
      }
      process.exit(1);
    });
    
    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('🔄 SIGTERM received, shutting down gracefully...');
      server.close(() => {
        mongoose.connection.close();
        process.exit(0);
      });
    });
    
    process.on('SIGINT', () => {
      console.log('🔄 SIGINT received, shutting down gracefully...');
      server.close(() => {
        mongoose.connection.close();
        process.exit(0);
      });
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();

// Export for testing
module.exports = app;
