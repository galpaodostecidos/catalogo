# Galpão dos Tecidos — V15

## Abrir como na V7

1. Extraia o ZIP inteiro em uma pasta nova, por exemplo `Galpao_dos_Tecidos`. Abra essa pasta no VS Code (Arquivo > Abrir pasta). Ela contém `index.html`, `catalogo.html`, `assets/` e `rangeltecidospainel/`.
2. Clique em Open with Live Server no `index.html` da raiz (site).
3. No mesmo Live Server, abra `/rangeltecidospainel/` no navegador (painel). Exemplo com porta 5500: `http://127.0.0.1:5500/rangeltecidospainel/index.html`.

Não abra apenas a subpasta do painel como projeto: o site e o painel compartilham os arquivos da raiz, da mesma forma que na V7. Não é necessário configurar porta, URL de prévia, instalar dependências ou usar outro servidor.

## Alterações

- V14: logo oficial centralizada na tela de carregamento do painel, com animação suave e respeito à preferência por movimento reduzido.

- Carregamento direto do módulo administrativo, como na V7, sem importação dinâmica de inicialização, temporizadores artificiais ou cópia duplicada do site.
- Configuração Firebase original e importações relativas preservadas.
- Prévia interativa desktop/mobile da V9.6, com alterações temporárias e navegação entre páginas.
- Mantida a rota administrativa `rangeltecidospainel`.
- O projeto não inclui regras do Firestore nem modifica as regras já publicadas. O Firebase Authentication e a autorização em `admins/{uid}` continuam obrigatórios.

O login e os dados reais exigem conexão com o Firebase. Para publicação, mantenha a estrutura de diretórios e as regras de segurança existentes.

## Correção da publicação V9.9

As leituras públicas de produtos, categorias, banners, configurações e textos são independentes. A falha de uma seção não impede as demais; a navegação inicializa antes do Firebase. O site usa os dados publicados. Na V12, somente um catálogo confirmado vazio e ainda não inicializado recebe os 23 tecidos iniciais de referência. Não há alterações nas regras, autenticação ou dados existentes. Se o console mostrar `permission-denied` em alguma leitura pública, confira a autorização específica nas regras existentes do projeto; não torne o banco inteiro público.

## Publicação no GitHub Pages

Mantenha `index.html` da raiz como página da loja e `rangeltecidospainel/index.html` como página administrativa. Nunca envie os dois arquivos index.html soltos na raiz. Para atualizar, envie o conteúdo extraído preservando todas as subpastas, preferencialmente via Git ou GitHub Desktop. Configure Pages para publicar a raiz da branch main. Após o deploy, confira a loja na raiz do endereço publicado e o painel em `rangeltecidospainel/`. Alterações de conteúdo salvas no painel usam o Firebase, sem novo deploy de código. Valide com uma sessão pública sem login e com uma sessão administrativa autorizada.

## Identidade visual

Paleta: vinho escuro #5A070A, amarelo ouro #FCCA16 e creme claro #FDF6DA. Logo original em `assets/img/logo-galpao.webp`, com margens externas reduzidas. A nova logo é o padrão do site; o editor do cabeçalho usa `siteContent/header.brandLogoUrl` para personalizações posteriores. Os campos antigos da logo permanecem no banco e não são usados na nova identidade. Nenhum dado do Firebase foi modificado.

**Futura Extra Bold Oblique:** extraia `futura-extra-bold-oblique.otf` do arquivo da fonte que você já possui e coloque em `assets/fonts/`. A folha de estilos já está configurada. Confirme a licença de uso web. Sem a fonte local, os títulos usam Montserrat em peso forte e oblíquo. A Montserrat é carregada pelo Google Fonts e tem fallback de sistema.

**Firebase:** `firebase.json` é somente configuração de Firebase Hosting. Pode ser excluído se publicar exclusivamente no GitHub Pages ou outra hospedagem estática. Mantenha `assets/js/firebase-config.js`, `assets/js/store-firebase.js` e `rangeltecidospainel/assets/js/firebase-service.js`. O projeto não contém regras Firestore.


