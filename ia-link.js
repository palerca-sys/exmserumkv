async function abrirIA(pregunta, respuestaIncorrecta) {
    const mensaje = `¿Por qué "${respuestaIncorrecta}" no es correcta? Responde de forma directa y breve, como: "[Opción] no es correcta porque...". Máximo 2 oraciones. No menciones cuál es la respuesta correcta.`;
    
    try {
        await navigator.clipboard.writeText(mensaje);
        alert('Mensaje copiado. Pégalo en Gemini (Ctrl+V)');
    } catch (error) {
        console.log('No se pudo copiar:', mensaje);
    }
    
    window.open('https://gemini.google.com/app', '_blank');
}