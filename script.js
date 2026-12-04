const form = document.querySelector(".formulario");

form.addEventListener("submit", function (event) {
  event.preventDefault();

  //   tive que pesquisar como que faço pra conseguir o valor de um elemento  radio
  const valorDoado = document.querySelector(
    'input[name="valor"]:checked',
  ).value;

  window.alert(`Agradecemos o valor doado! \nR$${valorDoado}`)
  console.log(valorDoado);
});
