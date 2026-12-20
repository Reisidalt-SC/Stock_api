import "./dashboardHome.scss";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "@/api/api.js";
import StatCard from "@/components/statCard/statCard.jsx";
import FeedbackBanner from "@/components/feedbackBanner/feedbackBanner.jsx";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { extractErrorMessage, formatCurrency, formatDate } from "@/lib/formatters.js";

const LOW_STOCK_THRESHOLD = 10;

const MOVEMENT_LABELS = {
  ENTRY: { label: "Entrada", variant: "success" },
  EXIT: { label: "Saída", variant: "destructive" },
  ADJUSTMENT: { label: "Ajuste", variant: "warning" },
};

export default function DashboardHome() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [movements, setMovements] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  async function fetchOverviewData() {
    setLoading(true);
    setErrorMessage("");
    try {
      const [productsRes, categoriesRes, suppliersRes, movementsRes, usersRes] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
        api.get("/suppliers"),
        api.get("/stock-movements"),
        api.get("/users"),
      ]);
      setProducts(productsRes.data || []);
      setCategories(categoriesRes.data || []);
      setSuppliers(suppliersRes.data || []);
      setMovements(movementsRes.data || []);
      setUsers(usersRes.data || []);
    } catch (error) {
      setErrorMessage(
        extractErrorMessage(
          error,
          "Não foi possível carregar os dados da API. Verifique se a stock_api está rodando.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOverviewData();
  }, []);

  const totalStockValue = products.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0,
  );
  const totalUnits = products.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const lowStockProducts = products.filter((item) => Number(item.quantity) <= LOW_STOCK_THRESHOLD);
  const recentMovements = [...movements]
    .sort((a, b) => new Date(b.created_at || b.createdAt) - new Date(a.created_at || a.createdAt))
    .slice(0, 5);

  const productMap = Object.fromEntries(products.map((item) => [item.id, item.name]));

  return (
    <section className="page_container dashboard_page">
      <div className="page_header">
        <div className="title_area">
          <h1>Visão Geral do Estoque</h1>
          <p>Acompanhe rapidamente produtos, categorias, fornecedores e movimentações da API.</p>
        </div>
        <div className="header_actions">
          <Button variant="outline" onClick={fetchOverviewData} disabled={loading}>
            <i className="bi bi-arrow-clockwise"></i>
            <span>{loading ? "Atualizando..." : "Atualizar"}</span>
          </Button>
          <Button asChild>
            <Link to="/products">
              <i className="bi bi-plus-lg"></i>
              <span>Gerenciar Produtos</span>
            </Link>
          </Button>
        </div>
      </div>

      <FeedbackBanner
        message={errorMessage}
        type="error"
        onClose={() => setErrorMessage("")}
      />

      <div className="stats_grid">
        <StatCard
          title="Produtos Cadastrados"
          value={products.length}
          icon="bi-box-seam"
          description={`${totalUnits} unidades no estoque`}
        />
        <StatCard
          title="Valor Total em Estoque"
          value={formatCurrency(totalStockValue)}
          icon="bi-cash-stack"
          description="Soma de preço × quantidade"
        />
        <StatCard
          title="Estoque Baixo"
          value={lowStockProducts.length}
          icon="bi-exclamation-circle"
          description={`Produtos com até ${LOW_STOCK_THRESHOLD} unidades`}
          tone={lowStockProducts.length > 0 ? "negative" : "positive"}
        />
        <StatCard
          title="Categorias"
          value={categories.length}
          icon="bi-tags"
          description="Grupos de produtos ativos"
        />
        <StatCard
          title="Fornecedores"
          value={suppliers.length}
          icon="bi-truck"
          description="Parceiros cadastrados"
        />
        <StatCard
          title="Movimentações / Usuários"
          value={`${movements.length} / ${users.length}`}
          icon="bi-arrow-left-right"
          description="Registros de movimentação e operadores"
        />
      </div>

      <div className="summary_grid">
        <Card>
          <CardHeader>
            <div className="summary_header">
              <div>
                <CardTitle>Produtos com Estoque Baixo</CardTitle>
                <CardDescription>Itens com quantidade igual ou menor que {LOW_STOCK_THRESHOLD}.</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/products">Ver todos</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="summary_list">
              {lowStockProducts.length === 0 ? (
                <p className="empty_cell">Nenhum produto com estoque crítico no momento.</p>
              ) : (
                lowStockProducts.slice(0, 5).map((item) => (
                  <div className="summary_item" key={item.id}>
                    <div className="item_info">
                      <strong>{item.name}</strong>
                      <span>SKU: {item.sku}</span>
                    </div>
                    <Badge variant="destructive">{item.quantity} un.</Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="summary_header">
              <div>
                <CardTitle>Últimas Movimentações</CardTitle>
                <CardDescription>Entradas, saídas e ajustes mais recentes.</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/movements">Ver todas</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="summary_list">
              {recentMovements.length === 0 ? (
                <p className="empty_cell">Nenhuma movimentação registrada ainda.</p>
              ) : (
                recentMovements.map((movement) => {
                  const typeConfig = MOVEMENT_LABELS[movement.type] || {
                    label: movement.type,
                    variant: "secondary",
                  };
                  return (
                    <div className="summary_item" key={movement.id}>
                      <div className="item_info">
                        <strong>{productMap[movement.product_id] || `Produto #${movement.product_id}`}</strong>
                        <span>
                          {movement.reason} • {formatDate(movement.created_at || movement.createdAt)}
                        </span>
                      </div>
                      <Badge variant={typeConfig.variant}>
                        {typeConfig.label} ({movement.quantity})
                      </Badge>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
