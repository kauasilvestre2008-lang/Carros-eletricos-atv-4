"use strict";

/* Catálogo: carrega dados.json, gera os cards com data-*, filtra por botões
   (dataset + classe ativa), abre detalhes em <dialog> e compara modelos. */

const CHAVE_FAVORITOS = "carros-eletricos:favoritos";
const MAX_COMPARAR = 3;

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });

let carros = [];
let favoritos = carregarFavoritos();
let comparando = [];
let atual = null; // carro aberto no dialog
const filtros = { tipo: "", categoria: "" };

const el = {};

document.addEventListener("DOMContentLoaded", iniciar);

async function iniciar() {
  [
    "busca", "ordem", "so-favoritos", "lista", "contador", "erro", "vazio", "tpl-carro",
    "filtros", "filtro-categoria", "dialogo", "dlg-titulo", "dlg-img", "dlg-legenda",
    "dlg-lista", "dlg-fechar", "comparador", "comp-tabela", "comp-limpar",
  ].forEach((id) => (el[id] = document.getElementById(id)));

  // Impede o envio do formulário de filtros (sem handler inline).
  el.filtros.addEventListener("submit", (e) => e.preventDefault());

  try {
    const r = await fetch("dados.json");
    if (!r.ok) throw new Error("HTTP " + r.status);
    carros = await r.json();
  } catch (e) {
    el.contador.textContent = "";
    el.erro.hidden = false;
    el.erro.textContent =
      "Não foi possível carregar o catálogo. Se você abriu o arquivo direto no navegador, use o site publicado ou o Live Server.";
    console.error(e);
    return;
  }

  criarBotoesDeCategoria();

  [el.busca, el.ordem, el["so-favoritos"]].forEach((campo) => {
    campo.addEventListener("input", atualizar);
    campo.addEventListener("change", atualizar);
  });

  el.filtros.addEventListener("click", aoClicarFiltro);
  el.lista.addEventListener("click", aoClicarCartao);
  el["comp-limpar"].addEventListener("click", () => {
    comparando = [];
    atualizar();
  });
  // Se a foto do modelo não existir na pasta, mostra a ilustração da categoria.
  el["dlg-img"].addEventListener("error", () => {
    if (!atual || el["dlg-img"].getAttribute("src") === atual.imagem_ilustracao) return;
    el["dlg-img"].setAttribute("src", atual.imagem_ilustracao);
    el["dlg-img"].setAttribute("alt", atual.alt_ilustracao);
    el["dlg-legenda"].textContent = "Ilustração da categoria; ainda não há foto deste modelo.";
  });
  el["dlg-fechar"].addEventListener("click", () => el.dialogo.close());
  el.dialogo.addEventListener("click", (e) => {
    if (e.target === el.dialogo) el.dialogo.close(); // clique fora do conteúdo
  });

  atualizar();
}

/* ---------- Filtros por botões ---------- */

function criarBotoesDeCategoria() {
  const categorias = [...new Set(carros.map((c) => c.categoria))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  categorias.forEach((cat) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "filtro";
    b.textContent = cat;
    b.dataset.grupo = "categoria";
    b.dataset.valor = cat;
    b.setAttribute("aria-pressed", "false");
    el["filtro-categoria"].append(b);
  });
}

function aoClicarFiltro(e) {
  const botao = e.target.closest("button.filtro");
  if (!botao) return;

  const { grupo, valor } = botao.dataset;
  filtros[grupo] = valor;

  el.filtros.querySelectorAll('button.filtro[data-grupo="' + grupo + '"]').forEach((b) => {
    const ativo = b.dataset.valor === valor;
    b.classList.toggle("ativo", ativo);
    b.setAttribute("aria-pressed", String(ativo));
  });

  atualizar();
}

/* ---------- Dados ---------- */

function normalizar(texto) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function filtrar() {
  const termo = normalizar(el.busca.value.trim());
  const soFav = el["so-favoritos"].checked;

  return carros.filter((c) => {
    const alvo = normalizar([c.nome, c.origem.fabricante, ...c.tags].join(" "));
    return (
      (!termo || alvo.includes(termo)) &&
      (!filtros.tipo || c.tipo === filtros.tipo) &&
      (!filtros.categoria || c.categoria === filtros.categoria) &&
      (!soFav || favoritos.includes(c.id))
    );
  });
}

