"use strict";

/* Tema claro/escuro: atributo data-tema no <html>, salvo no localStorage.
   Este arquivo roda no <head> (sem defer) para evitar o "flash" de tema errado. */
(function () {
  const CHAVE = "carros-eletricos:tema";
  const raiz = document.documentElement;

  function lerSalvo() {
    try {
      return localStorage.getItem(CHAVE);
    } catch (e) {
      return null;
    }
  }

  function salvar(tema) {
    try {
      localStorage.setItem(CHAVE, tema);
    } catch (e) {
      console.warn("Não foi possível salvar o tema.", e);
    }
  }

  const salvo = lerSalvo();
  const prefereEscuro = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const inicial = salvo === "claro" || salvo === "escuro" ? salvo : prefereEscuro ? "escuro" : "claro";
  raiz.setAttribute("data-tema", inicial);

  document.addEventListener("DOMContentLoaded", function () {
    const botao = document.getElementById("btn-tema");
    if (!botao) return;

    function refletir() {
      const escuro = raiz.getAttribute("data-tema") === "escuro";
      botao.setAttribute("aria-pressed", String(escuro));
    }

    botao.addEventListener("click", function () {
      const novo = raiz.getAttribute("data-tema") === "escuro" ? "claro" : "escuro";
      raiz.setAttribute("data-tema", novo);
      salvar(novo);
      refletir();
    });

    refletir();
  });
})();
