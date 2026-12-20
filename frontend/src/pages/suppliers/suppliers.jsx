import "./suppliers.scss";
import { useEffect, useState } from "react";
import api from "@/api/api.js";
import FeedbackBanner from "@/components/feedbackBanner/feedbackBanner.jsx";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { extractErrorMessage } from "@/lib/formatters.js";

const INITIAL_FORM = {
  company_name: "",
  cnpj: "",
  email: "",
  phone: "",
  address: "",
};

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [feedback, setFeedback] = useState({ message: "", type: "error" });

  async function fetchSuppliers() {
    setLoading(true);
    try {
      const response = await api.get("/suppliers");
      setSuppliers(response.data || []);
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao buscar fornecedores."),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSuppliers();
  }, []);

  function openCreateDialog() {
    setEditingId(null);
    setFormData(INITIAL_FORM);
    setDialogOpen(true);
  }

  function openEditDialog(supplier) {
    setEditingId(supplier.id);
    setFormData({
      company_name: supplier.company_name || "",
      cnpj: supplier.cnpj || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
    });
    setDialogOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/suppliers/${editingId}`, formData);
        setFeedback({ message: "Fornecedor atualizado com sucesso.", type: "success" });
      } else {
        await api.post("/suppliers", formData);
        setFeedback({ message: "Fornecedor criado com sucesso.", type: "success" });
      }
      setDialogOpen(false);
      await fetchSuppliers();
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao salvar fornecedor."),
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(supplier) {
    const confirmed = window.confirm(
      `Deseja excluir o fornecedor "${supplier.company_name}"?`,
    );
    if (!confirmed) return;

    try {
      await api.delete(`/suppliers/${supplier.id}`);
      setFeedback({ message: "Fornecedor removido com sucesso.", type: "success" });
      await fetchSuppliers();
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao excluir fornecedor."),
        type: "error",
      });
    }
  }

  const filteredSuppliers = suppliers.filter((item) => {
    const query = searchTerm.toLowerCase();
    return (
      item.company_name?.toLowerCase().includes(query) ||
      item.cnpj?.toLowerCase().includes(query) ||
      item.email?.toLowerCase().includes(query)
    );
  });

  return (
    <section className="page_container suppliers_page">
      <div className="page_header">
        <div className="title_area">
          <h1>Fornecedores</h1>
          <p>Cadastre e mantenha os dados de contato dos fornecedores.</p>
        </div>
        <div className="header_actions">
          <Button onClick={openCreateDialog}>
            <i className="bi bi-plus-lg"></i>
            <span>Novo Fornecedor</span>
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
            placeholder="Buscar por empresa, CNPJ ou e-mail..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
        <span className="count_badge">{filteredSuppliers.length} fornecedor(es)</span>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Empresa</TableHead>
                <TableHead>CNPJ</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>Endereço</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="empty_cell">
                    Carregando fornecedores...
                  </TableCell>
                </TableRow>
              ) : filteredSuppliers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="empty_cell">
                    Nenhum fornecedor encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                filteredSuppliers.map((supplier) => (
                  <TableRow key={supplier.id}>
                    <TableCell>#{supplier.id}</TableCell>
                    <TableCell className="font-medium">{supplier.company_name}</TableCell>
                    <TableCell>{supplier.cnpj}</TableCell>
                    <TableCell>{supplier.email}</TableCell>
                    <TableCell>{supplier.phone}</TableCell>
                    <TableCell>{supplier.address || "-"}</TableCell>
                    <TableCell>
                      <div className="table_actions">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(supplier)}
                        >
                          <i className="bi bi-pencil"></i>
                          <span>Editar</span>
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(supplier)}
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
            <DialogTitle>{editingId ? "Editar Fornecedor" : "Novo Fornecedor"}</DialogTitle>
            <DialogDescription>Informe os dados cadastrais do fornecedor.</DialogDescription>
          </DialogHeader>

          <form className="form_fields" onSubmit={handleSubmit}>
            <div className="field_group">
              <Label htmlFor="supplier_company">Razão social / Empresa</Label>
              <Input
                id="supplier_company"
                required
                placeholder="Ex.: Distribuidora Central Ltda"
                value={formData.company_name}
                onChange={(event) =>
                  setFormData({ ...formData, company_name: event.target.value })
                }
              />
            </div>

            <div className="field_row">
              <div className="field_group">
                <Label htmlFor="supplier_cnpj">CNPJ (somente números, até 14)</Label>
                <Input
                  id="supplier_cnpj"
                  required
                  maxLength={14}
                  placeholder="12345678000199"
                  value={formData.cnpj}
                  onChange={(event) => setFormData({ ...formData, cnpj: event.target.value })}
                />
              </div>

              <div className="field_group">
                <Label htmlFor="supplier_phone">Telefone (até 11 dígitos)</Label>
                <Input
                  id="supplier_phone"
                  required
                  maxLength={11}
                  placeholder="11999998888"
                  value={formData.phone}
                  onChange={(event) => setFormData({ ...formData, phone: event.target.value })}
                />
              </div>
            </div>

            <div className="field_group">
              <Label htmlFor="supplier_email">E-mail</Label>
              <Input
                id="supplier_email"
                type="email"
                required
                placeholder="contato@fornecedor.com"
                value={formData.email}
                onChange={(event) => setFormData({ ...formData, email: event.target.value })}
              />
            </div>

            <div className="field_group">
              <Label htmlFor="supplier_address">Endereço</Label>
              <Input
                id="supplier_address"
                placeholder="Rua, número, cidade"
                value={formData.address}
                onChange={(event) => setFormData({ ...formData, address: event.target.value })}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Salvando..." : editingId ? "Salvar Alterações" : "Criar Fornecedor"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