function ordenar(lista) {
  const copia = [...lista];
  switch (el.ordem.value) {
    case "preco-asc": return copia.sort((a, b) => a.preco - b.preco);
    case "preco-desc": return copia.sort((a, b) => b.preco - a.preco);
    case "autonomia-desc": return copia.sort((a, b) => b.autonomia_km - a.autonomia_km);
    default: return copia.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }
}

function atualizar(foco) {
  const lista = ordenar(filtrar());
  renderizar(lista);
  resumir(lista);
  renderizarComparador();

  // Depois de redesenhar, devolve o foco ao botão usado (acessibilidade por teclado).
  if (foco && foco.id) {
    const cartao = el.lista.querySelector('.item[data-id="' + foco.id + '"]');
    const botao = cartao && cartao.querySelector('[data-acao="' + foco.acao + '"]');
    if (botao) botao.focus();
  }
}

/* ---------- Cards ---------- */

function textoAutonomia(c) {
  return c.autonomia_km > 0 ? num.format(c.autonomia_km) + " km" : "Não recarrega na tomada";
}

function renderizar(lista) {
  el.lista.replaceChildren();
  el.vazio.hidden = lista.length > 0;
  el.contador.textContent = lista.length === 1 ? "1 carro encontrado" : lista.length + " carros encontrados";

  const fragmento = document.createDocumentFragment();
  lista.forEach((c) => fragmento.append(criarCartao(c)));
  el.lista.append(fragmento);
}

function criarCartao(c) {
  const no = el["tpl-carro"].content.cloneNode(true);
  const item = no.querySelector(".item");

  // Atributos data-* lidos depois via dataset
  item.dataset.id = String(c.id);
  item.dataset.tipo = c.tipo;
  item.dataset.categoria = c.categoria;
  item.dataset.preco = String(c.preco);
  item.dataset.ativo = String(c.ativo);

  no.querySelector(".nome").textContent = c.nome;
  no.querySelector(".selo").textContent = c.tipo;
  no.querySelector(".categoria").textContent = c.categoria;
  no.querySelector(".preco").textContent = brl.format(c.preco);
  no.querySelector(".autonomia").textContent = textoAutonomia(c);
  no.querySelector(".fabricante").textContent = c.origem.fabricante + " (" + c.origem.pais + ")";
  no.querySelector(".disponivel").textContent = c.ativo ? "À venda no Brasil" : "Fora de linha";
  if (!c.ativo) item.classList.add("indisponivel");
  if (comparando.includes(c.id)) item.classList.add("selecionado");

  const tags = no.querySelector(".tags");
  c.tags.forEach((t) => {
    const li = document.createElement("li");
    li.textContent = t;
    tags.append(li);
  });

  const detalhes = no.querySelector('[data-acao="detalhes"]');
  detalhes.setAttribute("aria-label", "Ver detalhes: " + c.nome);

  const fav = no.querySelector('[data-acao="favoritar"]');
  const ehFav = favoritos.includes(c.id);
  fav.setAttribute("aria-pressed", String(ehFav));
  fav.textContent = ehFav ? "★ Favorito" : "☆ Favoritar";
  fav.setAttribute("aria-label", (ehFav ? "Remover dos favoritos: " : "Adicionar aos favoritos: ") + c.nome);

  const comp = no.querySelector('[data-acao="comparar"]');
  const ehComp = comparando.includes(c.id);
  comp.setAttribute("aria-pressed", String(ehComp));
  comp.textContent = ehComp ? "✓ Comparando" : "Comparar";
  comp.setAttribute("aria-label", (ehComp ? "Tirar da comparação: " : "Adicionar à comparação: ") + c.nome);

  return no;
}

function aoClicarCartao(e) {
  const botao = e.target.closest("button[data-acao]");
  if (!botao) return;
  const id = Number(botao.closest(".item").dataset.id);
  const acao = botao.dataset.acao;

  if (acao === "detalhes") abrirDetalhes(id);
  if (acao === "favoritar") alternarFavorito(id);
  if (acao === "comparar") alternarComparacao(id);
}

/* ---------- Dialog de detalhes ---------- */

