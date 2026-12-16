-- Inventory by product + size
create table if not exists inventory (
  id uuid primary key default gen_random_uuid(),
  product_id text not null,
  size text,
  quantity int not null default 0 check (quantity >= 0),
  low_stock_threshold int not null default 5,
  updated_at timestamptz default now(),
  unique (product_id, size)
);

create table if not exists inventory_movements (
  id uuid primary key default gen_random_uuid(),
  inventory_id uuid references inventory(id) on delete cascade,
  product_id text not null,
  size text,
  change int not null,
  reason text not null, -- 'order', 'restock', 'return', 'adjustment'
  order_id uuid,
  note text,
  created_at timestamptz default now()
);

-- RLS: public read of stock, admin write (adjust policies later for real admin role)
alter table inventory enable row level security;
alter table inventory_movements enable row level security;

drop policy if exists "inventory readable" on inventory;
create policy "inventory readable" on inventory for select using (true);

drop policy if exists "inventory admin write" on inventory;
create policy "inventory admin write" on inventory for all using (auth.role() = 'authenticated');

drop policy if exists "movements readable" on inventory_movements;
create policy "movements readable" on inventory_movements for select using (true);

drop policy if exists "movements admin write" on inventory_movements;
create policy "movements admin write" on inventory_movements for all using (auth.role() = 'authenticated');

-- Helper: deduct stock (call from payment success)
create or replace function deduct_stock(
  p_product_id text,
  p_size text,
  p_qty int,
  p_order_id uuid
) returns void language plpgsql as $$
declare
  inv_id uuid;
  current_qty int;
begin
  select id, quantity into inv_id, current_qty
  from inventory
  where product_id = p_product_id and coalesce(size, '') = coalesce(p_size, '')
  for update;

  if inv_id is null then
    -- No row yet: treat as 0 and skip or create at 0
    return;
  end if;

  if current_qty < p_qty then
    raise exception 'Insufficient stock for % size %', p_product_id, p_size;
  end if;

  update inventory set quantity = quantity - p_qty, updated_at = now() where id = inv_id;

  insert into inventory_movements (inventory_id, product_id, size, change, reason, order_id)
  values (inv_id, p_product_id, p_size, -p_qty, 'order', p_order_id);
end;
$$;
