let examenesDisponibles = [];
let examenActual = null;
let preguntas = [];
let indiceActual = 0;
let puntaje = 0;
let temporizador = null;
let tiempoRestante = 0;
let tiempoLimite = 0;
let usuariosCargados = [];
let usuarioLogueado = '';

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function reproducirSonidoCorrecto() {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523, now);
    osc.frequency.setValueAtTime(659, now + 0.1);
    osc.frequency.setValueAtTime(784, now + 0.2);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
    osc.start(now);
    osc.stop(now + 0.4);
}

function reproducirSonidoIncorrecto() {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.setValueAtTime(200, now + 0.15);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.3);
}

const login = document.getElementById('login');
const inicio = document.getElementById('inicio');
const examen = document.getElementById('examen');
const resultados = document.getElementById('resultados');

const btnLogin = document.getElementById('btn-login');
const btnIniciar = document.getElementById('btn-iniciar');
const btnCerrarSesion = document.getElementById('btn-cerrar-sesion');
const btnSiguiente = document.getElementById('btn-siguiente');
const btnReiniciar = document.getElementById('btn-reiniciar');
const btnFinalizar = document.getElementById('btn-finalizar');
const btnTogglePassword = document.getElementById('btn-toggle-password');
const btnLeer = document.getElementById('btn-leer');

const loginUsuario = document.getElementById('login-usuario');
const loginContraseña = document.getElementById('login-contraseña');
const loginError = document.getElementById('login-error');

const usuarioIdentificado = document.getElementById('usuario-identificado');
const selectExamen = document.getElementById('select-examen');
const usuarioNombre = document.getElementById('usuario-nombre');
const numPregunta = document.getElementById('num-pregunta');
const totalPreguntas = document.getElementById('total-preguntas');
const temporizadorDisplay = document.getElementById('temporizador');
const enunciado = document.getElementById('enunciado');
const opcionesContainer = document.getElementById('opciones');
const retroalimentacion = document.getElementById('retroalimentacion');

const resultadoExamen = document.getElementById('resultado-examen');
const resultadoNombre = document.getElementById('resultado-nombre');
const resultadoPuntaje = document.getElementById('resultado-puntaje');
const resultadoTiempo = document.getElementById('resultado-tiempo');

async function cargarListaExamenes() {
    try {
        const response = await fetch('examenes.json');
        if (!response.ok) {
            throw new Error('No se pudo cargar la lista de exámenes');
        }
        examenesDisponibles = await response.json();
        actualizarSelectExamenes();
    } catch (error) {
        console.error('Error:', error);
        selectExamen.innerHTML = '<option value="">Error al cargar exámenes</option>';
    }
}

function actualizarSelectExamenes() {
    selectExamen.innerHTML = '<option value="">Selecciona un examen</option>';
    examenesDisponibles.forEach((examen, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `${examen.nombre} - ${examen.especialidad}`;
        selectExamen.appendChild(option);
    });
}

async function cargarPreguntasExamen(index) {
    const examenInfo = examenesDisponibles[index];
    try {
        const response = await fetch(examenInfo.archivo);
        if (!response.ok) {
            throw new Error('No se pudo cargar el examen');
        }
        const data = await response.json();
        if (!data.preguntas || !Array.isArray(data.preguntas) || data.preguntas.length === 0) {
            throw new Error('El examen no tiene preguntas');
        }
        for (let i = 0; i < data.preguntas.length; i++) {
            const p = data.preguntas[i];
            if (!p.pregunta || !p.opciones || p.respuesta === undefined) {
                throw new Error(`La pregunta ${i + 1} tiene un formato incorrecto`);
            }
        }
        return data;
    } catch (error) {
        alert('Error al cargar el examen: ' + error.message);
        return null;
    }
}

