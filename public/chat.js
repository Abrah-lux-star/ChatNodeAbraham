var socket = io.connect('http://localhost:4000');
var persona = document.getElementById('persona');
var appChat = document.getElementById('app-chat');
var panelBienvenida = document.getElementById('panel-bienvenida');
var usuario = document.getElementById('usuario');
var mensaje = document.getElementById('mensaje');
var botonEnviar = document.getElementById('enviar');
var escribiendoMensaje = document.getElementById('escribiendo-mensaje');
var output = document.getElementById('output');

// 🔊 Sonido de notificación agradable (tipo ding)
function playNotification() {
    try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();

        // Primer "ding" agudo
        var osc1 = ctx.createOscillator();
        var gain1 = ctx.createGain();
        osc1.type = "sine";
        osc1.frequency.setValueAtTime(1047, ctx.currentTime); // nota Do6
        gain1.gain.setValueAtTime(0.2, ctx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc1.connect(gain1).connect(ctx.destination);
        osc1.start();
        osc1.stop(ctx.currentTime + 0.4);

        // Segundo "ding" grave (da sensación iOS)
        var osc2 = ctx.createOscillator();
        var gain2 = ctx.createGain();
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(784, ctx.currentTime + 0.1); // nota Sol5
        gain2.gain.setValueAtTime(0.15, ctx.currentTime + 0.1);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc2.connect(gain2).connect(ctx.destination);
        osc2.start(ctx.currentTime + 0.1);
        osc2.stop(ctx.currentTime + 0.5);

        setTimeout(() => ctx.close(), 600);
    } catch (e) {
        console.log("Error al reproducir sonido", e);
    }
}

// ✅ Enviar mensaje
botonEnviar.addEventListener('click', function(){
    if(mensaje.value){
        socket.emit('chat', {
            mensaje: mensaje.value,
            usuario: usuario.value
        });
        playNotification(); // sonido al enviar
    }
    mensaje.value = '';
});

// ✅ Al escribir
mensaje.addEventListener('keyup', function(){
    if(persona.value){
        socket.emit('typing', {
            nombre: usuario.value,
            texto: mensaje.value
        });
        playNotification(); // sonido al escribir
    }
});

// ✅ Al recibir
socket.on('chat', function(data){
    escribiendoMensaje.innerHTML = '';
    output.innerHTML += '<p><strong>' + data.usuario + ':</strong> ' + data.mensaje + '</p>';
    playNotification(); // sonido al recibir
});

socket.on('typing', function(data){
    if(data.texto){
        escribiendoMensaje.innerHTML = '<p><em>' + data.nombre + ' está escribiendo un mensaje...</em></p>';
    }else{
        escribiendoMensaje.innerHTML = '';
    }
});

function ingresarAlChat(){
    if(persona.value){
        panelBienvenida.style.display = "none";
        appChat.style.display = "block";
        var nombreDeUsuario = persona.value;
        usuario.value = nombreDeUsuario;
        usuario.readOnly = true;
    }
}
