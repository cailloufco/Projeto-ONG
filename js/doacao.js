const formDoacao = document.getElementById("form-doacao");
const msgDoacao = document.getElementById("msg-doacao");
const radios = document.querySelectorAll('input[name="valor"]');
const outroValor = document.getElementById("outro-valor");

const valorBrl = document.getElementById("valor-brl");
const moeda = document.getElementById("moeda");
const valorConvertido = document.getElementById("valor-convertido");
const impacto = document.getElementById("impacto");
const cotacaoInfo = document.getElementById("cotacao-info");


const cotacoes = { USD: null, EUR: null };


const CUSTO_ANIMAL_DIA = 5; 


function formatar(valor, codigo) {
  const locais = { BRL: "pt-BR", USD: "en-US", EUR: "de-DE" };
  return new Intl.NumberFormat(locais[codigo], {
    style: "currency",
    currency: codigo,
  }).format(valor);
}


function mostrarMensagem(texto, tipo) {
  msgDoacao.textContent = texto;
  msgDoacao.className = "msg " + tipo;
}


function atualizarConversao() {
  const valor = parseFloat(valorBrl.value);

  if (!valor || valor <= 0) {
    valorConvertido.textContent = "---";
    impacto.textContent = "Digite um valor para ver o impacto da doação.";
    return;
  }

 
  const animais = Math.floor(valor / CUSTO_ANIMAL_DIA);
  impacto.textContent = `Com ${formatar(valor, "BRL")} você alimenta ${animais} animais por um dia.`;

  const taxa = cotacoes[moeda.value];
  if (!taxa) {
    valorConvertido.textContent = "Cotação indisponível";
    return;
  }

  valorConvertido.textContent = formatar(valor / taxa, moeda.value);
}


async function carregarCotacoes() {
  try {
    const resposta = await fetch(
      "https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL",
    );
    if (!resposta.ok) throw new Error("Erro na API");

    const dados = await resposta.json();
   
    cotacoes.USD = parseFloat(dados.USDBRL.bid);
    cotacoes.EUR = parseFloat(dados.EURBRL.bid);

    cotacaoInfo.classList.remove("erro");
    cotacaoInfo.textContent = `Cotação atual: 1 USD = ${formatar(cotacoes.USD, "BRL")} | 1 EUR = ${formatar(cotacoes.EUR, "BRL")}`;
    atualizarConversao();
  } catch (erro) {
    cotacaoInfo.classList.add("erro");
    cotacaoInfo.textContent =
      "Não foi possível carregar a cotação agora. Tente novamente mais tarde.";
  }
}


radios.forEach(function (radio) {
  radio.addEventListener("change", function () {
    outroValor.value = "";
    valorBrl.value = radio.value;
    atualizarConversao();
  });
});


outroValor.addEventListener("input", function () {
  radios.forEach(function (radio) {
    radio.checked = false;
  });
  valorBrl.value = outroValor.value;
  atualizarConversao();
});

valorBrl.addEventListener("input", atualizarConversao);
moeda.addEventListener("change", atualizarConversao);

formDoacao.addEventListener("submit", function (event) {
  event.preventDefault();

  const marcado = document.querySelector('input[name="valor"]:checked');
  const valor = marcado ? parseFloat(marcado.value) : parseFloat(outroValor.value);

  if (!valor || valor <= 0) {
    mostrarMensagem("Escolha um valor ou digite quanto deseja doar.", "erro");
    return;
  }

  mostrarMensagem(`Agradecemos a doação de ${formatar(valor, "BRL")}! 🐶🐱`, "sucesso");
  formDoacao.reset();
});

carregarCotacoes();
