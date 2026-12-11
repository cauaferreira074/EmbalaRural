# Publicar o Embala Rural no GitHub Pages

Este projeto está configurado para o repositório `cauaferreira074/EmbalaRural` e para o endereço-base `/EmbalaRural/`.

## Publicação automática

1. No GitHub, abra **Settings → Pages**.
2. Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. Envie os arquivos para a branch `main`:

```bash
git add .
git commit -m "Atualiza Embala Rural"
git push origin main
```

4. Abra a aba **Actions**, aguarde o workflow **Deploy Embala Rural no GitHub Pages** terminar e confira o endereço:
   `https://cauaferreira074.github.io/EmbalaRural/`

O workflow instala as dependências com `npm ci`, executa `npm run build`, prepara `index.html` e `404.html` e publica `.output/public`.

## Teste local no Windows PowerShell

```powershell
npm.cmd ci
npm.cmd run dev
```

Para validar a compilação:

```powershell
npm.cmd run build
```

O build deve gerar `.output/public/index.html`. Se esse arquivo não for gerado, o workflow falhará intencionalmente em vez de publicar uma pasta vazia ou incorreta.

## Limitações do GitHub Pages

GitHub Pages hospeda arquivos estáticos; não executa Node.js, Nitro, endpoints nem funções de servidor. O modo SPA mantém a navegação e as telas que funcionam no navegador. Recursos que dependem de `createServerFn`, autenticação protegida, banco de dados ou operações administrativas precisam de um backend hospedado separadamente. Não coloque chaves privadas ou segredos no código publicado.

## Imagens

As imagens usadas no catálogo e nas identificações dos fornecedores estão em `public/images`. O helper `assetUrl` acrescenta o caminho-base `/EmbalaRural/`, evitando que o navegador procure imagens na raiz errada do domínio. As ilustrações são identificadas na interface; não são fotografias oficiais dos fornecedores.
