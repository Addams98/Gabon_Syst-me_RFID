# 🚀 Quick Setup Guide - Gabon Bus RFID System

## Prerequisites Checklist

Before starting, ensure you have installed:
- [ ] Node.js (v14 or higher) - [Download](https://nodejs.org/)
- [ ] PostgreSQL (v12 or higher) - [Download](https://www.postgresql.org/download/)
- [ ] Git (optional) - [Download](https://git-scm.com/)
- [ ] Code editor (VS Code recommended) - [Download](https://code.visualstudio.com/)

---

## 🎯 Backend Setup (5 Minutes)

### Step 1: Install Node.js Dependencies

Open PowerShell in the backend directory:

```powershell
# Navigate to backend folder
cd c:\RFID\backend

# Install all dependencies
npm install
```

Expected output: "added XXX packages"

### Step 2: Configure Environment Variables

```powershell
# Copy the environment template
Copy-Item .env.example .env

# Open .env file in notepad
notepad .env
```

**Minimum required configuration:**
```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/gabon_bus_rfid
JWT_SECRET=change_this_to_a_long_random_string_min_32_chars
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
```

**Replace:**
- `your_password` with your PostgreSQL password
- `JWT_SECRET` with a strong random string

### Step 3: Create Database

Open PostgreSQL command line (psql):

```sql
-- Create the database
CREATE DATABASE gabon_bus_rfid;

-- Verify creation
\l

-- Exit psql
\q
```

### Step 4: Run Database Migrations

```powershell
# Import the schema into PostgreSQL
psql -U postgres -d gabon_bus_rfid -f database/schema.sql
```

You should see multiple "CREATE TABLE", "CREATE INDEX", and "INSERT" messages.

### Step 5: Start the Server

```powershell
# Start in development mode (auto-reload on changes)
npm run dev
```

**Success indicators:**
```
===========================================
🚀 Gabon Bus RFID System API
📡 Server running on port 5000
🌍 Environment: development
📊 Database: Connected
===========================================
✓ Connected to PostgreSQL database
```

### Step 6: Test the API

Open a new PowerShell window and test:

```powershell
# Test health check
Invoke-RestMethod -Uri "http://localhost:5000/health" -Method Get
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2025-12-24T...",
  "uptime": 123.456
}
```

---

## 🧪 Testing the System

### Test 1: Register a User

```powershell
$body = @{
    email = "john.doe@example.com"
    password = "SecurePass123!"
    firstName = "John"
    lastName = "Doe"
    phoneNumber = "+24100000001"
    dateOfBirth = "1990-01-01"
    documentType = "national_id"
    documentNumber = "GA123456789"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method Post -Body $body -ContentType "application/json"
```

### Test 2: Login as Admin

```powershell
$loginBody = @{
    email = "admin@gabonbus.com"
    password = "Admin@123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -Body $loginBody -ContentType "application/json"

# Save the token for later use
$token = $response.data.token
Write-Host "Token: $token"
```

### Test 3: Get Dashboard Stats (Admin)

```powershell
$headers = @{
    "Authorization" = "Bearer $token"
}

Invoke-RestMethod -Uri "http://localhost:5000/api/admin/dashboard/stats" -Method Get -Headers $headers
```

---

## 🔧 Troubleshooting

### Issue: "Cannot connect to database"

**Solution:**
1. Check PostgreSQL is running:
   ```powershell
   Get-Service -Name postgresql*
   ```
2. Verify DATABASE_URL in .env file
3. Test connection:
   ```powershell
   psql -U postgres -d gabon_bus_rfid -c "SELECT version();"
   ```

### Issue: "Port 5000 is already in use"

**Solution:**
Change PORT in .env file to another port (e.g., 5001)

### Issue: "Module not found"

**Solution:**
```powershell
# Delete node_modules and reinstall
Remove-Item -Path node_modules -Recurse -Force
npm install
```

### Issue: "JWT token expired"

**Solution:**
Login again to get a new token. Tokens expire after 7 days by default.

---

## 📁 Directory Structure Overview

```
c:\RFID\backend\
├── config/              # Configuration files
│   └── database.js      # Database connection
├── controllers/         # Business logic
│   ├── auth.controller.js
│   ├── user.controller.js
│   ├── card.controller.js
│   └── ...
├── routes/              # API endpoints
│   ├── auth.routes.js
│   ├── user.routes.js
│   └── ...
├── middleware/          # Request processors
│   ├── auth.js          # Authentication
│   ├── validation.js    # Input validation
│   └── ...
├── database/            # Database files
│   └── schema.sql       # Database schema
├── uploads/             # Uploaded files (auto-created)
├── .env                 # Environment config (create this)
├── .env.example         # Environment template
├── package.json         # Dependencies
├── server.js            # Application entry point
└── README.md            # Full documentation
```

---

## 🎓 Understanding the Code

### Every File is Commented!

Open any controller file to see detailed comments:

```javascript
// ============================================
// Example from card.controller.js
// ============================================

// This function handles card recharge requests
const rechargeCard = async (req, res, next) => {
  try {
    // Get card ID from URL parameters
    const cardId = req.params.cardId;
    
    // Get amount from request body
    const { amount } = req.body;
    
    // Validate card belongs to user
    // ... more commented code
  } catch (error) {
    next(error);
  }
};
```

### Key Concepts Explained

1. **Middleware** - Functions that process requests before reaching controllers
2. **Controllers** - Business logic for handling requests
3. **Routes** - URL endpoints that map to controllers
4. **Models** - Database queries (in controllers for this project)
5. **Authentication** - JWT tokens for secure access
6. **Authorization** - Role-based permissions

---

## 📊 Database Exploration

### View All Users
```sql
SELECT id, email, first_name, last_name, role, status 
FROM users;
```

### View All Cards
```sql
SELECT c.card_number, c.balance, c.status, u.first_name, u.last_name
FROM cards c
JOIN users u ON c.user_id = u.id;
```

### View Recent Transactions
```sql
SELECT t.transaction_type, t.amount, t.created_at, 
       c.card_number, u.first_name
FROM transactions t
JOIN cards c ON t.card_id = c.id
JOIN users u ON t.user_id = u.id
ORDER BY t.created_at DESC
LIMIT 10;
```

---

## 🔐 Security Notes

### Default Admin Account
- Email: `admin@gabonbus.com`
- Password: `Admin@123`
- **⚠️ CHANGE IMMEDIATELY IN PRODUCTION!**

### Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (@$!%*?&)

### JWT Token
- Valid for 7 days (configurable)
- Include in Authorization header: `Bearer <token>`
- Automatically expires after period

---

## 📞 Getting Help

### Check Logs
Server logs show all requests and errors in the console where you ran `npm run dev`

### API Documentation
Full endpoint documentation in [backend/README.md](backend/README.md)

### Code Comments
Every function is documented - read the controller files for detailed explanations

---

## 🎉 Success Criteria

You're ready to proceed when:
- ✅ Server starts without errors
- ✅ Health check endpoint returns "OK"
- ✅ Can login as admin
- ✅ Dashboard stats endpoint works
- ✅ Database contains default admin user

---

## 📝 Next Steps

1. **Test all endpoints** using Postman or PowerShell
2. **Create additional test users** for different roles
3. **Review code comments** to understand the system
4. **Start frontend development** (React web app)
5. **Deploy to production** when ready

---

## 🚨 Important Reminders

- Always keep `.env` file secure and never commit to Git
- Change default admin password immediately
- Use strong JWT_SECRET in production
- Enable HTTPS in production
- Regular database backups
- Monitor server logs
- Keep dependencies updated

---

**Your backend is now running! 🎉**

Continue to frontend development or explore the API using the examples above.
