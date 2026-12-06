AI-Model-Hub/
│
├── backend/
│
├── frontend/
│
├── documentation/
│
├── .gitignore
│
└── README.md


Package	Purpose
Django	Backend framework
Django REST Framework	REST API development
django-cors-headers	Connect React frontend to Django
python-dotenv	Environment variables
psycopg	PostgreSQL connection
Pillow	Image-related functionalitypip freeze > requirements.txt


backend/
│
├── venv/
├── config/
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   ├── asgi.py
│   └── wsgi.py
│
├── manage.py
└── requirements.txt


phase 2

AI-Model-Hub/
│
├── backend/
│   ├── config/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
│
├── documentation/
├── .gitignore
└── README.md

manage.py startapp core
backend/
│
├── config/
│
├── core/
│   ├── migrations/
│   ├── __init__.py
│   ├── admin.py
│   ├── apps.py
│   ├── models.py
│   ├── tests.py
│   └── views.py
│
├── manage.py
└── requirements.txt

after running the server
{
    "message": "Welcome to AI Model Hub API",
    "status": "success",
    "project": "AI Model Hub",
    "version": "1.0.0"
}

phase3
models.py
│
├── Provider
├── Category
├── AIModel
├── PricingRecord
├── BenchmarkResult
└── DataSource