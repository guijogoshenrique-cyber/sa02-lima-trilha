const $ = selector => document.querySelector(selector);
const sessionKey = 'trilha-sa02-session';
function readSession() { try { return JSON.parse(sessionStorage.getItem(sessionKey)); } catch { return null; } }
function saveSession(value) { try { sessionStorage.setItem(sessionKey, JSON.stringify(value)); return true; } catch { return false; } }
const page = document.body.dataset.page;
let session = readSession();
if (page !== 'login' && !session) location.replace('index.html');
function refreshProfile() {
  document.querySelectorAll('[data-user-name]').forEach(node => node.textContent = session.name);
  document.querySelectorAll('[data-initials]').forEach(node => node.textContent = session.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase());
}
if (session && page !== 'login') refreshProfile();
document.querySelectorAll('[data-logout]').forEach(button => button.addEventListener('click', () => {
  sessionStorage.removeItem(sessionKey);
  location.replace('index.html');
}));
if (page === 'login') {
  $('#toggle-password').addEventListener('click', () => {
    const visible = $('#password').type === 'password';
    $('#password').type = visible ? 'text' : 'password';
    $('#toggle-password').textContent = visible ? 'Ocultar' : 'Mostrar';
    $('#toggle-password').setAttribute('aria-pressed', String(visible));
  });
  $('#login-form').addEventListener('submit', event => {
    event.preventDefault();
    if ($('#email').value.trim().toLowerCase() !== 'aluno@trilha.exemplo' || $('#password').value !== 'trilha123') {
      $('#login-error').textContent = 'Dados incorretos. Use as credenciais de demonstração indicadas abaixo.';
      return;
    }
    if (!saveSession({name: 'Guilherme Henrique', interest: 'HTML', bio: 'Aprender a construir interfaces acessíveis.'})) {
      $('#login-error').textContent = 'Permita o armazenamento de sessão no navegador para testar o ambiente.';
      return;
    }
    location.assign('consulta.html');
  });
}
const materials = [
  {id:1, category:'HTML', title:'Estrutura que faz sentido', description:'Entenda o papel de header, nav, main e footer em uma página.', time:'4 min', body:['O HTML organiza o significado do conteúdo. O elemento main identifica o conteúdo principal; nav reúne links de navegação.','Use header para introduzir uma página ou seção e footer para informações complementares. Uma sequência coerente de títulos facilita a leitura.','Experimente: identifique nesta biblioteca os elementos de navegação e conteúdo principal.']},
  {id:2, category:'HTML', title:'Formulários com boas perguntas', description:'Labels, tipos de campo e validação para orientar o preenchimento.', time:'5 min', body:['Cada campo deve ter um rótulo associado com label e for. O id do campo deve corresponder ao for do rótulo.','Tipos como email e search ajudam o navegador a oferecer uma interação adequada. required e minlength fazem validações básicas.','Validação no navegador não é segurança de servidor. O login deste projeto apenas simula um fluxo de interface.']},
  {id:3, category:'CSS', title:'Layouts que se adaptam', description:'Organize colunas com Grid e reorganize o conteúdo em telas menores.', time:'6 min', body:['CSS Grid organiza conteúdos em linhas e colunas. Flexbox ajuda a alinhar elementos em uma direção.','Media queries permitem mudar a disposição conforme a largura disponível. Evite larguras que ultrapassem a tela.','Experimente: diminua a janela e observe os cartões passando de duas colunas para uma.']},
  {id:4, category:'CSS', title:'Cores com intenção', description:'Crie hierarquia visual com contraste, espaçamento e consistência.', time:'4 min', body:['Uma paleta curta ajuda a manter consistência. Diferencie texto, fundo, bordas e ações sem depender somente da cor.','Variáveis CSS centralizam decisões. Neste projeto, --brand define a cor principal das ações.','Experimente: localize as variáveis no início do CSS e explique o papel de cada uma.']},
  {id:5, category:'Acessibilidade', title:'Navegação pelo teclado', description:'Foco visível e ordem de interação para diferentes formas de acesso.', time:'5 min', body:['Links e botões nativos podem ser usados pelo teclado. A ordem do HTML deve acompanhar a sequência lógica da interface.','O foco visível indica qual elemento receberá a ação. O link para pular ao conteúdo evita repetir toda a navegação.','Experimente: percorra a página com Tab, abra um material e feche a janela usando Escape.']},
  {id:6, category:'Acessibilidade', title:'Feedback que orienta', description:'Mensagens de erro, resultados vazios e confirmações compreensíveis.', time:'3 min', body:['Um retorno útil explica o que aconteceu e o próximo passo. Evite mensagens genéricas sem contexto.','Regiões com role=status anunciam atualizações sem exigir mudança de foco. Erros devem ser descritos em texto.','Experimente: pesquise uma palavra que não existe e use o botão para limpar a pesquisa.']}
];
function normalized(value) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
if (page === 'consulta' && session) {
  function openMaterial(material) {
    $('#dialog-title').textContent = material.title;
    $('#dialog-category').textContent = material.category;
    $('#dialog-body').replaceChildren(...material.body.map(text => { const p = document.createElement('p'); p.textContent = text; return p; }));
    $('#material-dialog').showModal();
  }
  function render() {
    const query = normalized($('#query').value.trim());
    const category = $('#category').value;
    const rows = materials.filter(material => (!category || material.category === category) && normalized(material.title + ' ' + material.description + ' ' + material.category).includes(query));
    $('#results').replaceChildren();
    $('#count').textContent = rows.length + (rows.length === 1 ? ' material encontrado' : ' materiais encontrados');
    $('#empty').hidden = rows.length !== 0;
    rows.forEach(material => {
      const card = document.createElement('article'); card.className = 'panel material';
      const tag = document.createElement('p'); tag.className = 'tag'; tag.textContent = material.category;
      const title = document.createElement('h2'); title.textContent = material.title;
      const description = document.createElement('p'); description.textContent = material.description;
      const meta = document.createElement('p'); meta.className = 'meta'; meta.textContent = 'Leitura guiada · ' + material.time;
      const button = document.createElement('button'); button.textContent = 'Abrir material'; button.setAttribute('aria-label', 'Abrir material: ' + material.title);
      button.addEventListener('click', () => openMaterial(material));
      card.append(tag, title, description, meta, button); $('#results').append(card);
    });
  }
  $('#close-dialog').addEventListener('click', () => $('#material-dialog').close());
  $('#search-form').addEventListener('submit', event => { event.preventDefault(); render(); });
  $('#query').addEventListener('input', render);
  $('#category').addEventListener('change', render);
  $('#reset-search').addEventListener('click', () => { $('#search-form').reset(); render(); $('#query').focus(); });
  render();
}
if (page === 'perfil' && session) {
  $('#name').value = session.name; $('#interest').value = session.interest; $('#bio').value = session.bio;
  $('#profile-form').addEventListener('submit', event => {
    event.preventDefault(); const name = $('#name').value.trim();
    if (name.length < 2) { $('#name').setCustomValidity('Informe pelo menos dois caracteres.'); $('#name').reportValidity(); return; }
    session = {...session, name, interest: $('#interest').value, bio: $('#bio').value.trim()};
    if (saveSession(session)) { refreshProfile(); $('#profile-status').textContent = 'Perfil atualizado nesta sessão.'; }
    else $('#profile-status').textContent = 'Não foi possível salvar. Verifique o armazenamento do navegador.';
  });
  $('#name').addEventListener('input', () => $('#name').setCustomValidity(''));
}
