"use strict";

/* Menu responsivo: botão com aria-expanded e atributo hidden (sem bibliotecas). */
document.addEventListener("DOMContentLoaded", function () {
  const botao = document.getElementById("btn-menu");
  const menu = document.getElementById("menu-principal");
  if (!botao || !menu) return;

  const telaPequena = window.matchMedia("(max-width: 52rem)");

  function abrir() {
    menu.hidden = false;
    botao.setAttribute("aria-expanded", "true");
  }

  function fechar() {
    menu.hidden = true;
    botao.setAttribute("aria-expanded", "false");
  }

  function ajustar() {
    if (telaPequena.matches) {
      fechar();
    } else {
      menu.hidden = false;
      botao.setAttribute("aria-expanded", "false");
    }
  }

  botao.addEventListener("click", function () {
    if (botao.getAttribute("aria-expanded") === "true") fechar();
    else abrir();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && telaPequena.matches && botao.getAttribute("aria-expanded") === "true") {
      fechar();
      botao.focus();
    }
  });

  telaPequena.addEventListener("change", ajustar);
  ajustar();
});
