# Invo - Complete Invoicing Application

A full-stack JavaScript application with Node.js, Express, PostgreSQL backend and React frontend for managing invoices, customers, and payments.

## 🚀 Features

- **User Authentication** - Secure login/register system with JWT
- **Customer Management** - Add, edit, and manage customer information
- **Invoice Creation** - Design and generate professional invoices
- **Payment Tracking** - Monitor payment status and history
- **Email Notifications** - Automated reminders and payment confirmations
- **Reporting** - Generate reports and analytics
- **Responsive Design** - Modern UI built with React and Tailwind CSS

## 🏗️ Architecture

- **Frontend**: React 18 with Tailwind CSS
- **Backend**: Node.js/Express with RESTful API
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT with Passport.js
- **Email**: Nodemailer with SMTP
- **Payments**: Stripe integration
- **File Generation**: PDF generation with Puppeteer

## 📦 Installation

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- npm or yarn

### Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/mariostse/invo.git
   cd invo
   ```

2. Install dependencies:
   ```bash
   npm run install:all
   ```

3. Set up environment variables:
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. Set up database:
   ```bash
   # Start PostgreSQL (using Docker if available)
   .\docker-setup.ps1
   
   # Run migrations and seed data
   npm run db:migrate
   npm run db:seed
   ```

5. Start development servers:
   ```bash
   npm run dev
   ```

### Docker live-dev (recommended on Windows)

To run Postgres, backend (hot reload) and frontend (hot reload) in one command in Docker:

```bash
docker compose -f docker-compose.dev.yml up --build
```

This will:
- Start a Postgres 15 container with credentials from the compose file
- Auto-run migrations and seeds inside the server container
- Start the backend on port 5000 with nodemon (hot reload)
- Start the frontend on port 3000 with React dev server (hot reload)

Stop everything:

```bash
docker compose -f docker-compose.dev.yml down
```

## 🌐 Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Database**: localhost:5432

## 🗄️ Database Setup

The project includes lightweight Docker tools for PostgreSQL:
- `docker-setup.ps1` - PowerShell script for database management
- `docker-setup.bat` - Batch file alternative
- Easy start/stop/restart of database container

## 📚 Available Scripts

- `npm run dev` - Start both frontend and backend
- `npm run server:dev` - Start backend only
- `npm run client:dev` - Start frontend only
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database with sample data
- `npm run build` - Build production frontend

## 🔧 Development

- **Hot Reloading**: Both frontend and backend support live reloading
- **API Documentation**: RESTful endpoints for all CRUD operations
- **Error Handling**: Comprehensive error handling and validation
- **Testing**: Built-in testing scripts for models and services

## 📁 Project Structure

```
invo/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   └── ...
│   └── ...
├── server/                 # Node.js backend
│   ├── models/            # Database models
│   ├── routes/            # API endpoints
│   ├── services/          # Business logic
│   ├── migrations/        # Database migrations
│   └── ...
├── docker-setup.ps1       # Database management script
├── docker-setup.bat       # Database management script (Windows)
└── ...
```

## 🚀 Deployment

The application is designed for easy deployment:
- Environment-based configuration
- Database migration system
- Production build scripts
- Docker support for database

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For support and questions, please open an issue on GitHub.

---

**Note**: This project has been optimized for development efficiency. The live test server environment has been removed to save space while maintaining all core functionality and lightweight database tools.
