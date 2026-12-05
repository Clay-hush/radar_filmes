# Radar

Radar é um catálogo de séries para descobrir sua próxima história favorita. Pesquise títulos, explore informações de cada série e guarde o que quer assistir em uma lista pessoal.

> Projeto acadêmico de portfólio desenvolvido com React, Vite, Tailwind CSS e React Router.

## Acesso

- **Aplicação publicada:** [https://radar-filmes.vercel.app](https://radar-filmes.vercel.app)
- **Repositório:** [Clay-hush/radar_filmes](https://github.com/Clay-hush/radar_filmes)

## Capturas de tela

Adicione capturas reais da aplicação às pastas abaixo antes de publicar o repositório:

| Desktop | Mobile |
| --- | --- |
| `docs/screenshots/radar-desktop.png` | `docs/screenshots/radar-mobile.png` |

Para exibir as imagens no GitHub, salve os arquivos nesses caminhos e substitua a tabela por:

```md
![Radar em desktop](docs/screenshots/radar-desktop.png)
![Radar em dispositivo móvel](docs/screenshots/radar-mobile.png)
```

## Funcionalidades

- Busca de séries com dados da API pública TVmaze.
- Catálogo inicial para explorar sem precisar pesquisar primeiro.
- Página individual com sinopse, gêneros, avaliação, status, duração e emissora.
- Tradução automática das sinopses para português brasileiro ao abrir os detalhes; se a tradução falhar, o texto original continua disponível.
- Lista de favoritos persistida no navegador com `localStorage`.
- Estados de carregamento, falha de conexão, busca sem resultados e imagem indisponível.
- Layout adaptável a telas de celular, tablet e desktop.
- Navegação por rotas com React Router e redirecionamento SPA para Vercel.

## Tecnologias

- React e Vite
- Tailwind CSS
- React Router
- TVmaze API
- Lucide React

## Rodar localmente

Pré-requisitos: Node.js e npm instalados.

```bash
git clone https://github.com/Clay-hush/radar_filmes.git
cd radar_filmes
npm install
npm run dev
```

Abra o endereço que o Vite mostrar no terminal (normalmente `http://localhost:5173`). Não é necessário configurar chave de API. Para gerar e conferir a versão de produção:

```bash
npm run build
npm run preview
```

## API e créditos

O projeto consulta a [API pública da TVmaze](https://www.tvmaze.com/api), que fornece busca e informações de séries sem chave de API. As sinopses são traduzidas sob demanda pela [API MyMemory](https://mymemory.translated.net/doc/spec.php), sem chave; o serviço limita o uso anônimo a 5.000 caracteres por dia. Se a cota diária for atingida ou o serviço estiver indisponível, o Radar exibe a sinopse original e oferece uma nova tentativa. Os dados e imagens pertencem aos respectivos titulares e são servidos pela TVmaze.

## Publicar na Vercel

1. Envie este projeto para um repositório no GitHub.
2. Na Vercel, importe esse repositório.
3. Use `npm run build` como comando de build e `dist` como diretório de saída. A Vercel detecta Vite automaticamente.
4. Publique e abra tanto a página inicial quanto uma rota direta como `/favoritos` e `/serie/1`. O `vercel.json` deste projeto encaminha as rotas do aplicativo para `index.html`.
5. Acrescente as capturas de tela reais. O primeiro deploy foi enviado diretamente à Vercel; para que novos envios ao GitHub gerem deploys automáticos, conecte a integração do GitHub à Vercel e associe este repositório ao projeto.

## Reflexão

Um projeto documentado e publicado transforma o código em algo que outras pessoas conseguem conhecer e experimentar. Ele mostra decisões, cuidado com detalhes e capacidade de levar uma ideia até um produto acessível. Para quem está construindo um portfólio, isso também ajuda a apresentar competências além de uma lista de tecnologias.

O README costuma ser a primeira leitura de um recrutador porque explica rapidamente o propósito do projeto, como executá-lo e onde testá-lo. Uma documentação clara reduz o esforço para avaliar o trabalho e dá contexto às escolhas feitas durante o desenvolvimento.

## Próximos passos

- Adicionar capturas de tela reais para desktop e celular.
- Substituir os links de exemplo pelo repositório e pelo deploy publicados.
- Testar a navegação e a busca na URL de produção.
