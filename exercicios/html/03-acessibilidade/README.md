# Conserte os 7 problemas de acessibilidade

**Módulo 3 · HTML, CSS e acessibilidade · tópico: Acessibilidade**

A página desta pasta parece normal para quem enxerga e usa mouse. Para quem usa leitor de tela ou navega só com o teclado, ela tem **7 problemas**, todos muito comuns em sites de verdade. Cada um tem uma correção pequena, quase sempre em HTML puro.

## Os problemas

1. **O gráfico** não tem texto alternativo. Quem não vê a imagem perde a informação dela. Ele mostra as horas de estudo de cada dia: segunda 2, terça 1, quarta 0, quinta 3 e sexta 3. O parágrafo ao lado só dá o total, então o detalhe por dia existe apenas na imagem.
2. **O divisor** é só enfeite, mas também está sem `alt`: o leitor de tela vai ler o nome do arquivo.
3. **O link da engrenagem** não tem nome: o leitor de tela diz só "link".
4. **"Clique aqui"** não diz para onde o link leva (quem navega pela lista de links ouve "clique aqui" fora de contexto).
5. **O botão Buscar** é uma `div` com `onclick`: não recebe foco com Tab e não funciona com Enter.
6. **O campo de busca** só tem `placeholder`, que some ao digitar e não é um rótulo.
7. **O CSS esconde o foco** (`outline: none`): quem navega com Tab não sabe onde está.

## O que fazer

Corrija os 7 no `solucao.html` desta pasta. Para conferir de verdade, abra o arquivo no navegador (dois cliques) e navegue **só com o Tab**: dá para chegar em tudo e ver onde o foco está? No botão Buscar, Enter tem que mostrar o aviso da busca.

### Lighthouse

O Lighthouse não audita arquivos abertos com dois cliques (endereço `file://`): ele só aceita páginas servidas por HTTP. Na raiz do projeto, suba um servidor só para esta pasta:

```powershell
npx.cmd --yes http-server exercicios/html/03-acessibilidade -p 8081 -c-1
```

Abra `http://localhost:8081/solucao.html` no Chrome e rode **DevTools → Lighthouse → Accessibility**. O `-c-1` desliga o cache, para cada recarga mostrar a versão que você salvou; Ctrl+C para o servidor. As imagens não existem no disco, então aparecem quebradas: o que importa aqui é o HTML delas.

Rode o Lighthouse **antes** de corrigir. Na página original, ele acusa só 3 dos 7 problemas: as imagens sem `alt` (o gráfico e o divisor) e o link da engrenagem sem nome. Os outros 4 passam: o "clique aqui", a `div` que faz papel de botão, o foco escondido e o `placeholder` no lugar do rótulo (o Lighthouse aceita o `placeholder` como nome do campo, mas ele some quando você digita). Ferramenta automática encontra uma parte dos problemas; o resto se encontra usando a página com o teclado e lendo o HTML.

## Rodar

```bash
npm run exercicio html/03
```

## Dicas
- `alt` informativo diz **o que a imagem comunica**, não o que ela é. "Gráfico" sozinho não ajuda; o que o gráfico mostra, sim.
- Imagem decorativa leva `alt=""` (vazio, mas presente). Sem o atributo, o leitor de tela improvisa.
- Num link que só tem imagem, o `alt` da imagem vira o nome do link.
- O texto de um link deve fazer sentido sozinho, fora da frase.
- Para o foco: apagar a regra resolve; se o contorno padrão te incomoda, troque por um estilo seu em `:focus-visible`.
- `aria-label` também daria nome a algumas coisas, mas a regra é: ARIA só quando o HTML não basta. Aqui ele basta.

## Pronto quando
Os testes passam, você consegue usar a página inteira sem mouse e o Lighthouse dá 100 em Accessibility. Se ele ainda apontar algo, leia: os testes não cobrem tudo o que ele mede (contraste, por exemplo).