function abrirDetalhes(id) {
  const c = carros.find((x) => x.id === id);
  if (!c) return;

  el["dlg-titulo"].textContent = c.nome;

  // src e alt trocados dinamicamente com setAttribute
  atual = c;
  el["dlg-img"].setAttribute("src", c.imagem);
  el["dlg-img"].setAttribute("alt", c.alt);
  el["dlg-legenda"].textContent = "Foto do modelo.";

  const linhas = [
    ["Tipo", c.tipo],
    ["Categoria", c.categoria],
    ["Preço aproximado", brl.format(c.preco)],
    ["Autonomia", textoAutonomia(c)],
    ["Fabricante", c.origem.fabricante + " (" + c.origem.pais + ")"],
    ["Disponibilidade", c.ativo ? "À venda no Brasil" : "Fora de linha"],
    ["Características", c.tags.join(", ")],
  ];
  el["dlg-lista"].replaceChildren();
  linhas.forEach(([rotulo, valor]) => {
    const div = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = rotulo;
    dd.textContent = valor;
    div.append(dt, dd);
    el["dlg-lista"].append(div);
  });

  el.dialogo.showModal();
}

/* ---------- Favoritos ---------- */

function alternarFavorito(id) {
  favoritos = favoritos.includes(id) ? favoritos.filter((f) => f !== id) : [...favoritos, id];
  salvarFavoritos();
  atualizar({ id, acao: "favoritar" });
}

/* ---------- Comparador (funcionalidade extra) ---------- */

function alternarComparacao(id) {
  if (comparando.includes(id)) {
    comparando = comparando.filter((x) => x !== id);
  } else {
    comparando = [...comparando, id].slice(-MAX_COMPARAR); // mantém os últimos 3
  }
  atualizar({ id, acao: "comparar" });
}

function renderizarComparador() {
  const escolhidos = comparando.map((id) => carros.find((c) => c.id === id)).filter(Boolean);
  el.comparador.hidden = escolhidos.length < 2;
  if (escolhidos.length < 2) return;

  const tabela = el["comp-tabela"];
  tabela.replaceChildren();

  const thead = document.createElement("thead");
  const trh = document.createElement("tr");
  const vazio = document.createElement("th");
  vazio.scope = "col";
  vazio.textContent = "Característica";
  trh.append(vazio);
  escolhidos.forEach((c) => {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = c.nome;
    trh.append(th);
  });
  thead.append(trh);

  const linhas = [
    ["Tipo", (c) => c.tipo],
    ["Categoria", (c) => c.categoria],
    ["Preço", (c) => brl.format(c.preco)],
    ["Autonomia", textoAutonomia],
    ["Fabricante", (c) => c.origem.fabricante],
  ];
  const tbody = document.createElement("tbody");
  linhas.forEach(([rotulo, fn]) => {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = rotulo;
    tr.append(th);
    escolhidos.forEach((c) => {
      const td = document.createElement("td");
      td.textContent = fn(c);
      tr.append(td);
    });
    tbody.append(tr);
  });

  tabela.append(thead, tbody);
}

/* ---------- Resumo ---------- */

function resumir(lista) {
  const tracos = "–";
  const campos = {
    total: document.getElementById("r-total"),
    media: document.getElementById("r-media"),
    menor: document.getElementById("r-menor"),
    maior: document.getElementById("r-maior"),
    autonomia: document.getElementById("r-autonomia"),
  };

  campos.total.textContent = String(lista.length);
  if (lista.length === 0) {
    campos.media.textContent = campos.menor.textContent = campos.maior.textContent = campos.autonomia.textContent = tracos;
    return;
  }

  const r = lista.reduce(
    (acc, c) => ({
      soma: acc.soma + c.preco,
      autonomia: acc.autonomia + c.autonomia_km,
      menor: c.preco < acc.menor.preco ? c : acc.menor,
      maior: c.preco > acc.maior.preco ? c : acc.maior,
    }),
    { soma: 0, autonomia: 0, menor: lista[0], maior: lista[0] }
  );

  campos.media.textContent = brl.format(r.soma / lista.length);
  campos.menor.textContent = brl.format(r.menor.preco);
  campos.maior.textContent = brl.format(r.maior.preco);
  campos.autonomia.textContent = num.format(r.autonomia / lista.length) + " km";
}

/* ---------- localStorage ---------- */

function carregarFavoritos() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_FAVORITOS));
    return Array.isArray(salvo) ? salvo : [];
  } catch (e) {
    return [];
  }
}

function salvarFavoritos() {
  try {
    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(favoritos));
  } catch (e) {
    console.warn("Não foi possível salvar os favoritos.", e);
  }
}
