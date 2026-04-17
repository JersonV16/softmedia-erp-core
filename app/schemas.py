from pydantic import BaseModel
from typing import Optional

# Contrato para lo que te enviará Jerson (Módulo Guiones)
class ScriptCreate(BaseModel):
    content: str  # El texto del guion generado por su IA
    version: str = "v1.0"

# Contrato para lo que te enviará Jazmany (Módulo Assets)
class AssetCreate(BaseModel):
    file_url: str # Ej: "https://storage.softmedia/evento/foto1.jpg"
    type: str     # Ej: "PHOTO" o "VIDEO_RAW"
    tags: str     # Ej: "#rector, #auditorio"