# Embala Rural — aplicação React

Versão baseada no código exportado do projeto Lovable, preservando a estrutura, rotas, catálogo, fornecedores, salvos, comparação, gestão e integrações já presentes.

## Nova melhoria nesta versão

Na rota **Comparar** (`/comparar`) foi acrescentado o **Comparador de Economia e Sustentabilidade**, com campos editáveis para:
- preço unitário da embalagem tradicional;
- preço unitário da alternativa sustentável;
- quantidade mensal;
- frete da opção sustentável;
- desconto confirmado pelo fornecedor.

A tela calcula os custos mensais, a diferença em reais e o percentual estimado. Os valores iniciais são apenas uma simulação editável, não são cotações. A página também explica vantagens financeiras, logísticas e ambientais, com ressalvas sobre a necessidade de verificar ficha técnica e destinação local.

A comparação de até três produtos e a exportação CSV que já existiam foram mantidas.

## Executar no Windows (PowerShell)

1. Instale Node.js LTS.
2. Extraia o ZIP e abra o PowerShell na pasta que contém `package.json`.
3. Instale dependências:

```powershell
npm.cmd install
```

4. Se for usar autenticação e dados remotos do Supabase, copie `.env.example` para `.env` e preencha as chaves do seu projeto Lovable/Supabase. Não compartilhe esse arquivo.
5. Inicie:

```powershell
npm.cmd run dev
```

6. Abra o endereço local mostrado no terminal (normalmente `http://localhost:5173`).

## Observações importantes

- O cálculo do comparador é uma estimativa baseada nos números digitados pelo usuário. Frete, impostos, pedido mínimo e diferenças de especificação devem ser considerados nas cotações reais.
- Não anunciar descontos ou Eco Selos como benefícios reais sem acordo e validação dos fornecedores.
- A indicação de reciclável/compostável depende da composição exata do produto e da infraestrutura de destinação disponível.
- Este pacote não inclui valores secretos de ambiente. Use suas próprias credenciais em `.env`.

## GitHub Pages

Este pacote também inclui a configuração de publicação estática para o repositório `cauaferreira074/EmbalaRural`.
Consulte `DEPLOY-GITHUB-PAGES.md` para selecionar GitHub Actions em Settings → Pages e publicar pela branch `main`.

As imagens do catálogo e as identificações visuais dos fornecedores foram localizadas em `public/images` e usam `assetUrl()` para respeitar o subdiretório `/EmbalaRural/`. As imagens genéricas são identificadas como ilustrativas; não são fotos oficiais nem logos oficiais dos fornecedores.

**Limitação:** GitHub Pages não executa as funções de servidor, autenticação protegida ou operações que dependem do banco. Esses recursos precisam de backend separado. O site estático não deve conter chaves privadas.
