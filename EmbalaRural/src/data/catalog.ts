
export type Supplier = {
  id: string;
  name: string;
  logo: string;
  site: string;
  catalogUrl?: string;
  contactUrl?: string;
  location?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  about: string;
  productTypes: string[];
  materials: string[];
  delivery?: string;
  payment?: string;
  shipping?: string;
  address?: string;
  coverImage?: string;
  coverImageIllustrative?: boolean;
  dataSource?: string;
};
export type Category =
  | "Refeições" | "Bebidas" | "Padaria" | "Presentes"
  | "Papel kraft" | "Papelão" | "Sacolas" | "Copos e potes" | "Biodegradáveis";
export const categories: Category[] = [
  "Refeições", "Bebidas", "Padaria", "Presentes", "Papel kraft",
  "Papelão", "Sacolas", "Copos e potes", "Biodegradáveis",
];
export type Product = {
  id: string;
  name: string;
  image: string;
  imageIllustrative?: boolean;
  material: string;
  use: string;
  price: string;
  supplierId: string;
  tall?: boolean;
  category: Category;
  tags: string[];
  packQuantity?: number;
  unitPrice?: number;
  productUrl?: string;
  priceCheckedAt?: string;
};

export const PRICE_ON_REQUEST = "Consulte o fornecedor";

