window.CONFIG = {
  // WhatsApp para confirmaciones (Panamá +507)
  whatsapp: '50769143683',

  // Fecha y hora del evento (hora de Panamá, UTC-5)
  fechaEvento: '2027-01-30T19:30:00-05:00',

  // Fecha límite para confirmar (déjala vacía para no mostrarla)
  confirmarAntesDe: '',

  musica: 'musica/cancion.mp3'
};

// Datos que usa panel.html. scriptUrl: la URL /exec del Apps Script de ESTA invitación
// (vacía = las confirmaciones y canciones llegan por WhatsApp)
window.INVITACION = {
  nombre: 'Isabella Pareja Avilés',
  fechaTexto: 'Sábado 30 de enero de 2027',
  hora: '7:30 p. m. · Hotel Ciudad David',
  scriptUrl: ''
};
