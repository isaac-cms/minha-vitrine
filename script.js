let curtidas = 0;

const botao = document.querySelector('#curtir');
const contador = document.querySelector('#contador');

function curtir() {
  curtidas = curtidas + 1;
  contador.textContent = curtidas + ' curtidas';

  if (curtidas >= 3) {
    contador.textContent = curtidas + ' curtidas. Tô famoso!';
  }
}

botao.addEventListener('click', curtir);

const botaoZerar = document.querySelector('#zerar');

function zerar() {
  curtidas = 0;
  contador.textContent = curtidas + ' curtidas';
}

botaoZerar.addEventListener('click', zerar);

const botaoDescurtir = document.querySelector('#descurtir');

function descurtir() {
  if (curtidas > 0) {
    curtidas = curtidas - 1;
  }
  contador.textContent = curtidas + ' curtidas';
}

botaoDescurtir.addEventListener('click', descurtir);

const botaoCarregar = document.querySelector('#carregar');
const produtos = document.querySelector('#produtos');

const categorias = [
  { valor: 'todos', texto: 'Todos' },
  { valor: 'electronics', texto: 'Eletrônicos' },
  { valor: 'jewelery', texto: 'Joias' },
  { valor: "men's clothing", texto: 'Roupas masculinas' },
  { valor: "women's clothing", texto: 'Roupas femininas' }
];

// Categorias da DummyJSON que formam cada filtro da vitrine.
const gruposDummyJson = [
  { categoria: 'electronics', origens: ['smartphones', 'laptops'] },
  { categoria: 'jewelery', origens: ['womens-jewellery'] },
  { categoria: "men's clothing", origens: ['mens-shirts', 'mens-shoes'] },
  { categoria: "women's clothing", origens: ['womens-dresses', 'tops'] }
];

let todosProdutos = [];
const filtros = document.createElement('div');
filtros.className = 'filtros';

function nomeDaCategoria(valor) {
  const encontrada = categorias.find(function (cat) {
    return cat.valor === valor;
  });
  return encontrada ? encontrada.texto : valor;
}

function criarCartao(item) {
  const cartao = document.createElement('article');
  cartao.className = 'cartao';

  const foto = document.createElement('div');
  foto.className = 'foto';
  const img = document.createElement('img');
  img.src = item.image;
  img.alt = item.title;
  foto.appendChild(img);

  const info = document.createElement('div');
  info.className = 'info';

  const categoria = document.createElement('span');
  categoria.className = 'categoria';
  categoria.textContent = nomeDaCategoria(item.category);

  const titulo = document.createElement('h3');
  titulo.textContent = item.title;

  const preco = document.createElement('p');
  preco.className = 'preco';
  preco.textContent = 'R$ ' + item.price.toFixed(2).replace('.', ',');

  info.append(categoria, titulo, preco);
  cartao.append(foto, info);
  return cartao;
}

function mostrarProdutos(lista) {
  produtos.textContent = '';
  lista.forEach(function (item) {
    produtos.appendChild(criarCartao(item));
  });
}

function filtrar(valor) {
  if (valor === 'todos') {
    mostrarProdutos(todosProdutos);
  } else {
    mostrarProdutos(
      todosProdutos.filter(function (item) {
        return item.category === valor;
      })
    );
  }
  filtros.querySelectorAll('button').forEach(function (b) {
    b.classList.toggle('ativo', b.dataset.categoria === valor);
  });
}

function criarFiltros() {
  filtros.textContent = '';
  categorias.forEach(function (cat) {
    const b = document.createElement('button');
    b.className = 'filtro';
    b.textContent = cat.texto;
    b.dataset.categoria = cat.valor;
    b.addEventListener('click', function () {
      filtrar(cat.valor);
    });
    filtros.appendChild(b);
  });
  produtos.before(filtros);
}

function buscarJson(url) {
  return fetch(url).then(function (resposta) {
    if (!resposta.ok) {
      throw new Error('Erro HTTP ' + resposta.status);
    }
    return resposta.json();
  });
}

// API principal. Cada resposta é convertida para o formato que a vitrine usa.
function buscarNaDummyJson() {
  const pedidos = gruposDummyJson.flatMap(function (grupo) {
    return grupo.origens.map(function (origem) {
      return buscarJson('https://dummyjson.com/products/category/' + origem + '?limit=4')
        .then(function (dados) {
          return dados.products.map(function (item) {
            return {
              title: item.title,
              price: item.price,
              image: item.thumbnail,
              category: grupo.categoria
            };
          });
        });
    });
  });

  return Promise.all(pedidos).then(function (listas) {
    return listas.flat();
  });
}

// API reserva, usada só se a principal falhar.
function buscarNaFakeStore() {
  return buscarJson('https://fakestoreapi.com/products');
}

function buscarProduto() {
  filtros.remove();
  produtos.innerHTML =
    '<div class="mensagem carregando"><div class="spinner"></div><p>Carregando produtos...</p></div>';
  botaoCarregar.disabled = true;
  buscarNaDummyJson()
    .catch(buscarNaFakeStore)
    .then(function (lista) {
      todosProdutos = lista;
      criarFiltros();
      filtrar('todos');
    })
    .catch(function () {
      filtros.remove();
      produtos.innerHTML =
        '<p class="mensagem erro">Não consegui carregar os produtos. Tente de novo.</p>';
    })
    .finally(function () {
      botaoCarregar.disabled = false;
    });
}

botaoCarregar.addEventListener('click', buscarProduto);
