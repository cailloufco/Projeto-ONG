

const form = document.getElementById("form-voluntario");
const msgFinal = document.getElementById("msg-voluntario");
const statusCep = document.getElementById("status-cep");

// pedi pra IA criar umas regras e mascaras como a do cpf , numero , email e etc pq eu não soube 
const regras = {
  nome: {
    valida: (v) => v.trim().length >= 3 && /^[A-Za-zÀ-ÿ' ]+$/.test(v.trim()),
    erro: "Digite seu nome completo (só letras, mínimo 3).",
  },
  email: {
    valida: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    erro: "Digite um e-mail válido. Ex.: nome@email.com",
  },
  telefone: {
    valida: (v) => {
      const n = v.replace(/\D/g, "");
      return n.length === 10 || n.length === 11;
    },
    erro: "Digite um telefone com DDD. Ex.: (83) 99999-9999",
  },
  cep: {
    valida: (v) => v.replace(/\D/g, "").length === 8,
    erro: "O CEP deve ter 8 números.",
  },
  rua: { valida: (v) => v.trim().length >= 2, erro: "Informe a rua." },
  numero: { valida: (v) => v.trim().length >= 1, erro: "Informe o número (ou S/N)." },
  bairro: { valida: (v) => v.trim().length >= 2, erro: "Informe o bairro." },
  cidade: { valida: (v) => v.trim().length >= 2, erro: "Informe a cidade." },
  uf: { valida: (v) => /^[A-Za-z]{2}$/.test(v.trim()), erro: "Use a sigla do estado. Ex.: PB" },
  senha: {
    valida: (v) => v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v),
    erro: "Mínimo 8 caracteres, com letras e números.",
  },
  confirmar: {
    valida: (v) => v !== "" && v === document.getElementById("senha").value,
    erro: "As senhas não coincidem.",
  },
  disponibilidade: { valida: (v) => v !== "", erro: "Selecione uma opção." },
  termos: { valida: () => document.getElementById("termos").checked, erro: "É preciso concordar para continuar." },
};


function validarCampo(id) {
  const campo = document.getElementById(id);
  const erro = document.getElementById("erro-" + id);
  const regra = regras[id];
  const ok = regra.valida(campo.value);

  campo.classList.toggle("valido", ok);
  campo.classList.toggle("invalido", !ok);
  erro.textContent = ok ? "" : regra.erro;
  return ok;
}

function mascaraTelefone(valor) {
  const n = valor.replace(/\D/g, "").slice(0, 11);
  if (n.length <= 2) return n;
  if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
  if (n.length <= 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
  return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
}

function mascaraCep(valor) {
  const n = valor.replace(/\D/g, "").slice(0, 8);
  return n.length > 5 ? `${n.slice(0, 5)}-${n.slice(5)}` : n;
}



async function buscarCep(cep) {
  statusCep.textContent = "Buscando endereço...";
  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const dados = await resposta.json();

    if (dados.erro) {
      statusCep.textContent = "CEP não encontrado. Preencha o endereço manualmente.";
      return;
    }

    document.getElementById("rua").value = dados.logradouro;
    document.getElementById("bairro").value = dados.bairro;
    document.getElementById("cidade").value = dados.localidade;
    document.getElementById("uf").value = dados.uf;
    statusCep.textContent = "Endereço encontrado! Agora é só informar o número.";

    ["rua", "bairro", "cidade", "uf"].forEach(validarCampo);
    document.getElementById("numero").focus();
  } catch (erro) {
    statusCep.textContent = "Não foi possível buscar o CEP. Preencha manualmente.";
  }
}


Object.keys(regras).forEach(function (id) {
  const campo = document.getElementById(id);
  
  const evento = campo.type === "checkbox" || campo.tagName === "SELECT" ? "change" : "input";

  campo.addEventListener(evento, function () {
    if (id === "telefone") campo.value = mascaraTelefone(campo.value);
    if (id === "cep") campo.value = mascaraCep(campo.value);
    if (id === "uf") campo.value = campo.value.toUpperCase();

    validarCampo(id);


    if (id === "senha" && document.getElementById("confirmar").value !== "") {
      validarCampo("confirmar");
    }

    if (id === "cep" && campo.value.replace(/\D/g, "").length === 8) {
      buscarCep(campo.value.replace(/\D/g, ""));
    }
  });
});


form.addEventListener("submit", function (event) {
  event.preventDefault();

  let primeiroInvalido = null;
  Object.keys(regras).forEach(function (id) {
    if (!validarCampo(id) && !primeiroInvalido) {
      primeiroInvalido = document.getElementById(id);
    }
  });

  if (primeiroInvalido) {
    msgFinal.textContent = "Corrija os campos destacados e tente novamente.";
    msgFinal.className = "msg erro";
    primeiroInvalido.focus();
    return;
  }

  const primeiroNome = document.getElementById("nome").value.trim().split(" ")[0];
  msgFinal.textContent = `Obrigado, ${primeiroNome}! Recebemos seu cadastro e entraremos em contato.`;
  msgFinal.className = "msg sucesso";

  form.reset();
  form.querySelectorAll(".valido, .invalido").forEach(function (el) {
    el.classList.remove("valido", "invalido");
  });
  statusCep.textContent = "Digite o CEP e preenchemos o endereço para você.";
});
