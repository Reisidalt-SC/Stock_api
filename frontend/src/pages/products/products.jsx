import "./products.scss";
import { useEffect, useState } from "react";
import api from "@/api/api.js";
import FeedbackBanner from "@/components/feedbackBanner/feedbackBanner.jsx";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { extractErrorMessage, formatCurrency } from "@/lib/formatters.js";

const INITIAL_FORM = {
  name: "",
  description: "",
  sku: "",
  price: "",
  quantity: "",
  category_id: "",
  supplier_id: "",
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [feedback, setFeedback] = useState({ message: "", type: "error" });

  async function fetchProductsData() {
    setLoading(true);
    try {
      const [productsRes, categoriesRes, suppliersRes] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
        api.get("/suppliers"),
      ]);
      setProducts(productsRes.data || []);
      setCategories(categoriesRes.data || []);
      setSuppliers(suppliersRes.data || []);
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao carregar produtos."),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProductsData();
  }, []);

  function openCreateDialog() {
    setEditingId(null);
    setFormData({
      ...INITIAL_FORM,
      category_id: categories[0] ? String(categories[0].id) : "",
      supplier_id: suppliers[0] ? String(suppliers[0].id) : "",
    });
    setDialogOpen(true);
  }

  function openEditDialog(product) {
    setEditingId(product.id);
    setFormData({
      name: product.name || "",
      description: product.description || "",
      sku: product.sku || "",
      price: String(product.price ?? ""),
      quantity: String(product.quantity ?? ""),
      category_id: String(product.category_id ?? ""),
      supplier_id: String(product.supplier_id ?? ""),
    });
    setDialogOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!formData.category_id || !formData.supplier_id) {
      setFeedback({
        message: "Cadastre e selecione uma categoria e um fornecedor antes de salvar o produto.",
        type: "error",
      });
      return;
    }

    setSaving(true);
    const payload = {
      name: formData.name,
      description: formData.description,
      sku: formData.sku,
      price: Number(formData.price),
      quantity: Number(formData.quantity),
      category_id: Number(formData.category_id),
      supplier_id: Number(formData.supplier_id),
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        setFeedback({ message: "Produto atualizado com sucesso.", type: "success" });
      } else {
        await api.post("/products", payload);
        setFeedback({ message: "Produto criado com sucesso.", type: "success" });
      }
      setDialogOpen(false);
      await fetchProductsData();
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao salvar produto."),
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    const confirmed = window.confirm(`Deseja excluir o produto "${product.name}"?`);
    if (!confirmed) return;

    try {
      await api.delete(`/products/${product.id}`);
      setFeedback({ message: "Produto removido com sucesso.", type: "success" });
      await fetchProductsData();
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao excluir produto."),
        type: "error",
      });
    }
  }

  const categoryMap = Object.fromEntries(categories.map((item) => [item.id, item.name]));
  const supplierMap = Object.fromEntries(suppliers.map((item) => [item.id, item.company_name]));

  const filteredProducts = products.filter((item) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      item.name?.toLowerCase().includes(query) ||
      item.sku?.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query);
    const matchesCategory =
      selectedCategory === "all" || String(item.category_id) === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const missingDependencies = categories.length === 0 || suppliers.length === 0;

  return (
    <section className="page_container products_page">
      <div className="page_header">
        <div className="title_area">
          <h1>Produtos</h1>
          <p>Gerencie o catálogo de produtos, preços, SKU e quantidade em estoque.</p>
        </div>
        <div className="header_actions">
          <Button onClick={openCreateDialog}>
            <i className="bi bi-plus-lg"></i>
            <span>Novo Produto</span>
          </Button>
        </div>
      </div>

      <FeedbackBanner
        message={feedback.message}
        type={feedback.type}
        onClose={() => setFeedback({ message: "", type: "error" })}
      />

      <div className="filters_bar">
        <div className="search_box">
          <Input
            placeholder="Buscar por nome, SKU ou descrição..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="filter_controls">
          <div className="select_filter">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrar por categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as categorias</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={String(category.id)}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <span className="count_badge">{filteredProducts.length} produto(s)</span>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>Produto</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Fornecedor</TableHead>
                <TableHead>Preço</TableHead>
                <TableHead>Qtd.</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="empty_cell">
                    Carregando produtos...
                  </TableCell>
                </TableRow>
              ) : filteredProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="empty_cell">
                    Nenhum produto encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                filteredProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-mono text-xs">{product.sku}</TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>
                      {categoryMap[product.category_id] || `#${product.category_id}`}
                    </TableCell>
                    <TableCell>
                      {supplierMap[product.supplier_id] || `#${product.supplier_id}`}
                    </TableCell>
                    <TableCell>{formatCurrency(product.price)}</TableCell>
                    <TableCell>
                      <Badge variant={Number(product.quantity) <= 10 ? "destructive" : "success"}>
                        {product.quantity} un.
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="table_actions">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(product)}
                        >
                          <i className="bi bi-pencil"></i>
                          <span>Editar</span>
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(product)}
                        >
                          <i className="bi bi-trash"></i>
                          <span>Excluir</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar Produto" : "Novo Produto"}</DialogTitle>
            <DialogDescription>Preencha as informações do produto abaixo.</DialogDescription>
          </DialogHeader>

          {missingDependencies && (
            <p className="helper_notice">
              Para cadastrar um produto, é necessário ter ao menos uma categoria e um fornecedor
              cadastrados.
            </p>
          )}

          <form className="form_fields" onSubmit={handleSubmit}>
            <div className="field_row">
              <div className="field_group">
                <Label htmlFor="product_name">Nome</Label>
                <Input
                  id="product_name"
                  required
                  placeholder="Ex.: Teclado Mecânico"
                  value={formData.name}
                  onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                />
              </div>

              <div className="field_group">
                <Label htmlFor="product_sku">SKU (até 8 caracteres)</Label>
                <Input
                  id="product_sku"
                  required
                  maxLength={8}
                  placeholder="TEC0001"
                  value={formData.sku}
                  onChange={(event) => setFormData({ ...formData, sku: event.target.value })}
                />
              </div>
            </div>

            <div className="field_group">
              <Label htmlFor="product_description">Descrição</Label>
              <Textarea
                id="product_description"
                required
                placeholder="Detalhes técnicos do produto"
                value={formData.description}
                onChange={(event) =>
                  setFormData({ ...formData, description: event.target.value })
                }
              />
            </div>

            <div className="field_row">
              <div className="field_group">
                <Label htmlFor="product_price">Preço (R$)</Label>
                <Input
                  id="product_price"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  placeholder="0.00"
                  value={formData.price}
                  onChange={(event) => setFormData({ ...formData, price: event.target.value })}
                />
              </div>

              <div className="field_group">
                <Label htmlFor="product_quantity">Quantidade</Label>
                <Input
                  id="product_quantity"
                  type="number"
                  min="0"
                  required
                  placeholder="0"
                  value={formData.quantity}
                  onChange={(event) => setFormData({ ...formData, quantity: event.target.value })}
                />
              </div>
            </div>

            <div className="field_row">
              <div className="field_group">
                <Label>Categoria</Label>
                <Select
                  value={formData.category_id}
                  onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={String(category.id)}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="field_group">
                <Label>Fornecedor</Label>
                <Select
                  value={formData.supplier_id}
                  onValueChange={(value) => setFormData({ ...formData, supplier_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um fornecedor" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((supplier) => (
                      <SelectItem key={supplier.id} value={String(supplier.id)}>
                        {supplier.company_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving || missingDependencies}>
                {saving ? "Salvando..." : editingId ? "Salvar Alterações" : "Criar Produto"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
