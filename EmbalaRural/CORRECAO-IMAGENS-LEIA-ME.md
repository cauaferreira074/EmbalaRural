# Embala Rural — imagens e validação

## O que foi ajustado
- Adicionadas imagens locais ilustrativas para os produtos que não tinham fotografia verificável.
- Os cards e a página de detalhes identificam essas imagens como **ilustrativas**.
- Fornecedores sem foto de produto confirmada recebem uma capa ilustrativa identificada.
- Mantidas referências de imagens de produtos publicadas nos sites oficiais de LEV.PAPER, Sacolas Recife e MX Copos & Potes.
- Incluída uma caixa de papelão ilustrativa para representar a linha de produtos divulgada pela EcoPrima.
- Caminhos locais das imagens foram conferidos: todos os arquivos referenciados existem dentro de `public/`.

## Limites da validação
- A checagem de sintaxe TypeScript/TSX foi executada.
- A checagem dos caminhos locais das imagens foi executada.
- A compilação completa do Vite **não foi concluída** neste ambiente: a instalação das dependências via npm expirou por falta de acesso ao registro de pacotes. Execute `npm install` e depois `npm run build` em um ambiente com internet para confirmar o build final.
- Imagens hospedadas nos sites dos fornecedores dependem de conexão com a internet e podem mudar ou ser removidas pelos próprios sites.
- As imagens geradas são apenas referências visuais e não representam fotos, especificações ou modelos exatos dos fornecedores.

## Imagens ilustrativas
Arquivos em `public/images/illustrative/`.
