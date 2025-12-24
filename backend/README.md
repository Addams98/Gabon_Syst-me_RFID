# Gabon Bus RFID Ticketing System - Backend API

## 🚌 Overview

A comprehensive backend API for managing an RFID-based bus ticketing system for Gabon public transportation. This system handles user registration, RFID card management, payment processing, bus surveillance, and administrative operations.

## ✨ Features

### For Passengers
- **Account Management**: Register with document verification, profile management
- **RFID Card System**: Request cards, recharge balance, report lost cards, request renewals
- **Multiple Payment Methods**: AirtelMoney, MobileMoney, Bank Transfer
- **Transaction History**: View transactions by week, month, and year
- **Lost Card Protection**: Report lost cards, automatic blocking, balance transfer on renewal

### For Administrators
- **Approval System**: Review and approve user registrations, card creation, renewals
- **Dashboard**: Real-time statistics and revenue reports (daily, weekly, monthly, yearly)
- **User Management**: View all users, update statuses, manage accounts
- **Card Management**: View all cards, block/unblock cards
- **Transaction Monitoring**: View all system transactions
- **Reports**: Generate various reports for decision making

### For Drivers
- **Bus Management**: View assigned bus information
- **Trip Surveillance**: Record passenger boarding and alighting
- **Real-time Tracking**: Update bus location and passenger counts

### Bus Surveillance System
- **Real-time Passenger Count**: Track number of passengers on each bus
- **RFID Validation**: Verify card scans and prevent fraud
- **Trip History**: Complete audit trail of all trips
- **Location Tracking**: GPS-based bus location updates

## 🏗️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **File Upload**: Multer
- **Validation**: Joi
- **Real-time Communication**: Socket.io
- **Security**: Helmet, CORS, Rate Limiting

## 📁 Project Structure

```
backend/
├── config/
│   └── database.js          # PostgreSQL connection configuration
├── controllers/
│   ├── auth.controller.js    # Authentication logic
│   ├── user.controller.js    # User management logic
│   ├── card.controller.js    # Card management logic
│   ├── transaction.controller.js  # Transaction logic
│   ├── payment.controller.js      # Payment processing logic
│   ├── admin.controller.js        # Admin operations logic
│   ├── bus.controller.js          # Bus management logic
│   └── surveillance.controller.js # Surveillance logic
├── routes/
│   ├── auth.routes.js        # Authentication routes
│   ├── user.routes.js        # User routes
│   ├── card.routes.js        # Card routes
│   ├── transaction.routes.js # Transaction routes
│   ├── payment.routes.js     # Payment routes
│   ├── admin.routes.js       # Admin routes
│   ├── bus.routes.js         # Bus routes
│   └── surveillance.routes.js # Surveillance routes
├── middleware/
│   ├── auth.js               # JWT authentication middleware
│   ├── validation.js         # Request validation middleware
│   ├── upload.js             # File upload middleware
│   └── errorHandler.js       # Global error handler
├── database/
│   └── schema.sql            # Database schema
├── uploads/                  # Uploaded files directory
├── .env.example              # Environment variables template
├── .gitignore                # Git ignore rules
├── package.json              # Project dependencies
├── server.js                 # Application entry point
└── README.md                 # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and configure your settings:
   - Database connection string
   - JWT secret key
   - Payment gateway credentials
   - Email/SMS service credentials

4. **Create PostgreSQL database**
   ```bash
   createdb gabon_bus_rfid
   ```

5. **Run database migrations**
   ```bash
   psql -U your_username -d gabon_bus_rfid -f database/schema.sql
   ```

6. **Start the server**
   
   Development mode (with auto-reload):
   ```bash
   npm run dev
   ```
   
   Production mode:
   ```bash
   npm start
   ```

The server will start on `http://localhost:5000` (or the port specified in `.env`)

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Main Endpoints

#### Authentication (`/api/auth`)
- `POST /register` - Register new user account
- `POST /login` - Login and get JWT token
- `POST /forgot-password` - Request password reset
- `POST /reset-password` - Reset password with token

#### Users (`/api/users`)
- `GET /profile` - Get logged-in user profile
- `PUT /profile` - Update user profile
- `PUT /change-password` - Change password
- `DELETE /account` - Delete account

#### Cards (`/api/cards`)
- `POST /request` - Request new RFID card
- `GET /my-cards` - Get user's cards
- `GET /:cardId` - Get card details
- `POST /:cardId/recharge` - Recharge card balance
- `POST /:cardId/report-lost` - Report lost card
- `POST /renew` - Request card renewal
- `GET /:cardId/balance` - Get card balance

#### Transactions (`/api/transactions`)
- `GET /my-transactions` - Get user's transaction history
- `GET /card/:cardId` - Get card transaction history
- `GET /summary/weekly` - Get weekly summary
- `GET /summary/monthly` - Get monthly summary
- `GET /summary/yearly` - Get yearly summary