function formatearTiempo(segundos) {
    const mins = Math.floor(segundos / 60);
    const secs = segundos % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function iniciarTemporizador() {
    if (tiempoLimite === 0) {
        temporizadorDisplay.textContent = 'Sin límite';
        return;
    }

    tiempoRestante = tiempoLimite * 60;
    temporizadorDisplay.textContent = formatearTiempo(tiempoRestante);

    temporizador = setInterval(() => {
        tiempoRestante--;
        temporizadorDisplay.textContent = formatearTiempo(tiempoRestante);

        if (tiempoRestante <= 300 && tiempoRestante > 120) {
            temporizadorDisplay.classList.add('advertencia-amarillo');
            temporizadorDisplay.classList.remove('advertencia-rojo');
        } else if (tiempoRestante <= 120) {
            temporizadorDisplay.classList.remove('advertencia-amarillo');
            temporizadorDisplay.classList.add('advertencia-rojo');
        }

        if (tiempoRestante <= 0) {
            clearInterval(temporizador);
            mostrarResultados();
        }
    }, 1000);
}

function detenerTemporizador() {
    if (temporizador) {
        clearInterval(temporizador);
        temporizador = null;
    }
}

function mezclarArray(array) {
    const copia = [...array];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
}

function mostrarPregunta() {
    const pregunta = preguntas[indiceActual];
    numPregunta.textContent = pregunta.numero;
    totalPreguntas.textContent = `de ${preguntas.length}`;
    enunciado.textContent = pregunta.pregunta;

    opcionesContainer.innerHTML = '';
    retroalimentacion.classList.add('oculto');
    btnSiguiente.classList.add('oculto');
    ocultarReintentar();
    detenerLectura();

    const opcionesMezcladas = mezclarArray(
        pregunta.opciones.map((texto, idx) => ({ texto, indiceOriginal: idx }))
    );

    opcionesMezcladas.forEach((opcion) => {
        const boton = document.createElement('button');
        boton.className = 'opcion';
        boton.textContent = opcion.texto;
        boton.dataset.indice = opcion.indiceOriginal;
        boton.addEventListener('click', () => seleccionarRespuesta(opcion.indiceOriginal));
        opcionesContainer.appendChild(boton);
    });
}

function seleccionarRespuesta(indice) {
    const pregunta = preguntas[indiceActual];
    const opciones = opcionesContainer.querySelectorAll('.opcion');
    const esCorrecta = indice === pregunta.respuesta;

    if (esCorrecta) {
        reproducirSonidoCorrecto();
        opciones.forEach((opcion) => {
            opcion.disabled = true;
            if (parseInt(opcion.dataset.indice) === pregunta.respuesta) {
                opcion.classList.add('correcta');
            }
        });

        retroalimentacion.classList.remove('oculto', 'correcto', 'incorrecto');
        retroalimentacion.classList.add('correcto');
        retroalimentacion.innerHTML = `<strong>¡Correcto! ✓</strong>`;
        puntaje++;
        btnSiguiente.classList.remove('oculto');
        ocultarReintentar();
    } else {
        reproducirSonidoIncorrecto();
        opciones.forEach((opcion) => {
            opcion.disabled = true;
            if (parseInt(opcion.dataset.indice) === indice) {
                opcion.classList.add('incorrecta');
            }
        });

        retroalimentacion.classList.remove('oculto', 'correcto', 'incorrecto');
        retroalimentacion.classList.add('incorrecto');
        retroalimentacion.innerHTML = `<strong>Incorrecto ✗</strong>`;
        mostrarReintentar();
    }
}

function mostrarReintentar() {
    let btnReintentar = document.getElementById('btn-reintentar');
    if (!btnReintentar) {
        btnReintentar = document.createElement('button');
        btnReintentar.id = 'btn-reintentar';
        btnReintentar.textContent = 'Reintentar';
        btnReintentar.addEventListener('click', reintentarPregunta);
        retroalimentacion.insertAdjacentElement('afterend', btnReintentar);
    }
    btnReintentar.classList.remove('oculto');
}

function ocultarReintentar() {
    const btnReintentar = document.getElementById('btn-reintentar');
    if (btnReintentar) {
        btnReintentar.classList.add('oculto');
    }
}

function reintentarPregunta() {
    mostrarPregunta();
}

function leerPregunta() {
    if (speechSynthesis.speaking) {
        detenerLectura();
        return;
    }

    const texto = enunciado.textContent;
    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = 'es-ES';
    utterance.rate = 0.7;

    utterance.onstart = () => btnLeer.classList.add('leyendo');
    utterance.onend = () => btnLeer.classList.remove('leyendo');
    utterance.onerror = () => btnLeer.classList.remove('leyendo');

    speechSynthesis.speak(utterance);
}

function detenerLectura() {
    speechSynthesis.cancel();
    btnLeer.classList.remove('leyendo');
}

function siguientePregunta() {
    indiceActual++;
    if (indiceActual < preguntas.length) {
        mostrarPregunta();
    } else {
        mostrarResultados();
    }
}

function mostrarResultados() {
    detenerTemporizador();
    examen.classList.remove('activa');
    resultados.classList.add('activa');

    resultadoExamen.textContent = `${examenActual.nombre} - ${examenActual.especialidad}`;
    resultadoNombre.textContent = `Nombre: ${usuarioLogueado}`;
    resultadoPuntaje.textContent = `${puntaje}/${preguntas.length}`;

    if (tiempoLimite === 0) {
        resultadoTiempo.textContent = 'Tiempo: Sin límite';
    } else {
        const tiempoUsado = tiempoLimite * 60 - tiempoRestante;
        resultadoTiempo.textContent = `Tiempo: ${formatearTiempo(tiempoUsado)}`;
    }
}

function obtenerTiempoSeleccionado() {
    const radios = document.querySelectorAll('input[name="tiempo"]');
    for (const radio of radios) {
        if (radio.checked) {
            return parseInt(radio.value);
        }
    }
    return 60;
}

async function iniciarExamen() {
    const examenIndex = selectExamen.value;

    if (examenIndex === '') {
        selectExamen.style.borderColor = '#e74c3c';
        selectExamen.focus();
        return;
    }

    const preguntasCargadas = await cargarPreguntasExamen(parseInt(examenIndex));
    if (!preguntasCargadas) return;

    examenActual = examenesDisponibles[parseInt(examenIndex)];
    preguntas = preguntasCargadas.preguntas;
    tiempoLimite = obtenerTiempoSeleccionado();
    usuarioNombre.textContent = usuarioLogueado;

    inicio.classList.remove('activa');
    examen.classList.add('activa');

    indiceActual = 0;
    puntaje = 0;

    iniciarTemporizador();
    mostrarPregunta();
}

function reiniciarExamen() {
    detenerTemporizador();
    resultados.classList.remove('activa');
    inicio.classList.add('activa');
    selectExamen.value = '';
    temporizadorDisplay.textContent = '--:--';
    temporizadorDisplay.classList.remove('advertencia-amarillo', 'advertencia-rojo');
}

function finalizarExamen() {
    const respondidas = indiceActual + (puntaje > 0 ? 1 : 0);
    const total = preguntas.length;
    const sinResponder = total - respondidas;

    let mensaje = '¿Estás seguro de finalizar el examen?';
    if (sinResponder > 0) {
        mensaje += `\n\nTe quedan ${sinResponder} pregunta(s) sin responder.`;
    }

    if (confirm(mensaje)) {
        mostrarResultados();
    }
}

btnIniciar.addEventListener('click', iniciarExamen);
btnSiguiente.addEventListener('click', siguientePregunta);
btnReiniciar.addEventListener('click', reiniciarExamen);
btnFinalizar.addEventListener('click', finalizarExamen);
btnLeer.addEventListener('click', leerPregunta);

function cerrarSesion() {
    usuarioLogueado = '';
    inicio.classList.remove('activa');
    login.classList.add('activa');
    loginUsuario.value = '';
    loginContraseña.value = '';
    selectExamen.value = '';
}

btnCerrarSesion.addEventListener('click', cerrarSesion);

selectExamen.addEventListener('change', () => {
    selectExamen.style.borderColor = '#e0e0e0';
});

async function cargarUsuarios() {
    try {
        const response = await fetch('usuarios.json');
        if (!response.ok) throw new Error('No se pudo cargar usuarios');
        usuariosCargados = await response.json();
    } catch (error) {
        console.error('Error cargando usuarios:', error);
        usuariosCargados = [];
    }
}

function validarLogin() {
    const usuario = loginUsuario.value.trim();
    const contraseña = loginContraseña.value;

    if (!usuario || !contraseña) {
        loginError.classList.remove('oculto');
        loginError.textContent = 'Completa todos los campos';
        return;
    }

    const encontrado = usuariosCargados.find(
        u => u.usuario === usuario && u.contraseña === contraseña
    );

    if (encontrado) {
        usuarioLogueado = usuario;
        usuarioIdentificado.textContent = usuario;
        login.classList.remove('activa');
        inicio.classList.add('activa');
        loginError.classList.add('oculto');
    } else {
        loginError.classList.remove('oculto');
        loginError.textContent = 'Usuario o contraseña incorrectos';
        loginContraseña.value = '';
        loginContraseña.focus();
    }
}

btnLogin.addEventListener('click', validarLogin);

loginContraseña.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') validarLogin();
});

loginUsuario.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loginContraseña.focus();
});

btnTogglePassword.addEventListener('click', () => {
    const tipo = loginContraseña.type === 'password' ? 'text' : 'password';
    loginContraseña.type = tipo;
});

loginUsuario.addEventListener('input', () => {
    loginError.classList.add('oculto');
});

loginContraseña.addEventListener('input', () => {
    loginError.classList.add('oculto');
});

cargarUsuarios();
cargarListaExamenes();
