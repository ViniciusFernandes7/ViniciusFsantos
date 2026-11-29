# Portfólio

Projeto de portfólio escolar feito com React, Vite e uma API simples em Express.

## Configurar o acesso

1. Faça uma cópia do arquivo `.env.example` e dê o nome `.env`.
2. Abra o arquivo `.env` e preencha `LOGIN_USUARIO` e `LOGIN_SENHA` com seus dados de acesso.
3. Não envie o arquivo `.env` ao GitHub. Ele já está protegido pelo `.gitignore`.

O portfólio pode ser visualizado por qualquer pessoa, sem login. O botão **LOGIN ADMIN** abre o acesso administrativo; depois de entrar, você pode adicionar, editar e excluir atividades. A consulta das atividades é pública, mas as alterações exigem login. A sessão dura até 8 horas ou até você sair. Ao reiniciar o servidor, será necessário entrar novamente.

## Como executar

Dentro da pasta `PortFolio`, instale as dependências:

```bash
npm install
```

Inicie o site e a API juntos:

```bash
npm run dev
```

- Site: http://localhost:5173
- API: http://localhost:3001
- Verificar API: http://localhost:3001/api/health

As atividades e as imagens ficam salvas em `server/data/activities.json`. O servidor cria uma cópia de segurança em `activities.json.bak` antes de cada gravação. As imagens aceitas são JPG, PNG e WEBP, com até 2 MB.

## Organização do backend

- `server/models`: leitura e gravação das atividades.
- `server/controllers`: regras e respostas da API.
- `server/routes`: caminhos das requisições.
- `server/data`: arquivo com as atividades.
- `server/server.js`: inicialização do servidor.

## Rotas para testar no Postman

Todas as rotas começam com `http://localhost:3001/api`.

| Método | Rota | Função |
| --- | --- | --- |
| GET | `/health` | Verificar se a API está funcionando |
| GET | `/activities` | Listar atividades |
| GET | `/activities/:id` | Buscar uma atividade |
| POST | `/activities` | Cadastrar atividade |
| PUT | `/activities/:id` | Atualizar todos os campos |
| PATCH | `/activities/:id` | Atualizar alguns campos |
| DELETE | `/activities/:id` | Excluir atividade |

Também é possível filtrar a lista:
- `GET /activities?area=SESI`
- `GET /activities?area=SENAI`
- `GET /activities?search=matematica`

## Exemplo de cadastro (POST)

Envie o corpo como JSON:

```json
{
  "title": "Projeto de matemática",
  "description": "Atividade do segundo bimestre.",
  "subject": "Matemática",
  "area": "SESI",
  "image": "data:image/png;base64,..."
}
```

Para atualizar com PUT, envie os mesmos campos. Para PATCH, envie somente os campos que deseja alterar.

A área deve ser `SESI` ou `SENAI`. O cadastro cria automaticamente o ID e a data. A atualização registra a data de edição.