#### Payments (`/api/payments`)
- `POST /airtel-money/initiate` - Initiate AirtelMoney payment
- `POST /mobile-money/initiate` - Initiate MobileMoney payment
- `POST /bank-transfer/initiate` - Initiate bank transfer
- `GET /status/:paymentReference` - Check payment status

#### Admin (`/api/admin`)
- `GET /dashboard/stats` - Get dashboard statistics
- `GET /approval-requests` - Get pending approvals
- `POST /approval-requests/:requestId/approve` - Approve request
- `POST /approval-requests/:requestId/reject` - Reject request
- `GET /users` - Get all users
- `GET /cards` - Get all cards
- `GET /transactions` - Get all transactions
- `GET /reports/revenue` - Get revenue report

#### Buses (`/api/buses`)
- `POST /` - Create new bus
- `GET /` - Get all buses
- `GET /:busId` - Get bus details
- `PUT /:busId` - Update bus
- `POST /:busId/assign-driver` - Assign driver to bus

#### Surveillance (`/api/surveillance`)
- `POST /trip/start` - Start trip surveillance
- `POST /trip/:tripId/end` - End trip
- `POST /trip/:tripId/scan-card` - Record card scan
- `GET /bus/:busId/current` - Get current passenger count
- `GET /bus/:busId/history` - Get surveillance history

## 🔒 Security Features

1. **Password Hashing**: All passwords hashed with bcrypt (10 salt rounds)
2. **JWT Authentication**: Secure token-based authentication
3. **Rate Limiting**: Prevents brute force and DDoS attacks
4. **Input Validation**: All inputs validated with Joi
5. **SQL Injection Protection**: Parameterized queries
6. **CORS Protection**: Configurable allowed origins
7. **Helmet**: Secure HTTP headers
8. **File Upload Security**: File type and size restrictions

## 💳 Payment Integration

The system supports three payment methods:

1. **AirtelMoney**: Mobile money service integration
2. **MobileMoney**: Alternative mobile money service
3. **Bank Transfer**: Direct bank account transfers

Each payment method has:
- Initiation endpoint for starting payment
- Callback/webhook endpoint for payment confirmation
- Status checking endpoint for verifying payment

## 📊 Real-time Features (Socket.io)

### Events

**Client to Server:**
- `join_bus` - Join bus surveillance room
- `leave_bus` - Leave bus surveillance room
- `join_admin` - Join admin dashboard room

**Server to Client:**
- `new_transaction` - Emitted when new transaction occurs
- `passenger_update` - Emitted when passenger count changes
- `card_scanned` - Emitted when card is scanned on bus

## 🗄️ Database Schema

Key tables:
- **users**: User accounts with roles (passenger, admin, driver)
- **cards**: RFID card information linked to users
- **transactions**: All financial transactions
- **card_renewals**: Card renewal requests
- **approval_requests**: Pending admin approvals
- **buses**: Bus fleet information
- **bus_surveillance**: Real-time passenger tracking

See `database/schema.sql` for complete schema with detailed comments.

## 🧪 Testing

```bash
npm test
```

## 📝 Environment Variables

Required environment variables (see `.env.example`):

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL=postgresql://username:password@localhost:5432/gabon_bus_rfid

# JWT
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:19006

# Payment Gateways
AIRTEL_MONEY_API_KEY=your_key
MOBILE_MONEY_API_KEY=your_key
BANK_API_KEY=your_key

# File Upload
MAX_FILE_SIZE=5
UPLOAD_DIR=./uploads
```

## 🚦 API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "status": 400
  }
}
```

## 👥 User Roles

1. **Passenger**: Regular users who use RFID cards
   - Register and manage account
   - Request and manage cards
   - Recharge cards
   - View transaction history

2. **Admin**: System administrators
   - Approve registrations, cards, renewals
   - View all system data
   - Generate reports
   - Manage users and cards

3. **Driver**: Bus drivers
   - View assigned bus
   - Record passenger boarding/alighting
   - Update bus location
   - Start/end trips

## 🔄 Workflow Examples

### User Registration Flow
1. User submits registration with documents
2. System creates pending account
3. Admin reviews and approves/rejects
4. User receives notification
5. Account activated on approval

### Card Request Flow
1. User requests new card
2. System generates unique card number
3. Admin reviews and approves
4. Card activated and issued to user
5. User can start using card

### Card Recharge Flow
1. User initiates recharge with payment method
2. Payment gateway processes payment
3. Callback confirms payment success
4. Card balance updated
5. Transaction recorded

### Lost Card Flow
1. User reports card as lost
2. Card immediately blocked
3. User requests renewal
4. Admin approves renewal
5. New card issued with balance transfer

## 📞 Support

For issues and questions:
- Check API documentation
- Review error messages
- Check server logs
- Contact system administrator

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create pull request

## 🔮 Future Enhancements

- Mobile app integration
- QR code support
- Multi-language support
- Advanced analytics
- SMS notifications
- Email notifications
- Loyalty programs
- Route optimization
- Predictive maintenance

---

**Built with ❤️ for Gabon Public Transportation**
