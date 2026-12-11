import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { calculateBalance, nextReward } from "@/lib/eco-rules";
import { products } from "@/data/catalog";

const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Informe seu nome.").max(100),
  businessName: z.string().trim().min(2, "Informe o nome do negócio.").max(120),
});

const purchaseSchema = z.object({
  supplierId: z.string().uuid(),
  invoiceNumber: z.string().trim().max(100),
  amount: z.number().positive().max(10000000),
  purchasedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  proofPath: z.string().trim().min(3).max(500),
});

const couponSchema = z.object({
  supplierId: z.string().uuid(),
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().max(500),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.number().positive().max(1000000),
  sealsRequired: z.number().int().positive().max(1000000),
  validUntil: z.string().datetime(),
  minimumPurchase: z.number().nonnegative().max(10000000).nullable(),
  usageLimit: z.number().int().positive().max(1000000).nullable(),
  terms: z.string().trim().max(1000),
}).refine((value) => value.discountType !== "percentage" || value.discountValue <= 100, {
  message: "O desconto percentual não pode passar de 100%.",
});

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Serviço temporariamente indisponível.");
  const customFetch: typeof fetch = (input, init) => {
    const headers = new Headers(typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined);
    if (init?.headers) new Headers(init.headers).forEach((value, name) => headers.set(name, value));
    if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
    headers.set("apikey", key);
    return fetch(input, { ...init, headers });
  };
  return createClient<Database>(url, key, {
    global: { fetch: customFetch },
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

async function requireAdmin(supabase: DatabaseClient, userId: string) {
  const { data } = await supabase.from("user_roles").select("id").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (!data) throw new Error("Acesso de administrador exigido.");
}

type DatabaseClient = ReturnType<typeof createClient<Database>>;

export const claimAdminInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("claim_admin_invite");
    if (error) throw new Error("Não foi possível verificar seu convite.");
    return { claimed: Boolean(data) };
  });

export const claimSupplierInvites = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("claim_supplier_invites");
    if (error) throw new Error("Não foi possível verificar seus convites de fornecedor.");
    return { claimed: Number(data ?? 0) };
  });

export const getAccount = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [profile, roles, memberships] = await Promise.all([
      context.supabase.from("profiles").select("id, full_name, business_name").eq("id", context.userId).single(),
      context.supabase.from("user_roles").select("role").eq("user_id", context.userId),
      context.supabase.from("supplier_members").select("supplier_id, partner_suppliers(name, slug, club_status)").eq("user_id", context.userId),
    ]);
    if (profile.error) throw new Error("Não foi possível carregar seu perfil.");
    return {
      profile: profile.data,
      roles: (roles.data ?? []).map((item) => item.role),
      memberships: memberships.data ?? [],
    };
  });

export const updateProfile = createServerFn({ method: "POST" })
  .inputValidator(profileSchema)
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("profiles").update({ full_name: data.fullName, business_name: data.businessName }).eq("id", context.userId);
    if (error) throw new Error("Não foi possível salvar seu perfil.");
    return { ok: true };
  });

export const getPublicClub = createServerFn({ method: "GET" }).handler(async () => {
  const client = publicClient();
  const [suppliers, coupons, rules, badges] = await Promise.all([
    client.from("partner_suppliers").select("id, slug, name, club_status").eq("club_status", "approved").eq("is_visible", true),
    client.from("coupons").select("id, title, description, discount_type, discount_value, seals_required, valid_until, minimum_purchase, terms, partner_suppliers(name, slug, club_status)").eq("status", "approved").gt("valid_until", new Date().toISOString()),
    client.from("eco_rules").select("points_per_purchase, recurrence_bonus").eq("id", true).single(),
    client.from("badge_definitions").select("id, name, description, criteria, sort_order").order("sort_order"),
  ]);
  return {
    suppliers: suppliers.data ?? [],
    coupons: (coupons.data ?? []).filter((coupon) => coupon.partner_suppliers?.club_status !== "suspended"),
    rules: rules.data ?? { points_per_purchase: 10, recurrence_bonus: 0 },
    badges: badges.data ?? [],
  };
});

