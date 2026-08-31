const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');
const serviceAccount = require('./serviceAccountKey.json');

// Initialize Firebase Admin SDK
initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore();

async function seed() {
  try {
    console.log('Iniciando o povoamento da base de dados Firestore...');

    // 1. Criar Loja
    const lojaData = {
      nome: "Loja Teste Moçambique",
      donoId: "", // Will update after creating user or set after
      logo: "",
      descricao: "A melhor loja de demonstração da plataforma MozShop.",
      provincia: "Maputo Cidade",
      cidade: "Maputo",
      aprovada: true,
      criadoEm: Timestamp.now()
    };

    const lojaRef = await db.collection('lojas').add(lojaData);
    const lojaId = lojaRef.id;
    console.log(`Loja criada com sucesso! ID: ${lojaId}`);

    // 2. Criar Utilizador
    const utilizadorData = {
      nome: "Vendedor Teste",
      telefone: "841234567",
      email: "teste@mozshop.co.mz",
      papeis: ["vendedor", "afiliado"],
      lojaId: lojaId,
      criadoEm: Timestamp.now(),
      vendedor: {
        nomeLoja: "Loja Teste Moçambique",
        aprovado: true,
        saldoPendente: 0
      },
      afiliado: {
        saldoDisponivel: 0,
        saldoPendente: 0
      }
    };

    const utilizadorRef = await db.collection('utilizadores').add(utilizadorData);
    const utilizadorId = utilizadorRef.id;
    console.log(`Utilizador criado com sucesso! ID: ${utilizadorId}`);

    // Update donoId on loja
    await db.collection('lojas').doc(lojaId).update({ donoId: utilizadorId });

    // 3. Criar Produtos (2 documentos)
    const produto1Data = {
      nome: "Camiseta Algodão Premium",
      descricao: "Camiseta super confortável 100% algodão.",
      preco: 1200, // Ex: Meticais
      categoria: "roupa",
      fotos: [],
      lojaId: lojaId,
      provincia: "Maputo Cidade",
      cidade: "Maputo",
      zonasEntrega: ["Central", "Sommerchield"],
      stock: 50,
      comissaoAfiliado: 10, // 10%
      destaque: true,
      destaqueExpiraEm: null,
      aprovado: true,
      ativo: true,
      criadoEm: Timestamp.now()
    };

    const produto2Data = {
      nome: "Smartphone Galaxy S23",
      descricao: "Celular topo de gama com câmera incrível.",
      preco: 45000,
      categoria: "celulares",
      fotos: [],
      lojaId: lojaId,
      provincia: "Maputo Cidade",
      cidade: "Maputo",
      zonasEntrega: ["Central"],
      stock: 5,
      comissaoAfiliado: 5, // 5%
      destaque: false,
      destaqueExpiraEm: null,
      aprovado: true,
      ativo: true,
      criadoEm: Timestamp.now()
    };

    const produto1Ref = await db.collection('produtos').add(produto1Data);
    const produto1Id = produto1Ref.id;
    console.log(`Produto 1 (roupa) criado! ID: ${produto1Id}`);

    const produto2Ref = await db.collection('produtos').add(produto2Data);
    const produto2Id = produto2Ref.id;
    console.log(`Produto 2 (celulares) criado! ID: ${produto2Id}`);

    // 3. Criar Link Afiliado (1 documento para o Produto 1)
    const linkAfiliadoData = {
      codigo: "AB3X9K",
      afiliadoId: utilizadorId,
      produtoId: produto1Id,
      cliques: 0,
      criadoEm: Timestamp.now(),
      ativo: true
    };

    const linkAfiliadoRef = await db.collection('links_afiliado').add(linkAfiliadoData);
    const linkAfiliadoId = linkAfiliadoRef.id;
    console.log(`Link de afiliado criado! ID: ${linkAfiliadoId}`);

    // 4. Criar Venda (1 documento)
    const valorTotal = produto1Data.preco;
    const comissaoAfiliado = Math.round((valorTotal * produto1Data.comissaoAfiliado) / 100);
    const taxaPlataforma = Math.round(valorTotal * 0.05); // Ex: 5% taxa
    const valorVendedor = valorTotal - comissaoAfiliado - taxaPlataforma;

    const vendaData = {
      produtoId: produto1Id,
      vendedorId: utilizadorId,
      compradorId: "comprador_anonimo_123",
      afiliadoId: utilizadorId,
      linkAfiliadoId: linkAfiliadoId,
      valorTotal: valorTotal,
      comissaoAfiliado: comissaoAfiliado,
      taxaPlataforma: taxaPlataforma,
      valorVendedor: valorVendedor,
      status: "pendente",
      referenciaPaySuite: "",
      criadoEm: Timestamp.now()
    };

    const vendaRef = await db.collection('vendas').add(vendaData);
    const vendaId = vendaRef.id;
    console.log(`Venda criada! ID: ${vendaId}`);

    // 5. Criar Comissão (1 documento)
    const comissaoData = {
      afiliadoId: utilizadorId,
      vendaId: vendaId,
      valor: comissaoAfiliado,
      status: "pendente",
      pagoEm: null,
      criadoEm: Timestamp.now()
    };

    const comissaoRef = await db.collection('comissoes').add(comissaoData);
    const comissaoId = comissaoRef.id;
    console.log(`Comissão criada! ID: ${comissaoId}`);

    console.log('Povoamento concluído com sucesso!');
  } catch (error) {
    console.error('Erro ao povoar a base de dados:', error);
  } finally {
    // Terminate Firebase connection cleanups
    process.exit(0);
  }
}

seed();
