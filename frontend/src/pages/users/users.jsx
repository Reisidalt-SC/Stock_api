import "./users.scss";
import { useEffect, useState } from "react";
import api from "@/api/api.js";
import FeedbackBanner from "@/components/feedbackBanner/feedbackBanner.jsx";
import { Badge } from "@/components/ui/badge";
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
  name: "",
  email: "",
  password: "",
  role: "employee",
};

const ROLE_LABELS = {
  admin: { label: "Administrador", variant: "default" },
  employee: { label: "Funcionário", variant: "secondary" },
};

export default function Users() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [feedback, setFeedback] = useState({ message: "", type: "error" });

  async function fetchUsers() {
    setLoading(true);
    try {
      const response = await api.get("/users");
      setUsers(response.data || []);
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao buscar usuários."),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  function openCreateDialog() {
    setEditingId(null);
    setFormData(INITIAL_FORM);
    setDialogOpen(true);
  }

  function openEditDialog(user) {
    setEditingId(user.id);
    setFormData({
      name: user.name || "",
      email: user.email || "",
      password: user.password || "",
      role: user.role || "employee",
    });
    setDialogOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/users/${editingId}`, formData);
        setFeedback({ message: "Usuário atualizado com sucesso.", type: "success" });
      } else {
        await api.post("/users", formData);
        setFeedback({ message: "Usuário criado com sucesso.", type: "success" });
      }
      setDialogOpen(false);
      await fetchUsers();
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao salvar usuário."),
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(user) {
    const confirmed = window.confirm(`Deseja excluir o usuário "${user.name}"?`);
    if (!confirmed) return;

    try {
      await api.delete(`/users/${user.id}`);
      setFeedback({ message: "Usuário removido com sucesso.", type: "success" });
      await fetchUsers();
    } catch (error) {
      setFeedback({
        message: extractErrorMessage(error, "Erro ao excluir usuário."),
        type: "error",
      });
    }
  }

  const filteredUsers = users.filter((item) => {
    const query = searchTerm.toLowerCase();
    return (
      item.name?.toLowerCase().includes(query) ||
      item.email?.toLowerCase().includes(query)
    );
  });

  return (
    <section className="page_container users_page">
      <div className="page_header">
        <div className="title_area">
          <h1>Usuários</h1>
          <p>Gerencie operadores e administradores que registram movimentações de estoque.</p>
        </div>
        <div className="header_actions">
          <Button onClick={openCreateDialog}>
            <i className="bi bi-plus-lg"></i>
            <span>Novo Usuário</span>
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
            placeholder="Buscar por nome ou e-mail..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
        <span className="count_badge">{filteredUsers.length} usuário(s)</span>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Perfil</TableHead>
                <TableHead>Cadastro</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="empty_cell">
                    Carregando usuários...
                  </TableCell>
                </TableRow>
              ) : filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="empty_cell">
                    Nenhum usuário encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => {
                  const roleConfig = ROLE_LABELS[user.role] || {
                    label: user.role,
                    variant: "secondary",
                  };
                  return (
                    <TableRow key={user.id}>
                      <TableCell>#{user.id}</TableCell>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge variant={roleConfig.variant}>{roleConfig.label}</Badge>
                      </TableCell>
                      <TableCell>{formatDate(user.creationDate || user.createdAt)}</TableCell>
                      <TableCell>
                        <div className="table_actions">
                          <Button variant="outline" size="sm" onClick={() => openEditDialog(user)}>
                            <i className="bi bi-pencil"></i>
                            <span>Editar</span>
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => handleDelete(user)}>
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
            <DialogTitle>{editingId ? "Editar Usuário" : "Novo Usuário"}</DialogTitle>
            <DialogDescription>Informe os dados de acesso do usuário (senha com até 8 caracteres).</DialogDescription>
          </DialogHeader>

          <form className="form_fields" onSubmit={handleSubmit}>
            <div className="field_group">
              <Label htmlFor="user_name">Nome completo</Label>
              <Input
                id="user_name"
                required
                placeholder="Ex.: Ana Silva"
                value={formData.name}
                onChange={(event) => setFormData({ ...formData, name: event.target.value })}
              />
            </div>

            <div className="field_group">
              <Label htmlFor="user_email">E-mail</Label>
              <Input
                id="user_email"
                type="email"
                required
                placeholder="ana@empresa.com"
                value={formData.email}
                onChange={(event) => setFormData({ ...formData, email: event.target.value })}
              />
            </div>

            <div className="field_row">
              <div className="field_group">
                <Label htmlFor="user_password">Senha (máx. 8 caracteres)</Label>
                <Input
                  id="user_password"
                  type="password"
                  required
                  maxLength={8}
                  placeholder="Até 8 caracteres"
                  value={formData.password}
                  onChange={(event) => setFormData({ ...formData, password: event.target.value })}
                />
              </div>

              <div className="field_group">
                <Label>Perfil</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) => setFormData({ ...formData, role: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o perfil" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employee">Funcionário</SelectItem>
                    <SelectItem value="admin">Administrador</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Salvando..." : editingId ? "Salvar Alterações" : "Criar Usuário"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