export const getWallet = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const userId = context.userId;
    const [profile, movements, purchases, coupons, redemptions, badges, earnedBadges, orders, rules, participatingSuppliers] = await Promise.all([
      context.supabase.from("profiles").select("id, full_name, business_name").eq("id", userId).single(),
      context.supabase.from("eco_transactions").select("id, amount, kind, description, created_at").eq("user_id", userId).order("created_at", { ascending: false }),
      context.supabase.from("purchases").select("id, amount, purchased_at, status, review_note, invoice_number, created_at, partner_suppliers(name, slug)").eq("user_id", userId).order("created_at", { ascending: false }),
      context.supabase.from("coupons").select("id, title, description, discount_type, discount_value, seals_required, valid_until, minimum_purchase, terms, partner_suppliers(name, slug, club_status)").eq("status", "approved").gt("valid_until", new Date().toISOString()),
      context.supabase.from("coupon_redemptions").select("id, code, seals_spent, status, redeemed_at, used_at, discount_amount, coupons(title, discount_type, discount_value, valid_until, partner_suppliers(name))").eq("user_id", userId).order("redeemed_at", { ascending: false }),
      context.supabase.from("badge_definitions").select("id, name, description, criteria, sort_order").order("sort_order"),
      context.supabase.from("user_badges").select("badge_id, status, awarded_at").eq("user_id", userId),
      context.supabase.from("orders").select("id, order_number, kind, status, notes, total, created_at, partner_suppliers(name, slug), order_items(product_name, quantity, unit_price, package_label)").eq("user_id", userId).order("created_at", { ascending: false }),
      context.supabase.from("eco_rules").select("points_per_purchase, recurrence_bonus").eq("id", true).single(),
      context.supabase.from("partner_suppliers").select("id, name, slug").eq("club_status", "approved").eq("is_visible", true).order("name"),
    ]);
    const amounts = (movements.data ?? []).map((item) => item.amount);
    const balance = calculateBalance(amounts);
    const availableCoupons = (coupons.data ?? []).filter((coupon) => coupon.partner_suppliers?.club_status === "approved");
    return {
      profile: profile.data,
      balance,
      earned: amounts.filter((value) => value > 0).reduce((sum, value) => sum + value, 0),
      spent: Math.abs(amounts.filter((value) => value < 0).reduce((sum, value) => sum + value, 0)),
      nextReward: nextReward(balance, availableCoupons),
      movements: movements.data ?? [],
      purchases: purchases.data ?? [],
      coupons: availableCoupons,
      redemptions: redemptions.data ?? [],
      badges: (badges.data ?? []).map((badge) => ({ ...badge, earned: (earnedBadges.data ?? []).some((earned) => earned.badge_id === badge.id && earned.status === "earned") })),
      orders: orders.data ?? [],
      rules: rules.data ?? { points_per_purchase: 10, recurrence_bonus: 0 },
      participatingSuppliers: participatingSuppliers.data ?? [],
    };
  });

export const submitPurchase = createServerFn({ method: "POST" })
  .inputValidator(purchaseSchema)
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    if (!data.proofPath.startsWith(`${context.userId}/`)) throw new Error("Comprovante inválido.");
    if (!/\.(pdf|jpe?g|png|webp)$/i.test(data.proofPath)) throw new Error("Formato de comprovante inválido.");
    const purchaseDate = new Date(`${data.purchasedAt}T23:59:59Z`);
    if (Number.isNaN(purchaseDate.getTime()) || purchaseDate.getTime() > Date.now()) throw new Error("A data da compra não pode estar no futuro.");
    const { data: supplier } = await context.supabase.from("partner_suppliers").select("id").eq("id", data.supplierId).eq("club_status", "approved").single();
    if (!supplier) throw new Error("Este fornecedor ainda não participa do clube.");
    const { data: purchase, error } = await context.supabase.from("purchases").insert({
      user_id: context.userId,
      supplier_id: data.supplierId,
      invoice_number: data.invoiceNumber || null,
      amount: data.amount,
      purchased_at: data.purchasedAt,
      proof_path: data.proofPath,
    }).select("id").single();
    if (error) throw new Error("Não foi possível enviar a compra para validação.");
    return { id: purchase.id };
  });

export const redeemCoupon = createServerFn({ method: "POST" })
  .inputValidator(z.object({ couponId: z.string().uuid() }))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const { data: result, error } = await context.supabase.rpc("redeem_coupon", { p_coupon_id: data.couponId });
    if (error) throw new Error(error.message || "Não foi possível resgatar o benefício.");
    return result;
  });

export const reviewPurchase = createServerFn({ method: "POST" })
  .inputValidator(z.object({ purchaseId: z.string().uuid(), approve: z.boolean(), note: z.string().trim().max(500) }))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const { data: result, error } = await context.supabase.rpc("review_purchase", { p_purchase_id: data.purchaseId, p_approve: data.approve, p_note: data.note });
    if (error) throw new Error(error.message || "Não foi possível analisar a compra.");
    return result;
  });

export const reviewCoupon = createServerFn({ method: "POST" })
  .inputValidator(z.object({ couponId: z.string().uuid(), approve: z.boolean() }))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc("review_coupon", { p_coupon_id: data.couponId, p_approve: data.approve });
    if (error) throw new Error(error.message || "Não foi possível revisar o cupom.");
    return { ok: true };
  });

