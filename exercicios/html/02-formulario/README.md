# Formulário acessível com validação nativa

**Módulo 3 · HTML, CSS e acessibilidade · tópico: Formulários**

O HTML já sabe muita coisa sobre formulários: ligar cada campo ao seu nome, abrir o teclado certo no celular, recusar um e-mail inválido e enviar com Enter. Tudo isso sem uma linha de JavaScript, **se** você usar as tags e os atributos certos. O formulário desta pasta não usa nenhum.

## O que fazer

Corrija o `solucao.html` desta pasta:

1. **Todo campo tem um `<label>` ligado a ele.** Texto solto do lado não conta, e `placeholder` também não (ele some quando você digita).
2. **Nome**: obrigatório.
3. **E-mail**: com o tipo de campo de e-mail, e obrigatório.
4. **Telefone**: com o tipo de campo de telefone.
5. **CEP**: campo de texto, obrigatório, com um `pattern` que aceite `20000-000` e `20000000` (5 dígitos, hífen opcional, 3 dígitos) e mais nada.
6. **Nível**: os três radios dentro de um `<fieldset>` com uma `<legend>` que diga "Nível". Escolher um nível é obrigatório.
7. **Termos**: aceitar é obrigatório.
8. **Enviar**: um `<button>` de envio de verdade, sem `onclick`.
9. **Preenchimento automático**: nome, e-mail, telefone e CEP com o `autocomplete` que diz ao navegador o que cada campo é. Use os valores da [lista da MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete#token_list_tokens). Isso é critério de acessibilidade (WCAG 1.3.5, nível AA), não só comodidade.

Abra o arquivo no navegador e tente enviar com campos vazios ou um CEP errado: o próprio navegador vai reclamar. Quando tudo estiver válido, o envio vai cair numa página de erro do navegador, porque não existe servidor nenhum recebendo `/cadastro` aqui, e tudo bem.

## Rodar

```bash
npm run exercicio html/02
```

## Dicas
- Duas formas de ligar um `<label>`: `for` apontando para o `id` do campo, ou o `<label>` envolvendo o campo.
- Clique no texto do rótulo no navegador: se o campo ganhar foco, a ligação está certa.
- No `pattern`, `\d` é um dígito e `{5}` repete 5 vezes. O navegador já exige o valor inteiro, do começo ao fim.
- O navegador compila o `pattern` com a flag `v` do JavaScript. Nela, dentro de colchetes, o hífen sozinho precisa de escape: `[-]` é inválido, `[\-]` não. E um `pattern` inválido **não dá erro na tela**: o navegador simplesmente o ignora (e só avisa no Console do DevTools). O teste daqui acusa esse caso.
- O `pattern` só vale nos tipos de texto (`text`, `search`, `tel`, `email`, `url`, `password`). Num `type="number"` ele é ignorado, e o número ainda perderia o zero da frente (há CEPs como `01310-100`). Se quiser o teclado numérico no celular, use `inputmode="numeric"` no campo de texto.
- `type="tel"` não valida o formato do telefone (os formatos variam demais pelo mundo). Ele serve para abrir o teclado de telefone no celular e para o preenchimento automático.
- Em um grupo de radios, basta `required` em um deles para o grupo inteiro ser obrigatório.
- O `type` padrão de um `<button>` dentro de um formulário já é `submit`, mas escreva assim mesmo: deixa a intenção clara.

## Pronto quando
Os testes passam, você navega pelo formulário inteiro só com o Tab, e o navegador barra o envio com o CEP `2000-000`, mas aceita `01310-100`.
