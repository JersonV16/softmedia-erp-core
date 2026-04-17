import time

def generar_guion_ia(nombre_campana: str, objetivo: str) -> str:
    """
    Este es el Wrapper de IA. 
    AQUÍ es donde Jerson conectará su modelo de NLP (BERT/GPT) en el futuro.
    Por ahora, simulamos el comportamiento de la IA para probar la arquitectura.
    """
    # Simulamos el tiempo de "pensamiento" de una red neuronal (1.5 segundos)
    time.sleep(1.5)
    
    objetivo_limpio = objetivo.lower()
    
    if objetivo_limpio == "ventas":
        guion = f"""🎬 GUION GENERADO POR IA (Modo Conversión)
---------------------------------------------------
[HOOK - 0:00-0:03s]: (Música rápida) ¿Estás listo para dar el siguiente paso? 
[CUERPO - 0:03-0:10s]: En nuestra nueva edición de '{nombre_campana}', abrimos cupos limitados. Aprende, crea y domina el mundo audiovisual.
[CTA - 0:10-0:15s]: (Señala abajo) ¡Inscríbete hoy en el link de la bio y asegura tu lugar en SoftMedia!"""

    else: # Branding
        guion = f"""🎬 GUION GENERADO POR IA (Modo Inspiracional)
---------------------------------------------------
[HOOK - 0:00-0:03s]: (Música cinemática) La creatividad no tiene límites cuando encuentras tu lugar.
[CUERPO - 0:03-0:10s]: Esto es un poco de lo que vivimos en '{nombre_campana}'. Pasión, cámaras y una comunidad increíble.
[CTA - 0:10-0:15s]: (Sonrisa a cámara) Síguenos y descubre lo que SoftMedia tiene para ti."""

    return guion