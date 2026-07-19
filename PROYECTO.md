# Proyecto Examen SERUM

## Estructura del proyecto

```
C:\Users\PC\examen\
├── index.html          ← Interfaz principal
├── style.css           ← Diseño profesional
├── script.js           ← Lógica del examen
├── ia-link.js          ← Enlace a Gemini para explicaciones
├── examenes.json       ← Lista maestra de exámenes
└── EXAMEN/
    ├── serum_2024_i.json
    └── serum_2024_ii.json
```

## Funcionalidades implementadas

### Pantalla de Inicio
- Campo para nombre del usuario
- Selector de examen (carga desde examenes.json)
- Selector de tiempo (30, 60, 90, 120 min o sin límite)
- Botón "Iniciar Examen"

### Examen
- Barra superior con: nombre, temporizador, progreso, botón Finalizar
- Preguntas con opciones mezcladas aleatoriamente
- Mensaje "¡Correcto! ✓" con explicación al acertar
- Mensaje "Incorrecto ✗" con explicación específica de por qué falló
- Botón "¿Por qué? Pregúntale a Gemini" que copia el prompt y abre Gemini
- Botón "Reintentar" al fallar
- Botón "Siguiente" al acertar

### Temporizador
- Cuenta regresiva
- Advertencia amarilla a 5 minutos
- Advertencia roja parpadeante a 2 minutos
- Finaliza automáticamente al agotarse

### Resultados
- Nombre del examen
- Nombre del usuario
- Puntaje (correctas/total)
- Tiempo empleado
- Botón Reiniciar

### Función "Finalizar"
- Botón en la barra superior
- Muestra confirmación con cantidad de preguntas sin responder
- Regresa al inicio

## Agregar un nuevo examen

1. Crear archivo JSON en carpeta `EXAMEN/`:

```json
[
    {
        "pregunta": "¿Pregunta?",
        "opciones": ["A", "B", "C", "D"],
        "respuesta": 0,
        "explicacion": "Explicación de la respuesta correcta",
        "explicaciones_opciones": {
            "1": "Por qué B no es correcta",
            "2": "Por qué C no es correcta",
            "3": "Por qué D no es correcta"
        }
    }
]
```

2. Agregar en `examenes.json`:

```json
[
    {
        "nombre": "Nombre del Examen",
        "archivo": "EXAMEN/archivo.json"
    }
]
```

## Notas importantes

- Los exámenes se guardan en la carpeta `EXAMEN/`
- Las opciones se mezclan aleatoriamente en cada pregunta
- La función de IA (Gemini) copia el prompt al portapapeles y abre Gemini
- No requiere servidor ni API key
- Funciona abriendo index.html directamente

## Pendiente

- [ ] Agregar exámenes reales del PDF
- [ ] Subir a GitHub
- [ ] Probar en diferentes navegadores
