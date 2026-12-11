# Como aplicar esta versão no repositório existente

1. Faça backup da pasta atual do projeto.
2. Extraia este ZIP.
3. Copie o conteúdo da pasta `EmbalaRural` para a pasta local que já está conectada ao GitHub.
4. Quando o Windows perguntar, aceite substituir os arquivos.
5. **Não apague a pasta `.git` que já existe na sua pasta local.** Este ZIP não inclui `.git`, credenciais nem histórico do repositório.
6. No PowerShell, dentro da pasta do projeto, execute:

```powershell
npm.cmd ci
npm.cmd run build
git add .
git commit -m "Atualiza imagens e deploy do Embala Rural"
git push origin main
```

7. No GitHub, confirme em Settings → Pages que a origem está definida como **GitHub Actions**.
8. Acompanhe a aba Actions até o workflow ficar verde.

Se `npm.cmd run build` falhar localmente, não faça o push ainda. Envie o erro completo para análise.
