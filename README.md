# Stock API & Dashboard de Estoque

API REST em **Node.js + Express + Sequelize + MySQL** acompanhada de um **dashboard administrativo responsivo** em **React 19 + Vite + SCSS + shadcn/ui** para gerenciamento completo de produtos, categorias, fornecedores, movimentações de estoque e usuários.

> **Demo interativa (GitHub Pages):** [https://reisidalt-sc.github.io/Stock_api/](https://reisidalt-sc.github.io/Stock_api/)  
> *No GitHub Pages o dashboard roda em modo demonstração no navegador (`localStorage`), permitindo testar todas as telas e operações de criar, editar, filtrar e excluir sem precisar de um servidor MySQL local.*

---

## Prévia do Dashboard

### Visão Geral (Desktop)
![Visão Geral do Dashboard de Estoque](./docs/images/dashboard-overview.png)

### Catálogo de Produtos
![Tela de Produtos](./docs/images/dashboard-products.png)

### Movimentações de Estoque
![Tela de Movimentações](./docs/images/dashboard-movements.png)

### Versão Mobile Responsiva
<p align="center">
  <img src="./docs/images/dashboard-mobile.png" alt="Versão Mobile do Dashboard de Estoque" width="360" />
</p>

---

## Funcionalidades

### Backend (`stock_api`)
- **Produtos (`/products`):** cadastro, listagem, atualização e exclusão com SKU, preço, quantidade, categoria e fornecedor.
- **Categorias (`/categories`):** organização dos grupos de produtos.
- **Fornecedores (`/suppliers`):** gestão de empresas parceiras com CNPJ, telefone, e-mail e endereço.
- **Movimentações (`/stock-movements`):** histórico de entradas (`ENTRY`), saídas (`EXIT`) e ajustes (`ADJUSTMENT`) vinculados a produto e usuário.
- **Usuários (`/users`):** cadastro de operadores e administradores (`admin` / `employee`).
- **Auto-criação do banco:** na inicialização, cria o schema automaticamente (`CREATE DATABASE IF NOT EXISTS`) e sincroniza as tabelas via Sequelize.

### Frontend (`frontend/`)
- **Interface com `shadcn/ui` + SCSS:** componentes acessíveis (`Card`, `Table`, `Dialog`, `Select`, `Tabs`, `Badge`, `Button`, `Input`) combinados com estilização modular em SCSS.
- **Cobertura de 100% das rotas da API:** todas as 5 entidades possuem listagem, busca/filtros e CRUD completo.
- **Responsivo (mobile-first):** menu recolhível no mobile, grids adaptativos e tabelas com rolagem horizontal.

---

## Stack Tecnológica

- **Backend:** Node.js (ESM), Express 5, Sequelize 6, MySQL (`mysql2`), `cors`, `dotenv`, `nodemon`.
- **Frontend:** React 19 (JSX), Vite 6, React Router 7, Axios, SCSS (`sass`), Tailwind CSS v4 + `shadcn/ui` (Radix UI), Bootstrap Icons e Lucide Icons.

---

## Estrutura do Projeto

```text
Stock_api/
├── .github/workflows/
│   └── deploy-pages.yml    # Deploy automático do dashboard no GitHub Pages
├── docs/images/            # Capturas de tela ilustrativas
├── frontend/               # Dashboard React + Vite + shadcn/ui + SCSS
│   ├── src/
│   │   ├── api/            # Cliente Axios e adaptador de demonstração (Pages)
│   │   ├── components/     # Header, Footer, StatCard, FeedbackBanner e ui/ (shadcn)
│   │   ├── lib/            # Utilitários e formatadores PT-BR
│   │   ├── pages/          # Visão Geral, Produtos, Categorias, Fornecedores, Movimentações e Usuários
│   │   ├── routes/         # Configuração de rotas (React Router)
│   │   └── styles/         # Configuração de tema Tailwind / shadcn
│   └── package.json
├── src/
│   ├── config/database/    # Conexão Sequelize + MySQL
│   ├── controllers/        # Handlers HTTP (*CT.js)
│   ├── models/             # Models Sequelize e associações
│   └── routes/             # Rotas Express (*RT.js)
├── app.js                  # Entry point da API
└── package.json
```

---

## Endpoints da API

| Recurso | Método | Rota | Campos principais |
| :--- | :--- | :--- | :--- |
| **Produtos** | `GET`, `POST`, `PUT`, `DELETE` | `/products`, `/products/:id` | `name`, `description`, `sku` (máx. 8), `price`, `quantity`, `category_id`, `supplier_id` |
| **Categorias** | `GET`, `POST`, `PUT`, `DELETE` | `/categories`, `/categories/:id` | `name`, `description` |
| **Fornecedores** | `GET`, `POST`, `PUT`, `DELETE` | `/suppliers`, `/suppliers/:id` | `company_name`, `cnpj` (máx. 14), `email`, `phone` (máx. 11), `address` |
| **Movimentações** | `GET`, `POST`, `PUT`, `DELETE` | `/stock-movements`, `/stock-movements/:id` | `product_id`, `user_id`, `type` (`ENTRY`/`EXIT`/`ADJUSTMENT`), `quantity`, `reason` |
| **Usuários** | `GET`, `POST`, `PUT`, `DELETE` | `/users`, `/users/:id` | `name`, `email`, `password` (máx. 8), `role` (`admin`/`employee`) |

---

## Como Rodar Localmente

### Pré-requisitos
- Node.js 20+
- MySQL rodando localmente

### 1. Configurar e iniciar a API
Crie o arquivo `.env` na raiz do projeto com base no `.env.example`:

```env
DB_HOST=localhost
DB_NAME=stock_api
DB_USER=root
DB_PASS=sua_senha
PORT=3000
```

Instale as dependências e inicie o servidor:

```bash
npm install
npm run dev
```

### 2. Iniciar o Dashboard (Frontend)
Em outro terminal, confira `frontend/.env` (`VITE_API_URL=http://localhost:3000`) e execute:

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:5173`.
