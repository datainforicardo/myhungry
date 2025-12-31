-- TRIGGER DEFINITIVO PARA CORRIGIR O PROBLEMA DE EMAIL
-- Rode este script no seu SQL Editor do Supabase (EasyPanel)

-- 1. Cria a função que "carimba" o usuário como confirmado
create or replace function public.auto_confirm_user()
returns trigger as $$
begin
  -- Define a data de confirmação como "agora" (burlando o envio de email)
  new.email_confirmed_at = now();
  return new;
end;
$$ language plpgsql security definer;

-- 2. Cria o gatilho que dispara ANTES de salvar o usuário
drop trigger if exists on_auth_user_created_confirm on auth.users;
create trigger on_auth_user_created_confirm
  before insert on auth.users
  for each row execute procedure public.auto_confirm_user();
