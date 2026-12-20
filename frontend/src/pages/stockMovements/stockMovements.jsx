import "./stockMovements.scss";
import { useEffect, useState } from "react";
import api from "@/api/api.js";
import FeedbackBanner from "@/components/feedbackBanner/feedbackBanner.jsx";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { extractErrorMessage, formatDate } from "@/lib/formatters.js";

const INITIAL_FORM = {
  product_id: "",
  user_id: "",
  type: "ENTRY",
  quantity: "",
  reason: "",
};

const MOVEMENT_TYPE_CONFIG = {
  ENTRY: { label: "Entrada", variant: "success" },
  EXIT: { label: "Saída", variant: "destructive" },
  ADJUSTMENT: { label: "Ajuste", variant: "warning" },
};

export default function StockMovements() {
  const [movements, setMovements] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [feedback, setFeedback] = useState({ message: "", type: "error" });

  async function fetchMovementsData() {
    setLoading(true);
    try {
      const [movementsRes, productsRes, usersRes] = await Promise.all([
        api.get("/stock-movements"),
        api.get("/products"),
        api.get("/users"),
      ]);
      setMovements(movementsRes.data || []);
      setProducts(productsRes.data || []);
      setUsers(usersRes.data || []);
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao carregar movimentações."),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMovementsData();
  }, []);

  function openCreateDialog() {
    setEditingId(null);
    setFormData({
      ...INITIAL_FORM,
      product_id: products[0] ? String(products[0].id) : "",
      user_id: users[0] ? String(users[0].id) : "",
    });
    setDialogOpen(true);
  }

  function openEditDialog(movement) {
    setEditingId(movement.id);
    setFormData({
      product_id: String(movement.product_id ?? ""),
      user_id: String(movement.user_id ?? ""),
      type: movement.type || "ENTRY",
      quantity: String(movement.quantity ?? ""),
      reason: movement.reason || "",
    });
    setDialogOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!formData.product_id || !formData.user_id) {
      setFeedback({
        message: "Selecione um produto e um usuário para registrar a movimentação.",
        type: "error",
      });
      return;
    }

    setSaving(true);
    const payload = {
      product_id: Number(formData.product_id),
      user_id: Number(formData.user_id),
      type: formData.type,
      quantity: Number(formData.quantity),
      reason: formData.reason,
    };

    try {
      if (editingId) {
        await api.put(`/stock-movements/${editingId}`, payload);
        setFeedback({ message: "Movimentação atualizada com sucesso.", type: "success" });
      } else {
        await api.post("/stock-movements", payload);
        setFeedback({ message: "Movimentação registrada com sucesso.", type: "success" });
      }
      setDialogOpen(false);
      await fetchMovementsData();
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao salvar movimentação."),
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(movement) {
    const confirmed = window.confirm(`Deseja excluir a movimentação #${movement.id}?`);
    if (!confirmed) return;

    try {
      await api.delete(`/stock-movements/${movement.id}`);
      setFeedback({ message: "Movimentação removida com sucesso.", type: "success" });
      await fetchMovementsData();
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao excluir movimentação."),
        type: "error",
      });
    }
  }

  const productMap = Object.fromEntries(products.map((item) => [item.id, item.name]));
  const userMap = Object.fromEntries(users.map((item) => [item.id, item.name]));

  const filteredMovements = movements.filter(
    (item) => typeFilter === "ALL" || item.type === typeFilter,
  );

  const missingDependencies = products.length === 0 || users.length === 0;

  return (
    <section className="page_container movements_page">
      <div className="page_header">
        <div className="title_area">
          <h1>Movimentações de Estoque</h1>
          <p>Registre e consulte entradas, saídas e ajustes de inventário.</p>
        </div>
        <div className="header_actions">
          <Button onClick={openCreateDialog}>
            <i className="bi bi-plus-lg"></i>
            <span>Nova Movimentação</span>
          </Button>
        </div>
      </div>

      <FeedbackBanner
        message={feedback.message}
        type={feedback.type}
        onClose={() => setFeedback({ message: "", type: "error" })}
      />

      <div className="filters_bar">
        <Tabs value={typeFilter} onValueChange={setTypeFilter}>
          <TabsList>
            <TabsTrigger value="ALL">Todas</TabsTrigger>
            <TabsTrigger value="ENTRY">Entradas</TabsTrigger>
            <TabsTrigger value="EXIT">Saídas</TabsTrigger>
            <TabsTrigger value="ADJUSTMENT">Ajustes</TabsTrigger>
          </TabsList>
        </Tabs>

        <span className="count_badge">{filteredMovements.length} movimentação(ões)</span>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Produto</TableHead>
                <TableHead>Usuário</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Qtd.</TableHead>
                <TableHead>Motivo</TableHead>
                <TableHead>Data</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="empty_cell">
                    Carregando movimentações...
                  </TableCell>
                </TableRow>
              ) : filteredMovements.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="empty_cell">
                    Nenhuma movimentação encontrada.
                  </TableCell>
                </TableRow>
              ) : (
                filteredMovements.map((movement) => {
                  const typeConfig = MOVEMENT_TYPE_CONFIG[movement.type] || {
                    label: movement.type,
                    variant: "secondary",
                  };
                  return (
                    <TableRow key={movement.id}>
                      <TableCell>#{movement.id}</TableCell>
                      <TableCell className="font-medium">
                        {productMap[movement.product_id] || `Produto #${movement.product_id}`}
                      </TableCell>
                      <TableCell>
                        {userMap[movement.user_id] || `Usuário #${movement.user_id}`}
                      </TableCell>
                      <TableCell>
                        <Badge variant={typeConfig.variant}>{typeConfig.label}</Badge>
                      </TableCell>
                      <TableCell>{movement.quantity}</TableCell>
                      <TableCell>{movement.reason}</TableCell>
                      <TableCell>{formatDate(movement.created_at || movement.createdAt)}</TableCell>
                      <TableCell>
                        <div className="table_actions">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(movement)}
                          >
                            <i className="bi bi-pencil"></i>
                            <span>Editar</span>
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(movement)}
                          >
                            <i className="bi bi-trash"></i>
                            <span>Excluir</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar Movimentação" : "Nova Movimentação"}</DialogTitle>
            <DialogDescription>Informe produto, responsável, tipo e quantidade.</DialogDescription>
          </DialogHeader>

          {missingDependencies && (
            <p className="helper_notice">
              Para registrar uma movimentação, é necessário ter ao menos um produto e um usuário
              cadastrados.
            </p>
          )}

          <form className="form_fields" onSubmit={handleSubmit}>
            <div className="field_row">
              <div className="field_group">
                <Label>Produto</Label>
                <Select
                  value={formData.product_id}
                  onValueChange={(value) => setFormData({ ...formData, product_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um produto" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={String(product.id)}>
                        {product.name} ({product.sku})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="field_group">
                <Label>Usuário responsável</Label>
                <Select
                  value={formData.user_id}
                  onValueChange={(value) => setFormData({ ...formData, user_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um usuário" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={String(user.id)}>
                        {user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="field_row">
              <div className="field_group">
                <Label>Tipo</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData({ ...formData, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ENTRY">Entrada</SelectItem>
                    <SelectItem value="EXIT">Saída</SelectItem>
                    <SelectItem value="ADJUSTMENT">Ajuste</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="field_group">
                <Label htmlFor="movement_quantity">Quantidade</Label>
                <Input
                  id="movement_quantity"
                  type="number"
                  min="1"
                  required
                  placeholder="1"
                  value={formData.quantity}
                  onChange={(event) => setFormData({ ...formData, quantity: event.target.value })}
                />
              </div>
            </div>

            <div className="field_group">
              <Label htmlFor="movement_reason">Motivo</Label>
              <Input
                id="movement_reason"
                required
                placeholder="Ex.: Reposição de fornecedor / Venda"
                value={formData.reason}
                onChange={(event) => setFormData({ ...formData, reason: event.target.value })}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving || missingDependencies}>
                {saving ? "Salvando..." : editingId ? "Salvar Alterações" : "Registrar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
