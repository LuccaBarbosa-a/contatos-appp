# 📇 Contatos App - Angular Júnior

## 🚀 Desafio Prático - Desenvolvedor(a) Angular Júnior

Aplicação SPA em Angular para gerenciar contatos (CRUD completo) consumindo uma API mockada via JSON Server.  
Permite listar, buscar, ordenar, criar, editar e excluir contatos, com paginação simples e feedback ao usuário.

---

## 📌 Funcionalidades

- ✅ Listar contatos com **nome, email, telefone e empresa**  
- 🔍 Buscar por nome ou email  
- ↕️ Ordenar por nome ou email (asc/desc)  
- 📑 Paginação simples (client-side ou server-side)  
- ✏️ Criar e editar contato via formulário reativo  
- ✔️ Validação em campos obrigatórios (name, email)  
- 🗑️ Exclusão com confirmação  
- 🔔 Feedback ao salvar, editar ou excluir (Snackbar/Alert)  

---

## 🛠️ Requisitos Técnicos

- Angular **15+**  
- Roteamento: `/contacts`, `/contacts/new`, `/contacts/:id/edit`  
- Serviço com **HttpClient** para consumir API  
- Formulário reativo com validações básicas  
- Tratamento de erros com `catchError`  
- Tipagem forte com **interfaces**  
- Estilização simples com **Angular Material**  

---

## 🧪 Testes

- 1 teste unitário para **serviço** usando `HttpTestingController`  
- 1 teste unitário para **componente de formulário**  

---

## ⚙️ Como rodar o projeto

### 1. Clonar o repositório

```bash
git clone https://github.com/seu-usuario/contatos-app.git
cd contatos-app
