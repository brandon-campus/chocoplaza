-- El nombre correcto es "Chocó Plaza": se corrige en los mensajes de error que ve el usuario.
-- Se parte de la definición vigente de cada función, así no cambia nada más (ni sus permisos).
do $$
declare
  f regprocedure;
begin
  foreach f in array array['public.guard_business()', 'public.guard_courier()', 'public.guard_story()']::regprocedure[] loop
    execute replace(pg_get_functiondef(f), 'Choco Plaza', 'Chocó Plaza');
  end loop;
end $$;
