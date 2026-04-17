import os
import json
import logging
from typing import Optional, Dict, Any

from dotenv import load_dotenv
# Importamos AsyncOpenAI para mantener la compatibilidad asíncrona de FastAPI
from openai import AsyncOpenAI

# Cargar variables de entorno desde el archivo .env
load_dotenv()

# Configuración básica de logging para depuración
logger = logging.getLogger(__name__)

# --- Configuración del Modelo ---
# En este ejemplo usaremos OpenAI, pero la estructura es modular
# para que puedas añadir HuggingFace u otros en el futuro.
USE_OPENAI = True
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-3.5-turbo")  # O "gpt-4"

# Función principal para generar el guion
async def generate_campaign_script(
    campaign_name: str,
    target_audience: str,
    tone_of_voice: str,
    additional_instructions: Optional[str] = None,
    max_length: int = 500
) -> Dict[str, Any]:
    """
    Genera un guión publicitario usando un LLM.

    Args:
        campaign_name: Nombre de la campaña.
        target_audience: Descripción del público objetivo.
        tone_of_voice: Tono deseado (ej. "profesional", "divertido").
        additional_instructions: Instrucciones extra opcionales.
        max_length: Longitud máxima aproximada.

    Returns:
        Diccionario con "script", "suggestions", "model_used" y "error".
    """
    # Construcción del prompt
    prompt = f"""
    Crea un guión para una campaña publicitaria con los siguientes datos:
    - Nombre de la campaña: {campaign_name}
    - Público objetivo: {target_audience}
    - Tono de voz: {tone_of_voice}
    {f'- Instrucciones adicionales: {additional_instructions}' if additional_instructions else ''}
    - Longitud máxima: {max_length} palabras aproximadamente.

    El guión debe incluir un titular atractivo, un cuerpo persuasivo y un llamado a la acción claro.
    Devuelve únicamente el guión en texto plano, sin explicaciones adicionales.
    """

    try:
        if USE_OPENAI:
            return await _call_openai(prompt, max_length)
        else:
            # Aquí puedes añadir lógica para HuggingFace u otros modelos
            raise ValueError("No hay proveedor de IA habilitado o configurado.")
    except Exception as e:
        logger.exception("Error al generar el guión de campaña")
        return {
            "script": "",
            "suggestions": "",
            "model_used": "none",
            "error": str(e)
        }

async def _call_openai(prompt: str, max_length: int) -> Dict[str, Any]:
    """Maneja la llamada a la API de OpenAI de forma asíncrona."""
    if not OPENAI_API_KEY:
        raise ValueError("La API Key de OpenAI no está configurada en el archivo .env")

    # Inicializa el cliente asíncrono de OpenAI
    client = AsyncOpenAI(api_key=OPENAI_API_KEY)

    response = await client.chat.completions.create(
        model=OPENAI_MODEL,
        messages=[
            {"role": "system", "content": "Eres un redactor publicitario experto."},
            {"role": "user", "content": prompt}
        ],
        max_tokens=max_length,
        temperature=0.7,  # Controla la creatividad (0.0 = predecible, 1.0 = creativo)
    )
    script = response.choices[0].message.content.strip()
    return {
        "script": script,
        "suggestions": "Considera añadir un eslogan corto y un hashtag para redes sociales.",
        "model_used": f"openai/{OPENAI_MODEL}",
        "error": None
    }