export const useRedemption = createServerFn({ method: "POST" })
  .inputValidator(z.object({ redemptionId: z.string().uuid() }))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc("use_redemption", { p_redemption_id: data.redemptionId });
    if (error) throw new Error(error.message || "Não foi possível marcar o cupom como utilizado.");
    return { ok: true };
  });

export const getProofUrl = createServerFn({ method: "GET" })
  .inputValidator(z.object({ purchaseId: z.string().uuid() }))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const { data: purchase } = await context.supabase.from("purchases").select("proof_path").eq("id", data.purchaseId).single();
    if (!purchase) throw new Error("Comprovante não encontrado.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signed, error } = await supabaseAdmin.storage.from("purchase-proofs").createSignedUrl(purchase.proof_path, 300);
    if (error) throw new Error("Não foi possível abrir o comprovante.");
    return { url: signed.signedUrl };
  });

export const submitOrder = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    kind: z.enum(["quote", "purchase"]),
    notes: z.string().trim().max(1000),
    items: z.array(z.object({ productId: z.string().min(1).max(120), quantity: z.number().int().positive().max(100000) })).min(1).max(100),
  }))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const selected = data.items.map((item) => {
      const product = products.find((candidate) => candidate.id === item.productId);
      if (!product) throw new Error("Um produto do carrinho não está mais disponível.");
      return { ...item, product };
    });
    const supplierSlugs = [...new Set(selected.map((item) => item.product.supplierId))];
    const { data: supplierRows } = await context.supabase.from("partner_suppliers").select("id, slug").in("slug", supplierSlugs);
    if ((supplierRows?.length ?? 0) !== supplierSlugs.length) throw new Error("Não foi possível identificar todos os fornecedores.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const orderNumbers: number[] = [];
    for (const slug of supplierSlugs) {
      const supplier = supplierRows?.find((row) => row.slug === slug);
      if (!supplier) throw new Error("Fornecedor não encontrado.");
      const group = selected.filter((item) => item.product.supplierId === slug);
      const allPriced = group.every((item) => item.product.packagePrice !== null && item.product.packagePrice !== undefined);
      const total = allPriced ? group.reduce((sum, item) => sum + (item.product.packagePrice ?? 0) * item.quantity, 0) : null;
      const { data: order, error } = await supabaseAdmin.from("orders").insert({ user_id: context.userId, supplier_id: supplier.id, kind: data.kind, notes: data.notes, total }).select("id, order_number").single();
      if (error) throw new Error("Não foi possível registrar seu pedido.");
      const { error: itemError } = await supabaseAdmin.from("order_items").insert(group.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        unit_price: item.product.packagePrice ?? null,
        package_label: item.product.packageLabel ?? "Pacote",
      })));
      if (itemError) {
        await supabaseAdmin.from("orders").delete().eq("id", order.id);
        throw new Error("Não foi possível registrar os itens do pedido.");
      }
      orderNumbers.push(order.order_number);
    }
    return { orderNumbers };
  });

export const getSupplierDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: memberships } = await context.supabase.from("supplier_members").select("supplier_id, partner_suppliers(id, name, slug, club_status, data_verified)").eq("user_id", context.userId);
    const supplierIds = (memberships ?? []).map((item) => item.supplier_id);
    if (supplierIds.length === 0) return { memberships: [], purchases: [], coupons: [], redemptions: [], orders: [] };
    const [purchases, coupons, orders] = await Promise.all([
      context.supabase.from("purchases").select("id, user_id, amount, purchased_at, status, invoice_number, review_note, created_at, partner_suppliers(name), profiles(full_name, business_name)").in("supplier_id", supplierIds).order("created_at", { ascending: false }),
      context.supabase.from("coupons").select("*, partner_suppliers(name)").in("supplier_id", supplierIds).order("created_at", { ascending: false }),
      context.supabase.from("orders").select("*, partner_suppliers(name), order_items(product_name, quantity, unit_price, package_label)").in("supplier_id", supplierIds).order("created_at", { ascending: false }),
    ]);
    const couponIds = (coupons.data ?? []).map((coupon) => coupon.id);
    const redemptions = couponIds.length > 0
      ? await context.supabase.from("coupon_redemptions").select("*, coupons(title, supplier_id), profiles(full_name, business_name)").in("coupon_id", couponIds).order("redeemed_at", { ascending: false })
      : { data: [] };
    return { memberships: memberships ?? [], purchases: purchases.data ?? [], coupons: coupons.data ?? [], redemptions: redemptions.data ?? [], orders: orders.data ?? [] };
  });