// Dados centrais dos fornecedores. A Gestão permite testar atualizações temporárias sem backend.
export const suppliers: Supplier[] = [
  {
    id: "azevedo",
    name: "Azevedo Biodegradáveis",
    logo: "/images/suppliers/azevedo.svg",
    coverImage: "/images/illustrative/marmita-fibra.webp",
    coverImageIllustrative: true,
    site: "https://azevedobiodegradaveis.com.br/",
    contactUrl: "https://azevedobiodegradaveis.com.br/fale-conosco/",
    location: "São Paulo - SP",
    phone: "(11) 2093-6821",
    email: "contato@azevedobiodegradaveis.com.br",
    about: "Embalagens sustentáveis que cuidam do planeta e do seu negócio.",
    productTypes: ["Embalagens de bagaço de cana", "Papel biodegradável", "Bambu", "PLA"],
    materials: ["Bagaço de cana", "Papel biodegradável", "Bambu", "PLA"],
    delivery: "Entrega para todo o Brasil.",
    address: "São Paulo - SP",
    dataSource: "Site oficial do fornecedor",
  },
  {
    id: "packbio",
    name: "PackBio",
    logo: "/images/suppliers/packbio.svg",
    coverImage: "/images/illustrative/copo-papel.webp",
    coverImageIllustrative: true,
    site: "https://packbio.com.br/",
    catalogUrl: "https://packbio.com.br/produtos/",
    contactUrl: "https://packbio.com.br/contato/",
    whatsapp: "(11) 99010-2195",
    about: "Soluções em embalagens biodegradáveis para delivery, restaurantes e eventos.",
    productTypes: ["Bowls", "Marmitas", "Copos PLA", "Pratos", "Embalagens de bambu"],
    materials: ["PLA", "Bambu"],
    payment: "PIX ou boleto faturado, sujeito à análise de crédito.",
    shipping: "Envio em até 1 dia útil após a compra.",
    address: "Atendimento online; confirme a origem e o prazo no orçamento.",
    dataSource: "Site oficial do fornecedor",
  },
  {
    id: "mope",
    name: "Mope.eco",
    logo: "/images/suppliers/mope.svg",
    coverImage: "/images/illustrative/pote-papel.webp",
    coverImageIllustrative: true,
    site: "https://mope.eco.br/",
    catalogUrl: "https://mope.eco.br/#loja",
    location: "Paulista - PE",
    whatsapp: "(81) 98716-4222",
    email: "comercial@mope.eco.br",
    about: "Soluções sustentáveis para delivery e comércio.",
    productTypes: ["Embalagens kraft", "Bandejas", "Sacolas", "Copos", "Potes de papel"],
    materials: ["Papel kraft", "Papel"],
    address: "Paulista - PE",
    dataSource: "Site oficial do fornecedor",
  },
  {
    id: "levpaper",
    name: "LEV.PAPER",
    logo: "/images/suppliers/levpaper.svg",
    coverImage: "/images/illustrative/sacola-kraft.webp",
    coverImageIllustrative: true,
    site: "https://levpaper.eco.br/",
    catalogUrl: "https://levpaper.eco.br/",
    contactUrl: "https://levpaper.eco.br/",
    location: "Imbiribeira, Recife - PE",
    address: "Av. Sul Governador Cid Sampaio, 124, Imbiribeira, Recife - PE",
    phone: "(81) 3222-6742",
    whatsapp: "(81) 99494-0505",
    email: "pedido@levpaper.eco.br",
    about: "Empresa pernambucana de embalagens e descartáveis personalizados em papel, com opções kraft e materiais gráficos.",
    productTypes: ["Sacos kraft", "Sacolas kraft", "Caixas de pizza", "Copos de papel", "Papel manteiga"],
    materials: ["Papel kraft", "Papel", "Papel offset"],
    delivery: "Prazo informado no site: geralmente 15 a 30 dias, conforme quantidade e complexidade.",
    payment: "PIX ou cartão de crédito.",
    dataSource: "Site oficial consultado em 11/12/2026",
  },
  {
    id: "sacolas-recife",
    name: "Sacolas Recife",
    logo: "/images/suppliers/sacolas-recife.svg",
    coverImage: "/images/illustrative/sacola-kraft.webp",
    coverImageIllustrative: true,
    site: "https://sacolasrecife.com.br/",
    catalogUrl: "https://sacolasrecife.com.br/sacolas/",
    contactUrl: "https://sacolasrecife.com.br/sacolas/",
    location: "Pina, Recife - PE",
    address: "Rua Benedita Lyra, 61, Pina, Recife - PE, 51011-450",
    phone: "(81) 98687-0312",
    whatsapp: "(81) 98687-0312",
    email: "contato@sacolasrecife.com.br",
    about: "Produz sacolas e sacos personalizados para delivery e varejo. Confirme o material disponível em cada modelo.",
    productTypes: ["Sacola delivery com alça", "Saco delivery", "Sacola boca de palhaço", "Sacola alça fita"],
    materials: ["Papel", "Papel kraft — confirmar por modelo"],
    delivery: "A empresa informa envio para todo o Brasil.",
    dataSource: "Site oficial consultado em 11/12/2026",
  },
  {
    id: "mx-copos",
    name: "MX Copos & Potes",
    logo: "/images/suppliers/mx-copos.svg",
    coverImage: "/images/illustrative/copo-papel.webp",
    coverImageIllustrative: true,
    site: "https://www.mxcopos.com.br/",
    catalogUrl: "https://www.mxcopos.com.br/",
    contactUrl: "https://www.mxcopos.com.br/",
    location: "Bultrins, Olinda - PE",
    address: "Av. Chico Science, 173, Bultrins, Olinda - PE, 53320-105",
    phone: "(81) 3439-0171",
    whatsapp: "(81) 98900-0411",
    email: "comercial@mxcopos.com.br",
    about: "Fabricante de copos e potes biodegradáveis de papel, com venda online e personalização.",
    productTypes: ["Copos de papel", "Potes de papel", "Linha açaí", "Linha café e água"],
    materials: ["Papel", "Papel biodegradável"],
    delivery: "Disponibilidade e frete calculados no site conforme CEP.",
    dataSource: "Site oficial consultado em 11/12/2026",
  },
  {
    id: "ecoprima",
    name: "EcoPrima Embalagens",
    logo: "/images/suppliers/ecoprima.svg",
    coverImage: "/images/illustrative/caixa-papelao.webp",
    coverImageIllustrative: true,
    site: "https://www.ecoprima.com.br/",
    catalogUrl: "https://www.ecoprima.com.br/",
    contactUrl: "https://www.ecoprima.com.br/",
    location: "Jardim Paulista, Paulista - PE",
    address: "Rodovia BR 101 Norte, Km 56, nº 100, Jardim Paulista, Paulista - PE, 53409-260",
    phone: "(81) 9 9939-5200",
    whatsapp: "(81) 9 9939-5200",
    email: "contato@ecoprima.com.br",
    about: "Fabricante de embalagens de papel e papelão, com soluções personalizadas para marcas e negócios.",
    productTypes: ["Embalagens de papelão", "Caixas personalizadas", "Papel-cartão", "Materiais promocionais"],
    materials: ["Papelão", "Papel", "Papel-cartão"],
    dataSource: "Site oficial consultado em 11/12/2026",
  },
];

