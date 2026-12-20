# API de Gestão de Estoque

API REST em Node.js estruturada para gerenciar estoque de produtos, categorias, fornecedores, usuários e o registro de movimentações de entrada e saída.

## Funcionalidades

- **Gestão de Usuários**: identifica qual usuário realizou cada atualização de estoque.
- **Cadastro de Fornecedores**: gerencia os fornecedores dos produtos.
- **Organização por Categorias**: classifica produtos de forma organizada.
- **Catálogo de Produtos**: mantém registros de preços, descrições e relacionamentos.
- **Histórico de Movimentações**: registra entradas (reposições) e saídas (vendas/baixas) com quantidades e rastreabilidade.

## Tecnologias

- **Runtime**: Node.js
- **Framework**: Express.js
- **Banco de Dados**: MySQL
- **ORM**: Sequelize

## Estrutura do Projeto

```text
Stock_api/
├── src/
│   ├── config/       # Configuração de conexão com o banco
│   ├── controllers/  # Lógica das rotas e operações no banco
│   ├── models/       # Tabelas e relacionamentos no Sequelize
│   └── routes/       # Definição dos endpoints HTTP
├── app.js            # Ponto de entrada do servidor
├── .env.example      # Modelo de variáveis de ambiente
└── package.json      # Dependências e scripts de execução
```
