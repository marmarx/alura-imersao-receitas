let cardContainer = document.querySelector(".card-container");
let campoBusca = document.querySelector("header input");
let dados = []

const carregarDados = async () => {
    if(dados.length) return dados
    console.log('Carregando dados...')

    const data = await fetch('data.json')
        .then(response => response.json())
        .then(results => {
            console.log('Dados carregados com sucesso!');
            renderizarCards(results)
            return results
        })
        .catch(error => {
            console.log('Falha ao buscar dados:\n', error)
            return []
        })
    return data
}

const iniciar = async () => dados = await carregarDados();
iniciar();

const iniciarBusca = async () => {
    if (!Array.isArray(dados) || dados.length === 0)
        dados = await carregarDados();
    
    const dadosFiltrados = filtrarTermos()
    renderizarCards (dadosFiltrados)
}

const filtrarTermos = () => {
    if(!campoBusca.value) return dados

    const termos = campoBusca.value
        .toLowerCase()
        .split(/[;,]/)          // divide os termos por vírgula ou ponto e vírgula
        .map(t => t.trim())     // remove espaços desnecessários
        .filter(Boolean);       // remove itens vazios

    const dadosFiltrados = dados.filter(dado => 
        termos.every(t =>       // mantém as receitas que contém todos os ingredientes, para qualquer igrediente: termos.some(t =>
            dado.nome.toLowerCase().includes(t) ||
            dado.descricao.toLowerCase().includes(t) ||
            dado.ingredientes.some(i => i.toLowerCase().includes(t))
        )
    );

    return dadosFiltrados;
};


const toSentenceCase = str => str.charAt(0).toUpperCase() + str.toLowerCase().slice(1)

function getSiteTitle(link) {
    const url = new URL(link);

    let host = url.hostname                 // remove subdomains
        .replace(/^www\./, '')
        .replace(/^m\./, '')
        .replace(/^mobile\./, '')
        .replace(/^blog\./, '')
        .replace(/-/g, ' ')                 // substitui híphens por espaços
        .replace(/\b\w/g, c => c.toUpperCase());

    const firstDot = host.indexOf('.')
    if (firstDot) return host.slice(0, firstDot);    // remove TLD (.com, .net, .org, etc.)
    return host
}

function renderizarCards(dados) {
    cardContainer.innerHTML = ""; // limpa os cards existentes antes de renderizar novos

    dados.forEach(dado => {
        const urlName = getSiteTitle(dado.link)

        const a = document.createElement("a");
        a.setAttribute('href', dado.link);
        a.setAttribute('target', '_blank');

        a.innerHTML = ` 
        <article class="card">
            <h2>${dado.nome}</h2>
            <p>${dado.descricao}</p>
            <p>${dado.ingredientes.join(' • ')}</p>
            <a href="${dado.link}" target="_blank">Veja a receita em ${urlName}</a>
        </article>
        `
        cardContainer.appendChild(a);
    })
}