## V11 — Instagram e identidade
- A logo oficial agora tem versões transparentes para fundo creme e vinho. Removemos a linha Lagarto — Sergipe e a frase institucional do rodapé. O endereço continua disponível na seção Visite nossa loja.
- O mapa mantém as cores do Google Maps, com a autorização existente.
- Em Configurações, informe a URL do perfil do Instagram. O @ e os links públicos são preenchidos automaticamente. Em Conteúdo do site → Página inicial → Instagram, cole a URL `https://snapwidget.com/embed/NUMERO` obtida ao conectar o perfil em https://snapwidget.com/ e criar uma faixa responsiva. O serviço é opcional, pode ter marca própria ou limitações de plano; o feed é carregado somente após autorização do visitante. Sem configuração, a seção exibe fotos ilustrativas identificadas, não posts reais.
- A integração automática depende da autorização da conta Instagram no serviço. Não coloque tokens ou senhas no Firestore, no código ou no link do widget.
- Para novo Firebase: crie app Web, ative Authentication (Email/senha), crie Firestore e publique as regras fornecidas separadamente. Crie o usuário administrador em Authentication → Users; copie o UID; em Firestore crie `admins/{UID}` com campo `active` booleano `true`. Atualize `assets/js/firebase-config.js` com a configuração Web do novo projeto. A configuração anterior permanece até você trocá-la. Cadastre os tecidos pelo painel se precisar iniciar um novo catálogo. Configure também os domínios autorizados.
- As regras não acompanham o ZIP, para evitar publicação acidental. Nunca armazene segredos em documentos públicos; todos os campos de um documento publicado podem ser lidos.

## V12 — Novo Firebase, catálogo inicial e Instagram

- O arquivo `assets/js/firebase-config.js` mantém exatamente a configuração do projeto enviada no último ZIP.
- As 23 fotos WebP estão no projeto; o JSON inicial usa arquivos locais, sem depender de URLs externas.
- Se as leituras públicas confirmarem um banco vazio, ainda não inicializado, a vitrine exibe os tecidos iniciais com disponibilidade sob consulta. Não há fallback em caso de erro de permissão.
- O catálogo já foi importado no Firebase. A V13 remove as ferramentas de importação e migração do painel. Os documentos e imagens existentes permanecem inalterados.
- Se aparecer “Sua conta não está autorizada”, copie o UID em Firebase Authentication > Users e crie no Firestore a coleção `admins`, documento com o UID exato, campo `active` do tipo boolean com valor `true`. Mantenha as regras de acesso. Não é necessário enviar senha ao desenvolvedor.
- Em Configurações do painel, informe o @ real da loja ou o link do perfil. O @ aparecerá abaixo da descrição da seção Instagram e as fotos do mosaico abrirão o perfil. Sem perfil confirmado, não há link externo inventado. As fotos são referências visuais; o feed SnapWidget opcional continua separado e exige consentimento. Os cliques dentro desse feed são controlados pelo fornecedor.
- O WhatsApp foi removido de baixo da logo do footer, mas mantido na seção Sua experiência.
- O arquivo `firebase.json` é opcional para hospedagem fora do Firebase Hosting. Não exclua `assets/js/firebase-config.js`.

## V13 — Painel simplificado e correções de interface

- Cabeçalho mobile e tablet: logo centralizada na tela, com pesquisa e Minha lista à direita.
- Lista lateral, menu e filtros ficam acima da camada de fundo; a lista pode ser operada normalmente.
- Produtos: apenas as ações normais de cadastro e gerenciamento. Importação JSON, importação inicial, atualização de grupos/fotos e limpeza de dados antigos foram retiradas da interface. Nenhuma migração ou exclusão automática é executada.
- SEO básico automático: títulos e descrições dos produtos e categorias vêm do conteúdo cadastrado; a home e outras páginas mantêm as metatags estáticas. Não há campos técnicos a preencher. Isso não garante posicionamento no Google.
- O Firebase e os 23 tecidos já importados não são modificados por esta atualização. Mantenha o arquivo de configuração e as regras existentes no console.

## V15 — Cores, responsividade e contatos

- Controles, setas e textos usam cores da marca também no Safari/iOS; o hover do banner usa vinho e amarelo. Fundos neutros foram aquecidos para combinar com a identidade.
- Layout ajustado para telas compactas e monitores amplos; tabelas administrativas podem rolar dentro da própria área.
- Painel → Configurações → Instagram da loja: informe o @ ou cole o link do perfil (inclusive links copiados do aplicativo com parâmetros). Salve. O @, o mosaico de fotos e o link do rodapé passam a abrir esse perfil. Se o texto de apoio antigo contiver somente um @, ele é omitido para evitar duplicação. O feed externo opcional continua separado.
- Painel → Configurações → WhatsApp: informe DDD e número, com ou sem +55. Salve. O rodapé, as consultas individuais e Minha lista passam a utilizar o número salvo. A consulta individual preserva a mensagem do tecido. Não é preciso editar código para trocar os contatos.
- A configuração, autenticação, dados do Firebase e os produtos existentes não foram modificados. O ZIP não contém regras nem fontes proprietárias.
