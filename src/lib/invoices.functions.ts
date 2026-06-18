import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const ItemSchema = z.object({
  id: z.string().optional().nullable(),
  product_name: z.string().trim().min(1).max(300),
  quantity: z.number().min(0).max(10000),
  unit_price: z.number().min(0).max(10_000_000),
  vat_rate: z.number().min(0).max(100),
});

const InvoiceSchema = z.object({
  id: z.string().uuid().optional().nullable(),
  order_id: z.string().uuid().optional().nullable(),
  customer_name: z.string().trim().min(1).max(200),
  customer_email: z.string().trim().email().max(320).optional().nullable().or(z.literal("")),
  customer_phone: z.string().trim().max(50).optional().nullable(),
  customer_address: z.string().trim().max(300).optional().nullable(),
  customer_postal_code: z.string().trim().max(20).optional().nullable(),
  customer_city: z.string().trim().max(100).optional().nullable(),
  customer_country: z.string().trim().max(100).optional().nullable(),
  company_name: z.string().trim().max(200).optional().nullable(),
  company_kvk: z.string().trim().max(50).optional().nullable(),
  company_btw: z.string().trim().max(50).optional().nullable(),
  company_address: z.string().trim().max(300).optional().nullable(),
  company_postal_code: z.string().trim().max(20).optional().nullable(),
  company_city: z.string().trim().max(100).optional().nullable(),
  company_country: z.string().trim().max(100).optional().nullable(),
  company_email: z.string().trim().max(320).optional().nullable(),
  company_phone: z.string().trim().max(50).optional().nullable(),
  company_logo_url: z.string().trim().max(1000).optional().nullable(),
  status: z.enum(["concept", "verzonden", "betaald", "geannuleerd"]),
  issue_date: z.string().min(8).max(20),
  due_date: z.string().min(8).max(20).optional().nullable(),
  payment_instructions: z.string().max(2000).optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  items: z.array(ItemSchema).min(1).max(200),
});

async function assertAdmin(context: any) {
  const { data: isAdmin } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (!isAdmin) throw new Error("Forbidden");
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export const saveInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => InvoiceSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Server-side calculations (trusted)
    let subtotal = 0;
    let vat_total = 0;
    const computedItems = data.items.map((it, idx) => {
      const lineNet = round2(it.quantity * it.unit_price);
      const lineVat = round2(lineNet * (it.vat_rate / 100));
      subtotal += lineNet;
      vat_total += lineVat;
      return {
        product_name: it.product_name,
        quantity: it.quantity,
        unit_price: it.unit_price,
        vat_rate: it.vat_rate,
        line_total: round2(lineNet + lineVat),
        position: idx,
      };
    });
    subtotal = round2(subtotal);
    vat_total = round2(vat_total);
    const total = round2(subtotal + vat_total);

    let invoiceId = data.id ?? null;
    let invoiceNumber: string | null = null;

    const baseRow = {
      order_id: data.order_id || null,
      customer_name: data.customer_name,
      customer_email: data.customer_email || null,
      customer_phone: data.customer_phone || null,
      customer_address: data.customer_address || null,
      customer_postal_code: data.customer_postal_code || null,
      customer_city: data.customer_city || null,
      customer_country: data.customer_country || null,
      company_name: data.company_name || null,
      company_kvk: data.company_kvk || null,
      company_btw: data.company_btw || null,
      company_address: data.company_address || null,
      company_postal_code: data.company_postal_code || null,
      company_city: data.company_city || null,
      company_country: data.company_country || null,
      company_email: data.company_email || null,
      company_phone: data.company_phone || null,
      company_logo_url: data.company_logo_url || null,
      status: data.status,
      issue_date: data.issue_date,
      due_date: data.due_date || null,
      payment_instructions: data.payment_instructions || null,
      notes: data.notes || null,
      subtotal,
      vat_total,
      total,
    };

    if (invoiceId) {
      const { error } = await supabaseAdmin
        .from("invoices")
        .update(baseRow)
        .eq("id", invoiceId);
      if (error) throw new Error(error.message);
      const { data: existing } = await supabaseAdmin
        .from("invoices")
        .select("invoice_number")
        .eq("id", invoiceId)
        .maybeSingle();
      invoiceNumber = existing?.invoice_number ?? null;
      await supabaseAdmin.from("invoice_items").delete().eq("invoice_id", invoiceId);
    } else {
      const { data: numResp, error: numErr } = await supabaseAdmin.rpc(
        "generate_invoice_number",
      );
      if (numErr) throw new Error(numErr.message);
      invoiceNumber = numResp as unknown as string;
      const { data: inserted, error } = await supabaseAdmin
        .from("invoices")
        .insert({ ...baseRow, invoice_number: invoiceNumber })
        .select("id")
        .single();
      if (error || !inserted) throw new Error(error?.message ?? "Insert failed");
      invoiceId = inserted.id;
    }

    const { error: itemsErr } = await supabaseAdmin
      .from("invoice_items")
      .insert(computedItems.map((c) => ({ ...c, invoice_id: invoiceId! })));
    if (itemsErr) throw new Error(itemsErr.message);

    return { id: invoiceId!, invoice_number: invoiceNumber!, subtotal, vat_total, total };
  });

