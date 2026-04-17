# Le dice a Python que esto es un módulo.

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import Optional
from . import models, schemas, ai_service, storage_service
from .database import engine, get_db

# Esto es magia pura: Crea las tablas en Postgres si no existen
models.Base.metadata.create_all(bind=engine)
storage_service.init_storage()

app = FastAPI(title="SoftMedia ERP - Módulo Core")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # En producción se pone la URL real, por ahora permitimos todo
    allow_credentials=True,
    allow_methods=["*"],  # Permite GET, POST, PUT, DELETE
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"status": "Sistema Operativo", "modulo": "Marketing Core"}


@app.post("/campaigns/create")
def create_campaign(name: str, goal: str, db: Session = Depends(get_db)):
    # Creamos el objeto en Python
    new_campaign = models.Campaign(name=name, goal=goal)

    # Lo guardamos en la Base de Datos
    db.add(new_campaign)
    db.commit()
    db.refresh(new_campaign)

    return {
        "message": "Campaña creada exitosamente",
        "uuid": new_campaign.id,
        "status": new_campaign.status
    }


@app.get("/campaigns/")
def get_all_campaigns(db: Session = Depends(get_db)):
    # Esto busca TODAS las campañas en la base de datos
    campaigns = db.query(models.Campaign).all()
    return campaigns


@app.get("/campaigns/{campaign_id}")
def get_campaign(campaign_id: str, db: Session = Depends(get_db)):
    # Esto busca UNA campaña específica por su UUID
    campaign = db.query(models.Campaign).filter(models.Campaign.id == campaign_id).first()

    if not campaign:
        raise HTTPException(status_code=404, detail="Campaña no encontrada")

    return campaign


@app.put("/campaigns/{campaign_id}/status")
def update_campaign_status(campaign_id: str, new_status: str, db: Session = Depends(get_db)):
    # Esto cambia el semáforo de la campaña (Ej: de DRAFT a SCRIPTING)
    campaign = db.query(models.Campaign).filter(models.Campaign.id == campaign_id).first()

    if not campaign:
        raise HTTPException(status_code=404, detail="Campaña no encontrada")

    # Actualizamos el estado
    campaign.status = new_status
    db.commit()
    db.refresh(campaign)

    return {
        "message": f"Estado actualizado a {new_status}",
        "campaign_id": campaign.id,
        "current_status": campaign.status
    }


