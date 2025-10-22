// URL base da API
const API = 'https://rickandmortyapi.com/api';

// Seleção dos elementos do HTML
const inputName = document.getElementById('name'); // campo de busca
const container = document.querySelector('.chars-container'); // onde os cards aparecem
const btnMore = document.getElementById('load-more'); // botão "Carregar mais"

// Variáveis de controle do estado atual
let currentName = ''; // nome usado no filtro de pesquisa
let currentPage = 1; // página atual dos resultados da API
let hasNextPage = true; // se existe próxima página (controla o botão "Carregar mais")

// ---------------------------
// FUNÇÃO: buildUrl()
// Monta a URL que será usada no fetch, de acordo com o nome digitado e a página atual
// ---------------------------
function buildUrl(name = '', page = 1) {
  const url = new URL(`${API}/character`); // cria uma URL base
  if (name) url.searchParams.set('name', name.trim()); // adiciona ?name= se o usuário digitou algo
  url.searchParams.set('page', page); // adiciona &page= sempre
  return url.toString(); // retorna a URL completa em formato de texto
}

// ---------------------------
// FUNÇÃO: fetchCharacters()
// Busca os personagens da API usando fetch()
// Retorna um objeto com { info, results }
// ---------------------------
async function fetchCharacters(name = '', page = 1) {
  const url = buildUrl(name, page); // constroi a URL com base nos parâmetros
  const res = await fetch(url); // faz a requisição HTTP

  // se a API retornar erro
  if (!res.ok) {
    if (res.status === 404) {
      // API retorna 404 quando não há resultados
      return { info: null, results: [] };
    }
    const text = await res.text();
    throw new Error(`Erro ${res.status}: ${text}`);
  }

  return res.json(); // converte a resposta em JSON e retorna
}

// ---------------------------
// FUNÇÃO: renderCharacters()
// Cria os elementos HTML (cards) para mostrar os personagens na tela
// ---------------------------
function renderCharacters(list, { append = false } = {}) {
  // se não for para acrescentar, limpa o container antes
  if (!append) container.innerHTML = '';

  // caso a lista venha vazia, mostra mensagem
  if (!list.length && !append) {
    container.innerHTML = '<p style="color:#888">Nenhum resultado.</p>';
    return;
  }

  // percorre a lista de personagens recebida e cria os cards
  list.forEach(personagem => {
    const charDiv = document.createElement('div'); // div para cada personagem
    charDiv.classList.add('char'); // adiciona classe CSS

    // evento de clique → redireciona para página de detalhes
    charDiv.addEventListener('click', () => {
      window.location.href = `character.html?id=${personagem.id}`;
    });

    // cria a imagem do personagem
    const img = document.createElement('img');
    img.src = personagem.image || ''; // usa imagem da API
    img.alt = personagem.name || ''; // texto alternativo

    // div interna para informações
    const infoDiv = document.createElement('div');
    infoDiv.classList.add('char-info');

    // nome do personagem
    const nameEl = document.createElement('h3');
    nameEl.textContent = personagem.name || '';

    // espécie (Human, Alien, etc.)
    const speciesEl = document.createElement('span');
    speciesEl.textContent = personagem.species || '';

    // monta a estrutura dentro do card
    infoDiv.appendChild(nameEl);
    infoDiv.appendChild(speciesEl);
    charDiv.appendChild(img);
    charDiv.appendChild(infoDiv);

    // adiciona o card completo no container principal
    container.appendChild(charDiv);
  });
}

// ---------------------------
// FUNÇÃO: load()
// Carrega uma página específica de personagens (usada no início e no botão "Carregar mais")
// ---------------------------
async function load(page = 1, { append = false } = {}) {
  try {
    const data = await fetchCharacters(currentName, page); // busca os personagens
    renderCharacters(data.results || [], { append }); // renderiza os cards

    // atualiza controle de página e botão "Carregar mais"
    currentPage = page;
    hasNextPage = Boolean(data.info?.next); // true se tiver próxima página
    btnMore.style.display = hasNextPage ? 'inline-block' : 'none';
  } catch (e) {
    console.error(e);
    renderCharacters([]);
    btnMore.style.display = 'none';
  }
}

// ---------------------------
// EVENTO: inputName.addEventListener('input')
// Filtro por nome utilizando "debounce"
// Espera 350ms após o usuário parar de digitar para evitar muitas requisições
// ---------------------------
let filtro;
inputName.addEventListener('input', () => {
  clearTimeout(filtro); // limpa o timer anterior
  filtro = setTimeout(() => {
    currentName = inputName.value; // atualiza o nome de busca
    load(1, { append: false }); // recarrega a página 1 com o filtro
  }, 350);
});

// ---------------------------
// EVENTO: btnMore.addEventListener('click')
// Quando o botão "Carregar mais" é clicado, carrega a próxima página
// ---------------------------
btnMore.addEventListener('click', () => {
  if (!hasNextPage) return; // se não tiver próxima, não faz nada
  load(currentPage + 1, { append: true }); // adiciona mais cards
});

// ---------------------------
// Inicialização
// Executa load(1) para carregar a primeira página quando a página é aberta
// ---------------------------
load(1);