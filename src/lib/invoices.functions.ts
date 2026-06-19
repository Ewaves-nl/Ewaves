import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const ItemSchema = z.object({
  product_id: z.string().uuid().optional().nullable(),
  product_name: z.string().trim().min(1).max(300),
  description: z.string().max(1000).optional().nullable(),
  quantity: z.number().min(0).max(100000),
  unit_price: z.number().min(0).max(10_000_000),
  vat_rate: z.number().min(0).max(100),
  discount_percent: z.number().min(0).max(100).default(0),
  discount_amount: z.number().min(0).max(10_000_000).default(0),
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
  status: z.enum(["concept", "verzonden", "betaald", "gedeeltelijk_betaald", "vervallen", "geannuleerd"]),
  issue_date: z.string().min(8).max(20),
  due_date: z.string().min(8).max(20).optional().nullable(),
  header_description: z.string().max(2000).optional().nullable(),
  payment_instructions: z.string().max(2000).optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  reverse_charge: z.boolean().default(false),
  invoice_discount_type: z.enum(["percent", "amount"]).default("percent"),
  invoice_discount_value: z.number().min(0).max(10_000_000).default(0),
  items: z.array(ItemSchema).min(1).max(500),
});

async function assertAdmin(context: any) {
  const { data: isAdmin } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (!isAdmin) throw new Error("Forbidden");
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Server-side trusted invoice math.
 *  - Per-line: percent discount first, then fixed amount, clamped at 0.
 *  - Invoice-level discount applied proportionally across line nets so VAT groups stay correct.
 *  - With reverse_charge: BTW = 0 op de factuur (totalen exclusief).
 */
export function computeInvoice(items: z.infer<typeof ItemSchema>[], opts: {
  reverse_charge: boolean;
  invoice_discount_type: "percent" | "amount";
  invoice_discount_value: number;
}) {
  // Stage 1: per-line net after line discount
  const stage1 = items.map((it, idx) => {
    const gross = it.quantity * it.unit_price;
    const afterPct = gross * (1 - (it.discount_percent || 0) / 100);
    const net = Math.max(0, afterPct - (it.discount_amount || 0));
    const lineDiscount = Math.max(0, gross - net);
    return { ...it, idx, gross, net, lineDiscount };
  });

  const stage1NetSum = stage1.reduce((s, l) => s + l.net, 0);

  // Stage 2: invoice-level discount, distributed proportionally
  let invoiceDiscount = 0;
  if (opts.invoice_discount_value > 0 && stage1NetSum > 0) {
    invoiceDiscount = opts.invoice_discount_type === "percent"
      ? stage1NetSum * (opts.invoice_discount_value / 100)
      : Math.min(stage1NetSum, opts.invoice_discount_value);
  }
  const factor = stage1NetSum > 0 ? (stage1NetSum - invoiceDiscount) / stage1NetSum : 1;

  let subtotal = 0;
  let vat_total = 0;
  let discount_total = 0;

  const computed = stage1.map((l) => {
    const finalNet = r2(l.net * factor);
    const lineVat = opts.reverse_charge ? 0 : r2(finalNet * (l.vat_rate / 100));
    const lineDiscountTotal = r2(l.lineDiscount + (l.net * (1 - factor)));
    subtotal += finalNet;
    vat_total += lineVat;
    discount_total += lineDiscountTotal;
    return {
      product_id: l.product_id ?? null,
      product_name: l.product_name,
      description: l.description ?? null,
      quantity: l.quantity,
      unit_price: l.unit_price,
      vat_rate: l.vat_rate,
      discount_percent: l.discount_percent || 0,
      discount_amount: l.discount_amount || 0,
      line_discount_total: lineDiscountTotal,
      line_total: r2(finalNet + lineVat),
      position: l.idx,
    };
  });

  subtotal = r2(subtotal);
  vat_total = r2(vat_total);
  discount_total = r2(discount_total);
  const total = r2(subtotal + vat_total);

  return { items: computed, subtotal, vat_total, discount_total, total };
}

export const saveInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => InvoiceSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const calc = computeInvoice(data.items, {
      reverse_charge: data.reverse_charge,
      invoice_discount_type: data.invoice_discount_type,
      invoice_discount_value: data.invoice_discount_value,
    });

    if (calc.total < 0) throw new Error("Eindtotaal mag niet negatief zijn");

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
      header_description: data.header_description || null,
      payment_instructions: data.payment_instructions || null,
      notes: data.notes || null,
      reverse_charge: data.reverse_charge,
      invoice_discount_type: data.invoice_discount_type,
      invoice_discount_value: data.invoice_discount_value,
      subtotal: calc.subtotal,
      vat_total: calc.vat_total,
      discount_total: calc.discount_total,
      total: calc.total,
    };

    if (invoiceId) {
      const { error } = await supabaseAdmin.from("invoices").update(baseRow).eq("id", invoiceId);
      if (error) throw new Error(error.message);
      const { data: existing } = await supabaseAdmin
        .from("invoices").select("invoice_number").eq("id", invoiceId).maybeSingle();
      invoiceNumber = existing?.invoice_number ?? null;
      await supabaseAdmin.from("invoice_items").delete().eq("invoice_id", invoiceId);
    } else {
      const { data: numResp, error: numErr } = await supabaseAdmin.rpc("generate_invoice_number");
      if (numErr) throw new Error(numErr.message);
      invoiceNumber = numResp as unknown as string;
      const { data: inserted, error } = await supabaseAdmin
        .from("invoices")
        .insert({ ...baseRow, invoice_number: invoiceNumber })
        .select("id").single();
      if (error || !inserted) throw new Error(error?.message ?? "Insert failed");
      invoiceId = inserted.id;
    }

    const { error: itemsErr } = await supabaseAdmin
      .from("invoice_items")
      .insert(calc.items.map((c) => ({ ...c, invoice_id: invoiceId! })));
    if (itemsErr) throw new Error(itemsErr.message);

    return {
      id: invoiceId!,
      invoice_number: invoiceNumber!,
      subtotal: calc.subtotal,
      vat_total: calc.vat_total,
      discount_total: calc.discount_total,
      total: calc.total,
    };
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
      .from("invoices").select("*, invoice_items(*)").eq("id", data.id).maybeSingle();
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
      .select("id").single();
    if (iErr || !ins) throw new Error(iErr?.message ?? "Insert failed");
    if (Array.isArray(invoice_items) && invoice_items.length) {
      await supabaseAdmin.from("invoice_items").insert(
        invoice_items.map((it: any, idx: number) => ({
          invoice_id: ins.id,
          product_id: it.product_id ?? null,
          product_name: it.product_name,
          description: it.description ?? null,
          quantity: it.quantity,
          unit_price: it.unit_price,
          vat_rate: it.vat_rate,
          discount_percent: it.discount_percent ?? 0,
          discount_amount: it.discount_amount ?? 0,
          line_discount_total: it.line_discount_total ?? 0,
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
      .from("orders").select("*").eq("id", data.order_id).maybeSingle();
    if (error || !order) throw new Error(error?.message ?? "Bestelling niet gevonden");

    const orderItems = (Array.isArray(order.items) ? order.items : []) as any[];
    const VAT = 21;
    const items = orderItems.map((it) => {
      const grossPerUnit = Number(it.price || 0);
      return {
        product_name: String(it.name || "Product"),
        description: it.variant ? String(it.variant) : null,
        quantity: Number(it.quantity || it.qty || 1),
        unit_price: r2(grossPerUnit / (1 + VAT / 100)),
        vat_rate: VAT,
        discount_percent: 0,
        discount_amount: 0,
      };
    });

    const calc = computeInvoice(items, {
      reverse_charge: false,
      invoice_discount_type: "percent",
      invoice_discount_value: 0,
    });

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
        subtotal: calc.subtotal,
        vat_total: calc.vat_total,
        discount_total: calc.discount_total,
        total: calc.total,
        issue_date: new Date().toISOString().slice(0, 10),
      })
      .select("id").single();
    if (iErr || !ins) throw new Error(iErr?.message ?? "Insert failed");
    if (calc.items.length) {
      await supabaseAdmin.from("invoice_items").insert(
        calc.items.map((c) => ({ ...c, invoice_id: ins.id })),
      );
    }
    return { id: ins.id, invoice_number: num as unknown as string };
  });
