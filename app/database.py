#La conexion entre python y postgreSQL. Aqui se crean las tablas y se hacen las consultas a la base de datos.

import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from dotenv import load_dotenv

# Carga las variables de tu archivo .env
load_dotenv()

# Obtiene la URL de conexión
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL")

# Crea el motor de conexión
engine = create_engine(SQLALCHEMY_DATABASE_URL)

# Crea la fábrica de sesiones para hablar con la DB
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base para nuestros modelos
Base = declarative_base()

# Función para obtener la DB en nuestros endpoints
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()