import "./categories.scss";
import { useEffect, useState } from "react";
import api from "@/api/api.js";
import FeedbackBanner from "@/components/feedbackBanner/feedbackBanner.jsx";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { extractErrorMessage } from "@/lib/formatters.js";

const INITIAL_FORM = {
  name: "",
  description: "",
};

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [feedback, setFeedback] = useState({ message: "", type: "error" });

  async function fetchCategories() {
    setLoading(true);
    try {
      const response = await api.get("/categories");
      setCategories(response.data || []);
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao buscar categorias."),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCategories();
  }, []);

  function openCreateDialog() {
    setEditingId(null);
    setFormData(INITIAL_FORM);
    setDialogOpen(true);
  }

  function openEditDialog(category) {
    setEditingId(category.id);
    setFormData({
      name: category.name || "",
      description: category.description || "",
    });
    setDialogOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, formData);
        setFeedback({ message: "Categoria atualizada com sucesso.", type: "success" });
      } else {
        await api.post("/categories", formData);
        setFeedback({ message: "Categoria criada com sucesso.", type: "success" });
      }
      setDialogOpen(false);
      await fetchCategories();
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao salvar categoria."),
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category) {
    const confirmed = window.confirm(`Deseja excluir a categoria "${category.name}"?`);
    if (!confirmed) return;

    try {
      await api.delete(`/categories/${category.id}`);
      setFeedback({ message: "Categoria removida com sucesso.", type: "success" });
      await fetchCategories();
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao excluir categoria."),
        type: "error",
      });
    }
  }

  const filteredCategories = categories.filter((item) => {
    const query = searchTerm.toLowerCase();
    return (
      item.name?.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query)
    );
  });

  return (
    <section className="page_container categories_page">
      <div className="page_header">
        <div className="title_area">
          <h1>Categorias</h1>
          <p>Crie, edite e organize as categorias usadas nos produtos.</p>
        </div>
        <div className="header_actions">
          <Button onClick={openCreateDialog}>
            <i className="bi bi-plus-lg"></i>
            <span>Nova Categoria</span>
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
            placeholder="Buscar por nome ou descrição..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
        <span className="count_badge">{filteredCategories.length} categoria(s)</span>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="empty_cell">
                    Carregando categorias...
                  </TableCell>
                </TableRow>
              ) : filteredCategories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="empty_cell">
                    Nenhuma categoria encontrada.
                  </TableCell>
                </TableRow>
              ) : (
                filteredCategories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>#{category.id}</TableCell>
                    <TableCell className="font-medium">{category.name}</TableCell>
                    <TableCell>{category.description || "-"}</TableCell>
                    <TableCell>
                      <div className="table_actions">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(category)}
                        >
                          <i className="bi bi-pencil"></i>
                          <span>Editar</span>
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(category)}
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
            <DialogTitle>{editingId ? "Editar Categoria" : "Nova Categoria"}</DialogTitle>
            <DialogDescription>Preencha os dados da categoria abaixo.</DialogDescription>
          </DialogHeader>

          <form className="form_fields" onSubmit={handleSubmit}>
            <div className="field_group">
              <Label htmlFor="category_name">Nome</Label>
              <Input
                id="category_name"
                required
                placeholder="Ex.: Eletrônicos"
                value={formData.name}
                onChange={(event) => setFormData({ ...formData, name: event.target.value })}
              />
            </div>

            <div className="field_group">
              <Label htmlFor="category_description">Descrição</Label>
              <Textarea
                id="category_description"
                placeholder="Descrição opcional da categoria"
                value={formData.description}
                onChange={(event) => setFormData({ ...formData, description: event.target.value })}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Salvando..." : editingId ? "Salvar Alterações" : "Criar Categoria"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
