"use strict";

/* Formulário de contato: validação por atributos HTML (required, pattern,
   minlength, min/max), com aria-invalid e mensagens na tela. */
document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("form-contato");
  if (!form) return;

  const resumo = document.getElementById("resumo-form");
  const sucesso = document.getElementById("sucesso-form");
  const contagem = document.getElementById("contagem");
  const campos = Array.from(form.querySelectorAll("input, select, textarea"));

  function nomeDoCampo(campo) {
    return campo.dataset.rotulo || campo.name;
  }

  function mensagemDe(campo) {
    const v = campo.validity;
    const rotulo = nomeDoCampo(campo);
    if (v.valid) return "";
    if (v.valueMissing) {
      return campo.type === "checkbox" ? "Marque esta opção para continuar." : "Preencha o campo " + rotulo + ".";
    }
    if (v.typeMismatch) return "Informe um " + rotulo + " válido.";
    if (v.patternMismatch) return campo.dataset.msgPadrao || "Formato inválido para " + rotulo + ".";
    if (v.tooShort) return rotulo + " precisa ter pelo menos " + campo.minLength + " caracteres (agora: " + campo.value.length + ").";
    if (v.rangeUnderflow) return rotulo + " deve ser no mínimo " + campo.min + ".";
    if (v.rangeOverflow) return rotulo + " deve ser no máximo " + campo.max + ".";
    if (v.stepMismatch) return "Use um valor múltiplo de " + campo.step + " em " + rotulo + ".";
    return "Valor inválido em " + rotulo + ".";
  }

  function areaDeErro(campo) {
    const id = campo.dataset.erro;
    return id ? document.getElementById(id) : null;
  }

  /* Radios compartilham o mesmo name: validamos o grupo inteiro. */
  function grupoDe(campo) {
    return campo.type === "radio" ? Array.from(form.querySelectorAll('input[name="' + campo.name + '"]')) : [campo];
  }

  function validar(campo) {
    const msg = mensagemDe(campo);
    const area = areaDeErro(campo);
    grupoDe(campo).forEach(function (c) {
      if (msg) c.setAttribute("aria-invalid", "true");
      else c.removeAttribute("aria-invalid");
    });
    if (area) area.textContent = msg;
    return msg === "";
  }

  campos.forEach(function (campo) {
    campo.addEventListener("blur", function () {
      if (campo.value !== "" || campo.hasAttribute("aria-invalid")) validar(campo);
    });
    campo.addEventListener("input", function () {
      if (campo.hasAttribute("aria-invalid")) validar(campo);
    });
    campo.addEventListener("change", function () {
      if (campo.hasAttribute("aria-invalid")) validar(campo);
    });
  });

  const mensagem = document.getElementById("mensagem");
  if (mensagem && contagem) {
    const atualizar = function () {
      contagem.textContent = mensagem.value.length + " de " + mensagem.maxLength + " caracteres";
    };
    mensagem.addEventListener("input", atualizar);
    atualizar();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    sucesso.hidden = true;

    const vistos = new Set();
    const invalidos = campos.filter(function (c) {
      const chave = c.type === "radio" ? "radio:" + c.name : c;
      if (vistos.has(chave)) return false; // radios do mesmo grupo contam uma vez
      vistos.add(chave);
      return !validar(c);
    });

    if (invalidos.length > 0) {
      resumo.hidden = false;
      resumo.textContent =
        invalidos.length === 1
          ? "Há 1 campo para corrigir. Veja a mensagem destacada."
          : "Há " + invalidos.length + " campos para corrigir. Veja as mensagens destacadas.";
      invalidos[0].focus();
      return;
    }

    form.reset(); // o evento reset limpa os avisos, então mostramos o sucesso depois
    resumo.hidden = true;
    sucesso.hidden = false;
    if (contagem) contagem.textContent = "0 de " + mensagem.maxLength + " caracteres";
    sucesso.focus();
  });

  form.addEventListener("reset", function () {
    resumo.hidden = true;
    sucesso.hidden = true;
    campos.forEach(function (c) {
      c.removeAttribute("aria-invalid");
      const area = areaDeErro(c);
      if (area) area.textContent = "";
    });
  });
});
