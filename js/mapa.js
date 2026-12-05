const posicaoOng = [-6.8897, -38.5603];

const mapa = L.map("mapa").setView(posicaoOng, 15);


L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(mapa);

L.marker(posicaoOng)
  .addTo(mapa)
  .bindPopup(
    "<strong>Projeto Recomeço</strong><br>Rua Exemplo, 123 - Centro<br>Cajazeiras - PB",
  )
  .openPopup();