# ==========================================
# INTEROPERABILIDAD: MÓDULO GUIONES (JERSON)
# ==========================================
@app.post("/campaigns/{campaign_id}/scripts")
def receive_script(campaign_id: str, script_data: schemas.ScriptCreate, db: Session = Depends(get_db)):
    # 1. Verificamos que la campaña exista
    campaign = db.query(models.Campaign).filter(models.Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaña no encontrada. Dile a Jimmy que la cree primero.")

    # 2. Creamos el registro del guion vinculado a la campaña
    new_script = models.Script(
        campaign_id=campaign_id,
        content=script_data.content,
        version=script_data.version
    )
    db.add(new_script)
    db.commit()
    db.refresh(new_script)

    return {
        "message": "Guion recibido y almacenado",
        "script_id": new_script.id,
        "campaign_id": campaign_id
    }


# ==========================================
# INTEROPERABILIDAD: MÓDULO ASSETS (JAZMANY)
# ==========================================
@app.post("/campaigns/{campaign_id}/assets")
def receive_asset(campaign_id: str, asset_data: schemas.AssetCreate, db: Session = Depends(get_db)):
    # 1. Verificamos la campaña
    campaign = db.query(models.Campaign).filter(models.Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaña no encontrada.")

    # 2. Guardamos la referencia del archivo y sus etiquetas IA
    new_asset = models.Asset(
        campaign_id=campaign_id,
        file_url=asset_data.file_url,
        type=asset_data.type,
        tags=asset_data.tags
    )
    db.add(new_asset)
    db.commit()
    db.refresh(new_asset)

    return {
        "message": "Asset registrado con éxito",
        "asset_id": new_asset.id,
        "tags_detectados": new_asset.tags
    }


# ==========================================
# VISIÓN COMPLETA: DETALLES DE LA CAMPAÑA
# ==========================================
@app.get("/campaigns/{campaign_id}/details")
def get_campaign_details(campaign_id: str, db: Session = Depends(get_db)):
    # 1. Buscamos la campaña base
    campaign = db.query(models.Campaign).filter(models.Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaña no encontrada")

    # 2. Buscamos los guiones de Jerson vinculados a este UUID
    scripts = db.query(models.Script).filter(models.Script.campaign_id == campaign_id).all()

    # 3. Buscamos los assets de Jazmany vinculados a este UUID
    assets = db.query(models.Asset).filter(models.Asset.campaign_id == campaign_id).all()

    # 4. Devolvemos el "Paquete Maestro"
    return {
        "campaign": campaign,
        "scripts": scripts,
        "assets": assets
    }


# ==========================================
# MAGIA IA: AUTOGENERAR GUION (VERSIÓN SÍNCRONA ORIGINAL)
# ==========================================
@app.post("/campaigns/{campaign_id}/auto-script")
def auto_generate_script(campaign_id: str, db: Session = Depends(get_db)):
    # 1. Buscamos la campaña
    campaign = db.query(models.Campaign).filter(models.Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaña no encontrada")

    # 2. Llamamos al "Cerebro de IA" pasándole los datos de la campaña
    guion_texto = ai_service.generar_guion_ia(campaign.name, campaign.goal)

    # 3. Guardamos el resultado en la base de datos (como si Jerson lo hubiera enviado)
    new_script = models.Script(
        campaign_id=campaign_id,
        content=guion_texto,
        version="v1.0-IA"
    )
    db.add(new_script)

    # 4. Actualizamos el estado del semáforo general automáticamente
    campaign.status = "SCRIPTING"

    db.commit()

    return {
        "message": "Guion generado por IA exitosamente",
        "script": guion_texto,
        "new_status": campaign.status
    }


# ==========================================
# MAGIA DAM: SUBIR ARCHIVOS MULTIMEDIA REALES
# ==========================================
@app.post("/campaigns/{campaign_id}/upload-asset")
async def upload_real_asset(
    campaign_id: str,
    file: UploadFile = File(...),  # El archivo real (.mp4, .jpg)
    type: str = Form(...),         # Tipo: "PHOTO", "VIDEO_RAW"
    tags: str = Form(...),         # Etiquetas: "#evento, #rector"
    db: Session = Depends(get_db)
):
    # 1. Validamos campaña
    campaign = db.query(models.Campaign).filter(models.Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaña no encontrada")

    # 2. Leemos los bytes del archivo subido
    file_bytes = await file.read()

    # 3. Lo mandamos a nuestro bodeguero (MinIO)
    file_url = storage_service.upload_file_to_minio(file_bytes, file.filename, file.content_type)

    # 4. Guardamos la URL final y la data en Postgres
    new_asset = models.Asset(
        campaign_id=campaign_id,
        file_url=file_url,
        type=type,
        tags=tags
    )
    db.add(new_asset)
    db.commit()
    db.refresh(new_asset)

    return {
        "message": "Archivo subido exitosamente a la Bodega Digital",
        "asset_id": new_asset.id,
        "url": file_url
    }


# ==========================================
# NUEVO ENDPOINT: GENERAR GUION CON IA (VERSIÓN ASÍNCRONA Y PERSONALIZABLE)
# ==========================================
@app.post("/campaigns/generate-script")
async def generate_custom_script(
    campaign_name: str,
    target_audience: str,
    tone_of_voice: str,
    additional_instructions: Optional[str] = None,
    max_length: int = 500
):
    """
    Genera un guión publicitario usando IA (OpenAI).
    Parámetros:
    - campaign_name: Nombre de la campaña.
    - target_audience: Público objetivo (ej. "jóvenes de 18-25 años").
    - tone_of_voice: Tono (ej. "profesional", "divertido", "inspirador").
    - additional_instructions: Indicaciones extra opcionales.
    - max_length: Longitud máxima aproximada en palabras.
    """
    result = await ai_service.generate_campaign_script(
        campaign_name=campaign_name,
        target_audience=target_audience,
        tone_of_voice=tone_of_voice,
        additional_instructions=additional_instructions,
        max_length=max_length
    )
    if result.get("error"):
        raise HTTPException(status_code=500, detail=result["error"])
    return result