# Inventory & Order Management System

A full-stack web application for managing products, customers, orders, and inventory tracking.

## Tech Stack

- **Frontend**: React.js, Recharts, Bootstrap, Axios
- **Backend**: FastAPI, SQLAlchemy, Pydantic
- **Database**: PostgreSQL
- **Containerization**: Docker, Docker Compose

## Features

- Product management with unique SKU validation
- Customer management with unique email validation
- Order placement with automatic stock reduction
- Prevents orders when stock is insufficient
- Dashboard with live charts and analytics
- Low stock alerts
- Export statistics to CSV

## Project Structure

```
inventory-app/
├── backend/
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── database.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.js
│   │   ├── api.js
│   │   └── pages/
│   │       ├── Dashboard.js
│   │       ├── Products.js
│   │       ├── Customers.js
│   │       └── Orders.js
│   ├── public/
│   └── Dockerfile
├── docker-compose.yml
└── .env
```

## Getting Started

### Prerequisites
- Docker & Docker Compose installed

### Run with Docker

1. Clone the repository
```bash
git clone <your-repo-url>
cd inventory-app
```

2. Create `.env` file
```env
POSTGRES_USER=admin
POSTGRES_PASSWORD=admin123
POSTGRES_DB=inventorydb
DATABASE_URL=postgresql://admin:admin123@db:5432/inventorydb
REACT_APP_API_URL=http://localhost:8000
```

3. Start all services
```bash
docker-compose up --build
```

4. Open in browser
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/products` | List / Create products |
| PUT/DELETE | `/products/{id}` | Update / Delete product |
| GET/POST | `/customers` | List / Create customers |
| PUT/DELETE | `/customers/{id}` | Update / Delete customer |
| GET/POST | `/orders` | List / Create orders |
| DELETE | `/orders/{id}` | Delete order (restores stock) |
| GET | `/dashboard` | Dashboard stats |

## Business Rules

- Product SKUs must be unique
- Customer emails must be unique
- Orders are rejected if stock is insufficient
- Stock is automatically reduced when an order is placed
- Stock is restored when an order is deleted

## Live Demo

- Frontend: `https://inventory-app-2-nph5.onrender.com`
- Backend API: `https://inventory-app-v2vz.onrender.com`
- Docker Image: `https://hub.docker.com/r/aksharakreddy/inventory-app-backend`

## Author

Akshara Reddy
