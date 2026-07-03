-- Execute este SQL no Supabase em: SQL Editor > New query > Run

create table if not exists public.embaladores (
    codigo text primary key,
    nome text not null,
    criado_em timestamptz not null default now()
);

create table if not exists public.entregas (
    id uuid primary key default gen_random_uuid(),
    codigo text not null references public.embaladores(codigo) on update cascade,
    nome text not null,
    modalidade text not null,
    saida timestamptz not null,
    retorno timestamptz,
    tempo_segundos integer,
    criado_em timestamptz not null default now()
);

alter table public.embaladores enable row level security;
alter table public.entregas enable row level security;

-- Políticas abertas para uso simples com chave anon/public no site.
-- Para uso interno do supermercado, isso facilita o funcionamento no Netlify.
-- Se quiser login/senha depois, estas políticas podem ser trocadas por regras mais restritas.

drop policy if exists "Permitir leitura de embaladores" on public.embaladores;
drop policy if exists "Permitir cadastro de embaladores" on public.embaladores;
drop policy if exists "Permitir exclusao de embaladores" on public.embaladores;

drop policy if exists "Permitir leitura de entregas" on public.entregas;
drop policy if exists "Permitir cadastro de entregas" on public.entregas;
drop policy if exists "Permitir atualizacao de entregas" on public.entregas;

create policy "Permitir leitura de embaladores"
on public.embaladores for select
using (true);

create policy "Permitir cadastro de embaladores"
on public.embaladores for insert
with check (true);

create policy "Permitir exclusao de embaladores"
on public.embaladores for delete
using (true);

create policy "Permitir leitura de entregas"
on public.entregas for select
using (true);

create policy "Permitir cadastro de entregas"
on public.entregas for insert
with check (true);

create policy "Permitir atualizacao de entregas"
on public.entregas for update
using (true)
with check (true);

insert into public.embaladores (codigo, nome)
values
    ('0001', 'João'),
    ('0002', 'Pedro'),
    ('0003', 'Carlos')
on conflict (codigo) do nothing;
