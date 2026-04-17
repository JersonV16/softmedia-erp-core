from minio import Minio
import uuid
import os

# Configuración de conexión al contenedor de MinIO
minio_client = Minio(
    "127.0.0.1:39000", # <-- Usando el puerto definitivo
    access_key="softmedia_admin",
    secret_key="tesis_master_2026",
    secure=False # Falso porque estamos en local (no HTTPS)
)

BUCKET_NAME = "softmedia-assets"

def init_storage():
    """Crea el bucket base si no existe al arrancar el servidor"""
    found = minio_client.bucket_exists(BUCKET_NAME)
    if not found:
        minio_client.make_bucket(BUCKET_NAME)
        # Hacemos que el bucket sea público para poder ver las fotos en React
        policy = f'{{"Version":"2012-10-17","Statement":[{{"Effect":"Allow","Principal":{{"AWS":["*"]}},"Action":["s3:GetObject"],"Resource":["arn:aws:s3:::{BUCKET_NAME}/*"]}}]}}'
        minio_client.set_bucket_policy(BUCKET_NAME, policy)

def upload_file_to_minio(file_bytes, filename, content_type):
    """Sube un archivo y devuelve la URL final"""
    # Generamos un nombre único para que no se sobreescriban archivos con el mismo nombre
    unique_filename = f"{uuid.uuid4()}-{filename}"
    
    # Subimos el archivo a MinIO
    import io
    minio_client.put_object(
        BUCKET_NAME, 
        unique_filename, 
        io.BytesIO(file_bytes), 
        len(file_bytes),
        content_type=content_type
    )
    
    # Devolvemos la URL pública donde vivirá el archivo
    return f"http://localhost:39000/{BUCKET_NAME}/{unique_filename}"