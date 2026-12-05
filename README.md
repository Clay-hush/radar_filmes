# Radar

Radar é um catálogo de séries para descobrir sua próxima história favorita. Pesquise títulos, explore informações de cada série e guarde o que quer assistir em uma lista pessoal.

> Projeto acadêmico de portfólio desenvolvido com React, Vite, Tailwind CSS e React Router.

## Acesso

- **Aplicação publicada:** [https://radar-filmes.vercel.app](https://radar-filmes.vercel.app)
- 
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
- Lucide React
- 
## API e créditos

O projeto consulta a [API pública da TVmaze](https://www.tvmaze.com/api), que fornece busca e informações de séries sem chave de API. As sinopses são traduzidas sob demanda pela [API MyMemory](https://mymemory.translated.net/doc/spec.php), sem chave; o serviço limita o uso anônimo a 5.000 caracteres por dia. Se a cota diária for atingida ou o serviço estiver indisponível, o Radar exibe a sinopse original e oferece uma nova tentativa. Os dados e imagens pertencem aos respectivos titulares e são servidos pela TVmaze.

## Reflexão

Um projeto documentado e publicado transforma o código em algo que outras pessoas conseguem conhecer e experimentar. Ele mostra decisões, cuidado com detalhes e capacidade de levar uma ideia até um produto acessível. Para quem está construindo um portfólio, isso também ajuda a apresentar competências além de uma lista de tecnologias.

O README costuma ser a primeira leitura de um recrutador porque explica rapidamente o propósito do projeto, como executá-lo e onde testá-lo. Uma documentação clara reduz o esforço para avaliar o trabalho e dá contexto às escolhas feitas durante o desenvolvimento.
- Substituir os links de exemplo pelo repositório e pelo deploy publicados.
- Testar a navegação e a busca na URL de produção.
