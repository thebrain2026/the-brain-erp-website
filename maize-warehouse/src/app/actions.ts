"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireWriter, viewerLabel } from "@/lib/auth";
import { createInward, createSale, currentRate, recordPayment, releaseLot, withActor } from "@/lib/ops";
import { todayIso } from "@/lib/format";

function refresh() {
  revalidatePath("/", "layout");
}

function fail(error: unknown, fallback: string, path: string): never {
  if (typeof error === "object" && error && "digest" in error && String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")) {
    throw error;
  }
  const message = error instanceof Error ? error.message : fallback;
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

export async function inwardAction(formData: FormData) {
  try {
    const viewer = await requireWriter();
    const gradeId = Number(formData.get("gradeId"));
    const date = String(formData.get("inwardDate") || todayIso());
    const rate = Number(formData.get("ratePerQtl") || (await currentRate(gradeId, "purchase", date)));
    const result = await withActor(viewerLabel(viewer), () => createInward({
      inwardDate: date,
      supplierId: Number(formData.get("supplierId")),
      vehicleNo: String(formData.get("vehicleNo") || ""),
      driverName: String(formData.get("driverName") || ""),
      godownId: Number(formData.get("godownId")),
      gradeId,
      bags: Number(formData.get("bags")),
      bagWeightKg: Number(formData.get("bagWeightKg") || 50),
      moisturePct: Number(formData.get("moisturePct")),
      foreignMatterPct: Number(formData.get("foreignMatterPct") || 1.2),
      brokenPct: Number(formData.get("brokenPct") || 1.5),
      weevil: formData.get("weevil") === "on",
      ratePerQtl: rate,
      notes: String(formData.get("notes") || ""),
    }));
    refresh();
    redirect(`/inward?ok=${encodeURIComponent(`${result.grnNo} saved. Lot ${result.lotNo} is ${result.result}.`)}`);
  } catch (error) {
    fail(error, "Could not save inward.", "/inward/new");
  }
}

export async function saleAction(formData: FormData) {
  try {
    const viewer = await requireWriter();
    const lotIds = formData.getAll("lotId").map(Number);
    const bags = formData.getAll("bags").map(Number);
    const rates = formData.getAll("ratePerQtl").map(Number);
    const lines = lotIds
      .map((lotId, i) => ({ lotId, bags: bags[i], ratePerQtl: rates[i] }))
      .filter((line) => line.lotId && line.bags > 0);
    const result = await withActor(viewerLabel(viewer), () => createSale({
      saleDate: String(formData.get("saleDate") || todayIso()),
      customerId: Number(formData.get("customerId")),
      vehicleNo: String(formData.get("vehicleNo") || ""),
      notes: String(formData.get("notes") || ""),
      lines,
    }));
    refresh();
    redirect(`/invoices/${result.invoiceId}?ok=${encodeURIComponent(`${result.saleNo} posted. Invoice ${result.invoiceNo} raised.`)}`);
  } catch (error) {
    fail(error, "Could not save sale.", "/sales/new");
  }
}

export async function paymentAction(formData: FormData) {
  try {
    const viewer = await requireWriter();
    const partyType = String(formData.get("partyType")) === "supplier" ? "supplier" : "customer";
    const result = await withActor(viewerLabel(viewer), () => recordPayment({
      paymentDate: String(formData.get("paymentDate") || todayIso()),
      partyType,
      customerId: Number(formData.get("customerId") || 0) || undefined,
      supplierId: Number(formData.get("supplierId") || 0) || undefined,
      invoiceId: Number(formData.get("invoiceId") || 0) || undefined,
      inwardId: Number(formData.get("inwardId") || 0) || undefined,
      amount: Number(formData.get("amount")),
      mode: String(formData.get("mode") || "neft"),
      reference: String(formData.get("reference") || ""),
      notes: String(formData.get("notes") || ""),
    }));
    refresh();
    redirect(`/payments?ok=${encodeURIComponent(`${result.paymentNo} recorded.`)}`);
  } catch (error) {
    fail(error, "Could not save payment.", "/payments/new");
  }
}

export async function releaseLotAction(formData: FormData) {
  try {
    const viewer = await requireWriter();
    const lotNo = await withActor(viewerLabel(viewer), () =>
      releaseLot(Number(formData.get("lotId")), String(formData.get("remarks") || "")),
    );
    refresh();
    redirect(`/quality?ok=${encodeURIComponent(`${lotNo} released to available stock.`)}`);
  } catch (error) {
    fail(error, "Could not release lot.", "/quality");
  }
}