// Nenhum preço foi confirmado para estes itens; valores reais podem substituir a constante no futuro.
export const products: Product[] = [
  { id: "marmita-fibra", category: "Refeições", tags: ["Imagem ilustrativa", "Compostável", "Delivery"], name: "Marmita de fibra de cana", image: "/images/illustrative/marmita-fibra.webp", imageIllustrative: true, material: "Bagaço de cana", use: "Lanches e refeições", price: PRICE_ON_REQUEST, supplierId: "azevedo" },
  { id: "copo-mandioca", category: "Bebidas", tags: ["Imagem ilustrativa", "Biodegradável"], name: "Copo “Já fui mandioca!”", image: "/images/illustrative/copo-papel.webp", imageIllustrative: true, material: "Amido de mandioca", use: "Bebidas quentes e frias", price: PRICE_ON_REQUEST, supplierId: "packbio", tall: true },
  { id: "canudo-papel", category: "Bebidas", tags: ["Imagem ilustrativa", "Biodegradável"], name: "Canudo de papel Bio Paper Flex", image: "/images/illustrative/canudo-papel.svg", imageIllustrative: true, material: "Papel", use: "Bebidas", price: PRICE_ON_REQUEST, supplierId: "mope", tall: true },
  { id: "bandeja-3div", category: "Refeições", tags: ["Imagem ilustrativa", "Compostável", "Com tampa"], name: "Bandeja 3 divisórias", image: "/images/illustrative/marmita-fibra.webp", imageIllustrative: true, material: "Fibra vegetal", use: "Marmitas", price: PRICE_ON_REQUEST, supplierId: "azevedo" },
  { id: "envelope", category: "Presentes", tags: ["Imagem ilustrativa", "Reciclado"], name: "Envelope The Wish Box", image: "/images/illustrative/envelope-papel.svg", imageIllustrative: true, material: "Papel reciclado", use: "Doces e presentes", price: PRICE_ON_REQUEST, supplierId: "mope", tall: true },
  { id: "saco-kraft", category: "Padaria", tags: ["Imagem ilustrativa", "Reciclável"], name: "Saco de papel kraft", image: "/images/illustrative/saco-delivery-kraft.webp", imageIllustrative: true, material: "Papel kraft", use: "Pães e salgados", price: PRICE_ON_REQUEST, supplierId: "packbio" },
  { id: "pote-sopa", category: "Refeições", tags: ["Imagem ilustrativa", "Com tampa", "Delivery"], name: "Pote para sopa com tampa", image: "/images/illustrative/pote-papel.webp", imageIllustrative: true, material: "Papel biodegradável", use: "Sopas e caldos", price: PRICE_ON_REQUEST, supplierId: "azevedo" },
  { id: "marmita-refeicao", category: "Refeições", tags: ["Imagem ilustrativa", "Com tampa", "Delivery"], name: "Marmita para refeição", image: "/images/illustrative/marmita-fibra.webp", imageIllustrative: true, material: "Fibra vegetal", use: "Refeições completas", price: PRICE_ON_REQUEST, supplierId: "azevedo" },
  { id: "pote-bambu", category: "Refeições", tags: ["Imagem ilustrativa", "Biodegradável"], name: "Pote de bambu", image: "/images/illustrative/pote-papel.webp", imageIllustrative: true, material: "Fibra de bambu", use: "Porções e sobremesas", price: PRICE_ON_REQUEST, supplierId: "azevedo" },
  { id: "mx-copo-180", category: "Copos e potes", tags: ["Imagem ilustrativa", "Papel", "Preço consultado"], name: "Caixa com 1.000 copos de papel branco 180 ml", imageIllustrative: true, image: "/images/illustrative/copo-papel.webp", material: "Papel", use: "Bebidas quentes e frias", price: "R$ 350,00 / caixa", supplierId: "mx-copos", packQuantity: 1000, unitPrice: 0.35, productUrl: "https://www.mxcopos.com.br/copo-branco-180ml", priceCheckedAt: "11/12/2026" },
  { id: "mx-pote-750", category: "Copos e potes", tags: ["Imagem ilustrativa", "Papel", "Sem tampa"], name: "Caixa com 240 potes de papel branco 750 ml", imageIllustrative: true, image: "/images/illustrative/pote-papel.webp", material: "Papel", use: "Açaí, sobremesas e alimentos", price: "R$ 204,00 / caixa", supplierId: "mx-copos", packQuantity: 240, unitPrice: 0.85, productUrl: "https://www.mxcopos.com.br/pote-branco-750ml", priceCheckedAt: "11/12/2026" },
  { id: "mx-copo-tema-180", category: "Copos e potes", tags: ["Imagem ilustrativa", "Papel", "Oferta no site"], name: "Caixa com 1.000 copos de papel tema Pingos 180 ml", imageIllustrative: true, image: "/images/illustrative/copo-papel.webp", material: "Papel", use: "Água e bebidas", price: "R$ 250,00 / caixa (preço promocional exibido)", supplierId: "mx-copos", packQuantity: 1000, unitPrice: 0.25, productUrl: "https://www.mxcopos.com.br/copo-agua-180ml", priceCheckedAt: "11/12/2026" },
  { id: "lev-sacola-kraft", category: "Sacolas", tags: ["Imagem ilustrativa", "Papel kraft", "Personalizável"], name: "Sacola de papel kraft", imageIllustrative: true, image: "/images/illustrative/sacola-kraft.webp", material: "Papel kraft", use: "Lojas, delivery e comércio", price: PRICE_ON_REQUEST, supplierId: "levpaper", productUrl: "https://levpaper.eco.br/" },
  { id: "sacolas-recife-kraft", category: "Sacolas", tags: ["Imagem ilustrativa", "Papel kraft", "Personalizada"], name: "Sacola kraft personalizada", imageIllustrative: true, image: "/images/illustrative/sacola-kraft.webp", material: "Papel kraft — confirmar modelo e gramatura", use: "Varejo e apresentação de produtos", price: PRICE_ON_REQUEST, supplierId: "sacolas-recife", productUrl: "https://sacolasrecife.com.br/sacolas/" },
  { id: "sacolas-recife-delivery", category: "Sacolas", tags: ["Imagem ilustrativa", "Delivery", "Personalizada"], name: "Sacola de papel para delivery", imageIllustrative: true, image: "/images/illustrative/saco-delivery-kraft.webp", material: "Papel — confirmar modelo", use: "Restaurantes e lanchonetes", price: PRICE_ON_REQUEST, supplierId: "sacolas-recife", productUrl: "https://sacolasrecife.com.br/" },
  { id: "ecoprima-caixa-papelao", category: "Papelão", tags: ["Personalizável", "Imagem ilustrativa"], name: "Caixa de papelão personalizada", image: "/images/illustrative/caixa-papelao.webp", imageIllustrative: true, material: "Papelão", use: "Logística, envio e apresentação de produtos", price: PRICE_ON_REQUEST, supplierId: "ecoprima", productUrl: "https://www.ecoprima.com.br/" },
];

export const getSupplier = (id: string) => suppliers.find((s) => s.id === id);
export const getProduct = (id: string) => products.find((p) => p.id === id);
export const searchCatalog = (q: string) => {
  const t = q.trim().toLowerCase();
  if (!t) return { products, suppliers };
  return {
    products: products.filter((p) =>
      [p.name, p.material, p.use].some((v) => v.toLowerCase().includes(t)),
    ),
    suppliers: suppliers.filter((s) => s.name.toLowerCase().includes(t)),
  };
};
