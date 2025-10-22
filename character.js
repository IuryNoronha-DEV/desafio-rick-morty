// ----------------------------
// Função: getIdFromUrl()
// Lê o parâmetro "id" presente na URL — ex: character.html?id=10
// ----------------------------
function getIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id'); // retorna só o valor (ex: "10")
}

// ----------------------------
// Função principal: loadCharacter()
// É chamada automaticamente quando a página abre
// Busca os dados do personagem e preenche a tela
// ----------------------------
async function loadCharacter() {
  const id = getIdFromUrl(); // pega o id da URL

  // Se não tiver ID → mostra mensagem de erro
  if (!id) {
    document.body.innerHTML = '<h2>ID não encontrado na URL.</h2>';
    return; // para a execução
  }

  try {
    // ----------------------------
    // 1️⃣ Busca os dados do personagem na API usando o ID capturado
    // Exemplo de endpoint: https://rickandmortyapi.com/api/character/10
    // ----------------------------
    const res = await fetch(`https://rickandmortyapi.com/api/character/${id}`);
    const char = await res.json(); // converte a resposta em objeto JS

    // ----------------------------
    // 2️⃣ Preenche nome e foto no topo da tela
    // ----------------------------
    document.getElementById('char-name').textContent = char.name; // mostra o nome no <h1>
    const imgEl = document.getElementById('char-img');
    imgEl.src = char.image; // coloca o link da imagem
    imgEl.alt = char.name;  // texto alternativo para acessibilidade

    // ----------------------------
    // 3️⃣ Monta a coluna da ESQUERDA (informações principais)
    // ----------------------------
    const infoDiv = document.getElementById('char-info');

    // O código HTML dentro de infoDiv é criado dinamicamente aqui:
    infoDiv.innerHTML = `
      <h2>Informações</h2>
      <p><strong>Status:</strong> ${char.status}</p>
      <p><strong>Espécie:</strong> ${char.species}</p>
      <p><strong>Tipo:</strong> ${char.type || '—'}</p>
      <p><strong>Gênero:</strong> ${char.gender}</p>
      <p><strong>Origem:</strong> ${char.origin?.name}</p>
      <p><strong>Localização atual:</strong> ${char.location?.name}</p>
    `;
    // char.origin e char.location são objetos dentro do retorno da API
    // O "?." (optional chaining) garante que, se não existir, não cause erro

    // ----------------------------
    // 4️⃣ Monta a coluna da DIREITA (episódios)
    // ----------------------------
    const episodeDiv = document.getElementById('episodes');
    episodeDiv.innerHTML = `<h2>Episódios</h2><p>Carregando...</p>`; // texto temporário

    // A lista "char.episode" contém várias URLs
    // Exemplo: "https://rickandmortyapi.com/api/episode/1"
    // Vamos buscar todas em paralelo com Promise.all()
    const episodiesPromises = char.episode.map(url =>
      fetch(url).then(r => r.json())
    );
    
    // Promise.all() aguarda TODAS as requisições terminarem e retorna um array com todos os episódios
    const episodes = await Promise.all(episodiesPromises);

    // ----------------------------
    // 5️⃣ Monta o HTML com os episódios carregados
    // ----------------------------
    // Cada item ep é um episódio, com campos "name" e "episode" (ex: S01E05)
    // join('') cola tudo em uma única string de HTML
    episodeDiv.innerHTML = `
      <h2>Episódios</h2>
      <ul>
        ${episodes.map(ep => `<li>${ep.episode} - ${ep.name}</li>`).join('')}
      </ul>
    `;
  } catch (e) {
    // ----------------------------
    // ⚠️ Tratamento de erro
    // Se qualquer parte falhar (fetch, render, etc.) mostra mensagem genérica
    // ----------------------------
    console.error(e);
    document.body.innerHTML = '<h2>Erro ao carregar personagem.</h2>';
  }
}

// ----------------------------
// Chama loadCharacter() assim que a página carrega
// ----------------------------
loadCharacter();