export const createCoupon = createServerFn({ method: "POST" })
  .inputValidator(couponSchema)
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const { data: membership } = await context.supabase.from("supplier_members").select("supplier_id").eq("supplier_id", data.supplierId).eq("user_id", context.userId).maybeSingle();
    if (!membership) throw new Error("Você não gerencia este fornecedor.");
    const { data: supplier } = await context.supabase.from("partner_suppliers").select("id").eq("id", data.supplierId).eq("club_status", "approved").single();
    if (!supplier) throw new Error("A participação do fornecedor ainda precisa ser aprovada.");
    if (new Date(data.validUntil).getTime() <= Date.now()) throw new Error("A validade deve ser futura.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: coupon, error } = await supabaseAdmin.from("coupons").insert({
      supplier_id: data.supplierId,
      title: data.title,
      description: data.description,
      discount_type: data.discountType,
      discount_value: data.discountValue,
      seals_required: data.sealsRequired,
      valid_until: data.validUntil,
      minimum_purchase: data.minimumPurchase,
      usage_limit: data.usageLimit,
      terms: data.terms,
      created_by: context.userId,
      status: "draft",
    }).select("id").single();
    if (error) throw new Error("Não foi possível criar a campanha.");
    await supabaseAdmin.from("audit_logs").insert({ actor_id: context.userId, action: "coupon_created", entity_type: "coupon", entity_id: coupon.id });
    return { id: coupon.id };
  });

export const getAdminDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context.supabase, context.userId);
    const [suppliers, profiles, purchases, coupons, redemptions, movements, orders, audit, rules] = await Promise.all([
      context.supabase.from("partner_suppliers").select("*").order("name"),
      context.supabase.from("profiles").select("id, full_name, business_name, created_at").order("created_at", { ascending: false }),
      context.supabase.from("purchases").select("*, partner_suppliers(name), profiles(full_name, business_name)").order("created_at", { ascending: false }),
      context.supabase.from("coupons").select("*, partner_suppliers(name)").order("created_at", { ascending: false }),
      context.supabase.from("coupon_redemptions").select("*, coupons(title), profiles(full_name, business_name)").order("redeemed_at", { ascending: false }),
      context.supabase.from("eco_transactions").select("amount"),
      context.supabase.from("orders").select("*, partner_suppliers(name), order_items(product_name, quantity)").order("created_at", { ascending: false }),
      context.supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(100),
      context.supabase.from("eco_rules").select("*").eq("id", true).single(),
    ]);
    return { suppliers: suppliers.data ?? [], profiles: profiles.data ?? [], purchases: purchases.data ?? [], coupons: coupons.data ?? [], redemptions: redemptions.data ?? [], movements: movements.data ?? [], orders: orders.data ?? [], audit: audit.data ?? [], rules: rules.data };
  });

export const updateSupplierStatus = createServerFn({ method: "POST" })
  .inputValidator(z.object({ supplierId: z.string().uuid(), clubStatus: z.enum(["not_participating", "pending", "approved", "suspended"]), dataVerified: z.boolean() }))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    await requireAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("partner_suppliers").update({ club_status: data.clubStatus, data_verified: data.dataVerified }).eq("id", data.supplierId);
    if (error) throw new Error("Não foi possível atualizar o fornecedor.");
    await supabaseAdmin.from("audit_logs").insert({ actor_id: context.userId, action: "supplier_status_updated", entity_type: "supplier", entity_id: data.supplierId, metadata: { club_status: data.clubStatus, data_verified: data.dataVerified } });
    return { ok: true };
  });

export const inviteSupplier = createServerFn({ method: "POST" })
  .inputValidator(z.object({ supplierId: z.string().uuid(), email: z.string().trim().email().max(255) }))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    await requireAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("supplier_invites").upsert({ supplier_id: data.supplierId, email: data.email.toLowerCase(), used_at: null, created_by: context.userId }, { onConflict: "supplier_id,email" });
    if (error) throw new Error("Não foi possível criar o convite.");
    await supabaseAdmin.from("audit_logs").insert({ actor_id: context.userId, action: "supplier_invited", entity_type: "supplier", entity_id: data.supplierId });
    return { ok: true };
  });

export const updateEcoRules = createServerFn({ method: "POST" })
  .inputValidator(z.object({ pointsPerPurchase: z.number().int().nonnegative().max(100000), recurrenceBonus: z.number().int().nonnegative().max(100000) }))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    await requireAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("eco_rules").update({ points_per_purchase: data.pointsPerPurchase, recurrence_bonus: data.recurrenceBonus, updated_by: context.userId, updated_at: new Date().toISOString() }).eq("id", true);
    if (error) throw new Error("Não foi possível atualizar as regras.");
    await supabaseAdmin.from("audit_logs").insert({ actor_id: context.userId, action: "eco_rules_updated", entity_type: "eco_rules", entity_id: "default", metadata: data });
    return { ok: true };
  });
