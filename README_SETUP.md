# Configuração do Projeto Escola Moringa

## ⚠️ IMPORTANTE: Configurar Variáveis de Ambiente

O projeto precisa de um arquivo `.env` na raiz do projeto com as credenciais do Supabase.

### Como criar o arquivo .env

1. Crie um arquivo chamado `.env` na raiz do projeto
2. Adicione as seguintes variáveis:

```env
VITE_SUPABASE_URL=https://ypsrkronupcrgsdkgcic.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlwc3Jrcm9udXBjcmdzZGtnY2ljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY4NTI1OTIsImV4cCI6MjA3MjQyODU5Mn0.rrn65-g2e41lvyw4XoFLF5SC3vh30PV7DkalHRJQVg8
```

### ⚠️ Problema Identificado

Os erros 406 e 422 que você está vendo são porque o aplicativo está tentando acessar o projeto antigo do Lovable (`yvatsgnzujfsdmpqfewe.supabase.co`) em vez do projeto real (`ypsrkronupcrgsdkgcic.supabase.co`).

**Por isso o usuário `vitinhos862@gmail.com` não aparece no banco real** - ele foi criado no projeto antigo do Lovable!

### Solução

1. Crie o arquivo `.env` com as variáveis acima
2. **Reinicie o servidor de desenvolvimento** (pare e inicie novamente com `npm run dev`)
3. Se ainda estiver usando sessão do projeto antigo, limpe o localStorage do navegador

### Limpar localStorage (se necessário)

No console do navegador, execute:
```javascript
localStorage.clear();
location.reload();
```

