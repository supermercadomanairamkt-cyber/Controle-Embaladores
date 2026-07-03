# Controle de Embaladores - Netlify + Supabase

## 1. Criar o banco no Supabase

1. Acesse o Supabase e crie um projeto.
2. Abra **SQL Editor**.
3. Copie tudo do arquivo `supabase.sql`.
4. Clique em **Run**.

## 2. Colocar as chaves do Supabase no projeto

1. No Supabase, vá em **Project Settings > API**.
2. Copie a **Project URL**.
3. Copie a chave **anon public**.
4. Abra o arquivo `config.js`.
5. Troque:

```js
window.SUPABASE_URL = "COLE_AQUI_A_URL_DO_SUPABASE";
window.SUPABASE_ANON_KEY = "COLE_AQUI_A_CHAVE_ANON_PUBLIC";
```

pelos seus dados reais.

## 3. Hospedar no Netlify

Opção simples:

1. Entre no Netlify.
2. Clique em **Add new site**.
3. Escolha **Deploy manually**.
4. Arraste a pasta do projeto para o Netlify.

## 4. Como usar

- Cadastre os embaladores pelo código e nome.
- Bipe/digite o código e clique em **Registrar**.
- Se o embalador ainda não tiver entrega aberta, o sistema registra a saída.
- Se já tiver entrega aberta, o sistema registra o retorno e salva o tempo no histórico.