export const deleteInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("invoices").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const duplicateInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: src, error } = await supabaseAdmin
      .from("invoices")
      .select("*, invoice_items(*)")
      .eq("id", data.id)
      .maybeSingle();
    if (error || !src) throw new Error(error?.message ?? "Niet gevonden");
    const { data: num, error: nErr } = await supabaseAdmin.rpc("generate_invoice_number");
    if (nErr) throw new Error(nErr.message);
    const { invoice_items, id: _id, invoice_number: _n, created_at, updated_at, ...rest } = src as any;
    const { data: ins, error: iErr } = await supabaseAdmin
      .from("invoices")
      .insert({
        ...rest,
        invoice_number: num,
        status: "concept",
        issue_date: new Date().toISOString().slice(0, 10),
      })
      .select("id")
      .single();
    if (iErr || !ins) throw new Error(iErr?.message ?? "Insert failed");
    if (Array.isArray(invoice_items) && invoice_items.length) {
      await supabaseAdmin.from("invoice_items").insert(
        invoice_items.map((it: any, idx: number) => ({
          invoice_id: ins.id,
          product_name: it.product_name,
          quantity: it.quantity,
          unit_price: it.unit_price,
          vat_rate: it.vat_rate,
          line_total: it.line_total,
          position: idx,
        })),
      );
    }
    return { id: ins.id, invoice_number: num as unknown as string };
  });

export const createInvoiceFromOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ order_id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("id", data.order_id)
      .maybeSingle();
    if (error || !order) throw new Error(error?.message ?? "Bestelling niet gevonden");

    const items = (Array.isArray(order.items) ? order.items : []) as any[];
    const VAT = 21;
    const computed = items.map((it, idx) => {
      const grossPerUnit = Number(it.price || 0);
      const unit_price = round2(grossPerUnit / (1 + VAT / 100));
      const quantity = Number(it.quantity || it.qty || 1);
      const lineNet = round2(quantity * unit_price);
      const lineVat = round2(lineNet * (VAT / 100));
      return {
        product_name: String(it.name || "Product"),
        quantity,
        unit_price,
        vat_rate: VAT,
        line_total: round2(lineNet + lineVat),
        position: idx,
      };
    });
    const subtotal = round2(computed.reduce((s, c) => s + c.quantity * c.unit_price, 0));
    const vat_total = round2(computed.reduce((s, c) => s + c.quantity * c.unit_price * (c.vat_rate / 100), 0));
    const total = round2(subtotal + vat_total);

    const { data: num, error: nErr } = await supabaseAdmin.rpc("generate_invoice_number");
    if (nErr) throw new Error(nErr.message);

    const { data: ins, error: iErr } = await supabaseAdmin
      .from("invoices")
      .insert({
        invoice_number: num as unknown as string,
        order_id: order.id,
        customer_name: order.customer_name,
        customer_email: order.customer_email,
        customer_phone: order.customer_phone,
        customer_address: order.billing_address,
        customer_postal_code: order.billing_postal_code,
        customer_city: order.billing_city,
        customer_country: order.billing_country,
        status: "concept",
        subtotal,
        vat_total,
        total,
        issue_date: new Date().toISOString().slice(0, 10),
      })
      .select("id")
      .single();
    if (iErr || !ins) throw new Error(iErr?.message ?? "Insert failed");
    if (computed.length) {
      await supabaseAdmin.from("invoice_items").insert(
        computed.map((c) => ({ ...c, invoice_id: ins.id })),
      );
    }
    return { id: ins.id, invoice_number: num as unknown as string };
  });
